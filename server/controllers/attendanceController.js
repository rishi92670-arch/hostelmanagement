import Attendance from '../models/Attendance.js';
import Allocation from '../models/Allocation.js';
import Room from '../models/Room.js';
import User from '../models/User.js';

// Format helper to ensure consistent YYYY-MM-DD
const formatDateString = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

/**
 * @desc    Get daily attendance roll call by date and block
 * @route   GET /api/attendance
 * @access  Admin only
 */
export const getDailyAttendance = async (req, res, next) => {
  try {
    const { date, block, search, status } = req.query;
    const targetDateStr = date || formatDateString(new Date());
    const targetDate = new Date(`${targetDateStr}T00:00:00.000Z`);

    // 1. Fetch all active allocations
    const allocationQuery = { status: 'Active' };
    const allocations = await Allocation.find(allocationQuery)
      .populate('student', 'name email enrollmentNo phone department avatar isActive')
      .populate('room', 'roomNumber block floor roomType');

    // Filter by block if selected
    let filteredAllocations = allocations.filter((a) => a.student && a.room && a.student.isActive);
    if (block) {
      filteredAllocations = filteredAllocations.filter((a) => a.room.block === block);
    }

    // 2. Fetch existing attendance records for this date
    const studentIds = filteredAllocations.map((a) => a.student._id);
    const existingRecords = await Attendance.find({
      student: { $in: studentIds },
      dateString: targetDateStr,
    });

    const recordMap = {};
    existingRecords.forEach((rec) => {
      recordMap[rec.student.toString()] = rec;
    });

    // 3. Assemble attendance sheet
    let sheet = filteredAllocations.map((alloc) => {
      const rec = recordMap[alloc.student._id.toString()];
      return {
        studentId: alloc.student._id,
        name: alloc.student.name,
        email: alloc.student.email,
        enrollmentNo: alloc.student.enrollmentNo || '',
        department: alloc.student.department || '',
        phone: alloc.student.phone || '',
        room: {
          _id: alloc.room._id,
          roomNumber: alloc.room.roomNumber,
          block: alloc.room.block,
          floor: alloc.room.floor,
        },
        bedNumber: alloc.bedNumber,
        status: rec ? rec.status : 'Unmarked',
        remarks: rec ? rec.remarks : '',
        attendanceId: rec ? rec._id : null,
        updatedAt: rec ? rec.updatedAt : null,
      };
    });

    // 4. Compute statistics for the entire filtered group
    const totalResidents = sheet.length;
    let presentCount = 0;
    let absentCount = 0;
    let onLeaveCount = 0;
    let lateCount = 0;
    let unmarkedCount = 0;

    sheet.forEach((item) => {
      if (item.status === 'Present') presentCount++;
      else if (item.status === 'Absent') absentCount++;
      else if (item.status === 'On Leave') onLeaveCount++;
      else if (item.status === 'Late') lateCount++;
      else unmarkedCount++;
    });

    const markedCount = totalResidents - unmarkedCount;
    const attendanceRate = totalResidents > 0 ? Math.round((presentCount / totalResidents) * 100) : 0;

    // Apply search filter if requested
    if (search) {
      const q = search.toLowerCase();
      sheet = sheet.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.enrollmentNo.toLowerCase().includes(q) ||
          item.room.roomNumber.toLowerCase().includes(q)
      );
    }

    // Apply status filter if requested
    if (status) {
      sheet = sheet.filter((item) => item.status === status);
    }

    // Sort by block then roomNumber then bedNumber
    sheet.sort((a, b) => {
      if (a.room.block !== b.room.block) return a.room.block.localeCompare(b.room.block);
      if (a.room.roomNumber !== b.room.roomNumber) return a.room.roomNumber.localeCompare(b.room.roomNumber);
      return a.bedNumber - b.bedNumber;
    });

    res.json({
      success: true,
      data: {
        date: targetDateStr,
        summary: {
          totalResidents,
          markedCount,
          unmarkedCount,
          presentCount,
          absentCount,
          onLeaveCount,
          lateCount,
          attendanceRate,
        },
        sheet,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save/Update attendance sheet (batch or single)
 * @route   POST /api/attendance
 * @access  Admin only
 */
export const markAttendance = async (req, res, next) => {
  try {
    const { date, records } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      res.status(400);
      throw new Error('Attendance records array is required');
    }

    const targetDateStr = date || formatDateString(new Date());
    const targetDate = new Date(`${targetDateStr}T00:00:00.000Z`);

    const bulkOps = records.map((rec) => ({
      updateOne: {
        filter: {
          student: rec.studentId,
          dateString: targetDateStr,
        },
        update: {
          $set: {
            student: rec.studentId,
            room: rec.roomId,
            date: targetDate,
            dateString: targetDateStr,
            status: rec.status || 'Present',
            remarks: rec.remarks || '',
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOps);

    res.json({
      success: true,
      message: `Successfully saved attendance records for ${records.length} resident(s)`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Quickly mark all active residents as Present for a specific date
 * @route   POST /api/attendance/quick-present
 * @access  Admin only
 */
export const markQuickAllPresent = async (req, res, next) => {
  try {
    const { date, block } = req.body;
    const targetDateStr = date || formatDateString(new Date());
    const targetDate = new Date(`${targetDateStr}T00:00:00.000Z`);

    const query = { status: 'Active' };
    const allocations = await Allocation.find(query).populate('room', 'block');

    let eligibleAllocations = allocations.filter((a) => a.student && a.room);
    if (block) {
      eligibleAllocations = eligibleAllocations.filter((a) => a.room.block === block);
    }

    if (eligibleAllocations.length === 0) {
      return res.json({
        success: true,
        message: 'No active room allocations found to mark.',
      });
    }

    const bulkOps = eligibleAllocations.map((alloc) => ({
      updateOne: {
        filter: {
          student: alloc.student,
          dateString: targetDateStr,
        },
        update: {
          $set: {
            student: alloc.student,
            room: alloc.room._id,
            date: targetDate,
            dateString: targetDateStr,
            status: 'Present',
            remarks: 'Marked via quick roll call',
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOps);

    res.json({
      success: true,
      message: `Marked all ${eligibleAllocations.length} resident(s) as Present for ${targetDateStr}`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in student's personal attendance history
 * @route   GET /api/attendance/my-attendance
 * @access  Student only
 */
export const getMyAttendance = async (req, res, next) => {
  try {
    const records = await Attendance.find({ student: req.user._id })
      .populate('room', 'roomNumber block')
      .sort({ date: -1 })
      .limit(60);

    const totalDays = records.length;
    let presentCount = 0;
    let absentCount = 0;
    let onLeaveCount = 0;
    let lateCount = 0;

    records.forEach((r) => {
      if (r.status === 'Present') presentCount++;
      else if (r.status === 'Absent') absentCount++;
      else if (r.status === 'On Leave') onLeaveCount++;
      else if (r.status === 'Late') lateCount++;
    });

    const attendanceRate = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 100;

    res.json({
      success: true,
      data: {
        summary: {
          totalDays,
          presentCount,
          absentCount,
          onLeaveCount,
          lateCount,
          attendanceRate,
        },
        records,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get individual student's attendance history (for admin inspection)
 * @route   GET /api/attendance/student/:id
 * @access  Admin only
 */
export const getStudentAttendanceHistory = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    const records = await Attendance.find({ student: student._id })
      .populate('room', 'roomNumber block')
      .sort({ date: -1 });

    const totalDays = records.length;
    let presentCount = 0;
    let absentCount = 0;
    let onLeaveCount = 0;
    let lateCount = 0;

    records.forEach((r) => {
      if (r.status === 'Present') presentCount++;
      else if (r.status === 'Absent') absentCount++;
      else if (r.status === 'On Leave') onLeaveCount++;
      else if (r.status === 'Late') lateCount++;
    });

    const attendanceRate = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 100;

    res.json({
      success: true,
      data: {
        student: {
          _id: student._id,
          name: student.name,
          email: student.email,
          enrollmentNo: student.enrollmentNo,
          department: student.department,
        },
        summary: {
          totalDays,
          presentCount,
          absentCount,
          onLeaveCount,
          lateCount,
          attendanceRate,
        },
        records,
      },
    });
  } catch (error) {
    next(error);
  }
};
