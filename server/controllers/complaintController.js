import Complaint from '../models/Complaint.js';
import Allocation from '../models/Allocation.js';
import Room from '../models/Room.js';

/**
 * @desc    Get all complaints (Admin sees all; Student sees own)
 * @route   GET /api/complaints
 * @access  Protected
 */
export const getComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 50 } = req.query;

    const query = {};

    // If student, restrict to own complaints
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate('student', 'name email phone enrollmentNo department')
      .populate('room', 'roomNumber block floor roomType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Summary counts based on role scope
    const baseCountQuery = req.user.role === 'student' ? { student: req.user._id } : {};
    const totalCount = await Complaint.countDocuments(baseCountQuery);
    const pendingCount = await Complaint.countDocuments({ ...baseCountQuery, status: 'Pending' });
    const inProgressCount = await Complaint.countDocuments({ ...baseCountQuery, status: 'In Progress' });
    const resolvedCount = await Complaint.countDocuments({ ...baseCountQuery, status: 'Resolved' });
    const rejectedCount = await Complaint.countDocuments({ ...baseCountQuery, status: 'Rejected' });

    res.json({
      success: true,
      data: complaints,
      counts: {
        total: totalCount,
        pending: pendingCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        rejected: rejectedCount,
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    File a new complaint
 * @route   POST /api/complaints
 * @access  Protected
 */
export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, priority, roomId } = req.body;

    if (!title || !category || !description) {
      res.status(400);
      throw new Error('Please provide title, category, and description');
    }

    // Determine room: use provided roomId or lookup active allocation for student
    let room = roomId || null;
    if (!room && req.user.role === 'student') {
      const activeAlloc = await Allocation.findOne({ student: req.user._id, status: 'Active' });
      if (activeAlloc) {
        room = activeAlloc.room;
      }
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      room,
      title: title.trim(),
      category,
      description: description.trim(),
      priority: priority || 'Medium',
      status: 'Pending',
    });

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('student', 'name email phone enrollmentNo department')
      .populate('room', 'roomNumber block floor');

    res.status(201).json({
      success: true,
      data: populatedComplaint,
      message: 'Complaint submitted successfully! The administration will review it shortly.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status and admin remarks
 * @route   PUT /api/complaints/:id/status
 * @access  Admin only
 */
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, adminRemarks } = req.body;

    if (!status) {
      res.status(400);
      throw new Error('Please provide a valid status (Pending, In Progress, Resolved, Rejected)');
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      res.status(404);
      throw new Error('Complaint record not found');
    }

    complaint.status = status;
    if (adminRemarks !== undefined) {
      complaint.adminRemarks = adminRemarks.trim();
    }

    if (status === 'Resolved') {
      complaint.resolvedDate = new Date();
    } else if (status !== 'Resolved') {
      complaint.resolvedDate = null;
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email phone enrollmentNo department')
      .populate('room', 'roomNumber block floor');

    res.json({
      success: true,
      data: populated,
      message: `Complaint marked as '${status}'`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a complaint
 * @route   DELETE /api/complaints/:id
 * @access  Protected (Admin, or Student if Pending)
 */
export const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    // Role check: Admin can delete any; Student can only delete their own if still Pending
    if (req.user.role === 'student') {
      if (complaint.student.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('Not authorized to delete this complaint');
      }
      if (complaint.status !== 'Pending') {
        res.status(400);
        throw new Error('Cannot delete a complaint that is already under review or resolved');
      }
    }

    await Complaint.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
