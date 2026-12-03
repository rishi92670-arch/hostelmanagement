import User from '../models/User.js';
import Room from '../models/Room.js';
import Allocation from '../models/Allocation.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
import Notice from '../models/Notice.js';

/**
 * @desc    Get comprehensive dashboard analytics and chart aggregations
 * @route   GET /api/analytics/dashboard
 * @access  Admin only
 */
export const getDashboardAnalytics = async (req, res, next) => {
  try {
    // 1. KPI Counts
    const totalStudents = await User.countDocuments({ role: 'student' });
    const activeAllocations = await Allocation.countDocuments({ status: 'Active' });
    const unallocatedStudents = Math.max(0, totalStudents - activeAllocations);

    const allRooms = await Room.find({});
    const totalRooms = allRooms.length;
    const availableRooms = allRooms.filter((r) => r.status === 'Available').length;
    const occupiedRooms = allRooms.filter((r) => r.status === 'Occupied').length;
    const maintenanceRooms = allRooms.filter((r) => r.status === 'Maintenance').length;

    const totalCapacity = allRooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const currentOccupancy = allRooms.reduce((acc, r) => acc + (r.currentOccupancy || 0), 0);
    const occupancyRate = totalCapacity > 0 ? Math.round((currentOccupancy / totalCapacity) * 100) : 0;

    // Fees
    const allFees = await Fee.find({});
    const totalFeeDemanded = allFees.reduce((acc, f) => acc + (f.amount || 0), 0);
    const totalFeeCollected = allFees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
    const totalFeePending = allFees.reduce((acc, f) => acc + (f.balance || 0), 0);
    const feeCollectionRate = totalFeeDemanded > 0 ? Math.round((totalFeeCollected / totalFeeDemanded) * 100) : 0;

    const now = new Date();
    const overdueFeesCount = allFees.filter(
      (f) => (f.paymentStatus === 'Pending' || f.paymentStatus === 'Partial') && new Date(f.dueDate) < now
    ).length;

    // Complaints
    const allComplaints = await Complaint.find({});
    const totalComplaints = allComplaints.length;
    const pendingComplaints = allComplaints.filter((c) => c.status === 'Pending').length;
    const inProgressComplaints = allComplaints.filter((c) => c.status === 'In Progress').length;
    const resolvedComplaints = allComplaints.filter((c) => c.status === 'Resolved').length;
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

    // Notices
    const totalNotices = await Notice.countDocuments({});

    // 2. Block-wise Bed Occupancy Breakdown (for Recharts Bar Chart)
    const blocks = ['A', 'B', 'C', 'D'];
    const blockOccupancy = blocks.map((blockName) => {
      const blockRooms = allRooms.filter((r) => r.block === blockName);
      const capacity = blockRooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
      const occupied = blockRooms.reduce((acc, r) => acc + (r.currentOccupancy || 0), 0);
      return {
        block: `Block ${blockName}`,
        capacity,
        occupied,
        available: Math.max(0, capacity - occupied),
      };
    });

    // 3. Room Types Distribution (for Recharts Donut / Pie Chart)
    const roomTypeStats = [
      { name: 'Single Room', count: allRooms.filter((r) => r.roomType === 'Single').length },
      { name: 'Double Room', count: allRooms.filter((r) => r.roomType === 'Double').length },
      { name: 'Triple Room', count: allRooms.filter((r) => r.roomType === 'Triple').length },
      { name: 'Quad Room', count: allRooms.filter((r) => r.roomType === 'Quad').length },
    ].filter((item) => item.count > 0);

    // 4. Fee Payment Status Breakdown (for Recharts Pie Chart)
    const feeStatusBreakdown = [
      { name: 'Paid in Full', count: allFees.filter((f) => f.paymentStatus === 'Paid').length, value: allFees.filter((f) => f.paymentStatus === 'Paid').reduce((acc, f) => acc + f.paidAmount, 0) },
      { name: 'Partial', count: allFees.filter((f) => f.paymentStatus === 'Partial').length, value: allFees.filter((f) => f.paymentStatus === 'Partial').reduce((acc, f) => acc + f.paidAmount, 0) },
      { name: 'Pending', count: allFees.filter((f) => f.paymentStatus === 'Pending' && new Date(f.dueDate) >= now).length, value: allFees.filter((f) => f.paymentStatus === 'Pending' && new Date(f.dueDate) >= now).reduce((acc, f) => acc + f.balance, 0) },
      { name: 'Overdue', count: overdueFeesCount, value: allFees.filter((f) => (f.paymentStatus === 'Pending' || f.paymentStatus === 'Partial') && new Date(f.dueDate) < now).reduce((acc, f) => acc + f.balance, 0) },
    ];

    // 5. Complaints by Category (for Recharts Bar Chart)
    const categories = ['Electrical', 'Plumbing', 'Carpentry', 'Wifi', 'Cleanliness', 'Other'];
    const complaintsByCategory = categories.map((cat) => ({
      category: cat,
      count: allComplaints.filter((c) => c.category === cat).length,
      resolved: allComplaints.filter((c) => c.category === cat && c.status === 'Resolved').length,
    })).filter((c) => c.count > 0);

    // 6. Recent Activity Stream
    const recentAllocations = await Allocation.find({ status: 'Active' })
      .populate('student', 'name email enrollmentNo')
      .populate('room', 'roomNumber block')
      .sort({ createdAt: -1 })
      .limit(4);

    const recentComplaints = await Complaint.find({})
      .populate('student', 'name')
      .populate('room', 'roomNumber block')
      .sort({ createdAt: -1 })
      .limit(4);

    res.json({
      success: true,
      data: {
        kpis: {
          totalStudents,
          activeAllocations,
          unallocatedStudents,
          totalRooms,
          availableRooms,
          occupiedRooms,
          maintenanceRooms,
          totalCapacity,
          currentOccupancy,
          occupancyRate,
          totalFeeDemanded,
          totalFeeCollected,
          totalFeePending,
          feeCollectionRate,
          overdueFeesCount,
          totalComplaints,
          openComplaints: pendingComplaints + inProgressComplaints,
          resolvedComplaints,
          resolutionRate,
          totalNotices,
        },
        charts: {
          blockOccupancy,
          roomTypeStats,
          feeStatusBreakdown,
          complaintsByCategory,
        },
        recentActivity: {
          allocations: recentAllocations,
          complaints: recentComplaints,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
