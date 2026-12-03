import Allocation from '../models/Allocation.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import Fee from '../models/Fee.js';

/**
 * @desc    Get all allocations with filtering, search, and pagination
 * @route   GET /api/allocations
 * @access  Admin only
 */
export const getAllAllocations = async (req, res, next) => {
  try {
    const { status, academicYear, search, page = 1, limit = 50 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (academicYear) query.academicYear = academicYear;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Search by student name or room number if provided
    let studentIds = null;
    let roomIds = null;

    if (search) {
      const matchingStudents = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      studentIds = matchingStudents.map((s) => s._id);

      const matchingRooms = await Room.find({
        roomNumber: { $regex: search, $options: 'i' },
      }).select('_id');
      roomIds = matchingRooms.map((r) => r._id);

      query.$or = [
        { student: { $in: studentIds } },
        { room: { $in: roomIds } },
      ];
    }

    const total = await Allocation.countDocuments(query);
    const allocations = await Allocation.find(query)
      .populate('student', 'name email phone enrollmentNo department gender')
      .populate('room', 'roomNumber block floor roomType capacity currentOccupancy feePerSemester status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Summary counts
    const activeCount = await Allocation.countDocuments({ status: 'Active' });
    const vacatedCount = await Allocation.countDocuments({ status: 'Vacated' });
    const transferredCount = await Allocation.countDocuments({ status: 'Transferred' });

    res.json({
      success: true,
      data: allocations,
      counts: {
        active: activeCount,
        vacated: vacatedCount,
        transferred: transferredCount,
        total,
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
 * @desc    Allocate a student to a room
 * @route   POST /api/allocations
 * @access  Admin only
 */
export const createAllocation = async (req, res, next) => {
  try {
    const { studentId, roomId, bedNumber, academicYear, remarks } = req.body;

    if (!studentId || !roomId || !bedNumber || !academicYear) {
      res.status(400);
      throw new Error('Please provide studentId, roomId, bedNumber, and academicYear');
    }

    // 1. Verify student exists and is active
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Valid student not found');
    }

    if (!student.isActive) {
      res.status(400);
      throw new Error('Cannot allocate room to a deactivated student account');
    }

    // 2. Prevent duplicate active allocations for the same student
    const existingAllocation = await Allocation.findOne({
      student: student._id,
      status: 'Active',
    }).populate('room', 'roomNumber block');

    if (existingAllocation) {
      res.status(400);
      throw new Error(
        `Student ${student.name} is already actively allocated to Room ${existingAllocation.room?.roomNumber || 'another room'} (Bed ${existingAllocation.bedNumber}). Vacate or transfer them first.`
      );
    }

    // 3. Verify room exists and is not in maintenance
    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    if (room.status === 'Maintenance') {
      res.status(400);
      throw new Error(`Room ${room.roomNumber} is currently under maintenance and cannot accept allocations.`);
    }

    // 4. Prevent room allocation beyond available capacity
    if (room.currentOccupancy >= room.capacity) {
      res.status(400);
      throw new Error(
        `Room ${room.roomNumber} has reached full capacity (${room.currentOccupancy}/${room.capacity}).`
      );
    }

    const bedNum = Number(bedNumber);
    if (bedNum < 1 || bedNum > room.capacity) {
      res.status(400);
      throw new Error(`Bed number must be between 1 and ${room.capacity} for this room.`);
    }

    // 5. Prevent duplicate bed assignment in the same room
    const bedTaken = await Allocation.findOne({
      room: room._id,
      bedNumber: bedNum,
      status: 'Active',
    });

    if (bedTaken) {
      res.status(400);
      throw new Error(`Bed ${bedNum} in Room ${room.roomNumber} is already occupied.`);
    }

    // 6. Create the allocation
    const allocation = await Allocation.create({
      student: student._id,
      room: room._id,
      bedNumber: bedNum,
      academicYear: academicYear.trim(),
      remarks: remarks || '',
      status: 'Active',
      startDate: new Date(),
    });

    // 7. Update room occupancy and status
    room.currentOccupancy += 1;
    if (room.currentOccupancy >= room.capacity) {
      room.status = 'Occupied';
    } else {
      room.status = 'Available';
    }
    await room.save();

    // 8. Auto-generate semester fee invoice if fee record doesn't exist for this semester
    const currentSemester = 'Semester 1';
    const existingFee = await Fee.findOne({
      student: student._id,
      academicYear: academicYear.trim(),
      semester: currentSemester,
    });

    if (!existingFee && room.feePerSemester > 0) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30); // 30 days due date

      await Fee.create({
        student: student._id,
        allocation: allocation._id,
        amount: room.feePerSemester,
        paidAmount: 0,
        balance: room.feePerSemester,
        dueDate,
        semester: currentSemester,
        academicYear: academicYear.trim(),
        paymentStatus: 'Pending',
      });
    }

    const populatedAllocation = await Allocation.findById(allocation._id)
      .populate('student', 'name email phone enrollmentNo department')
      .populate('room', 'roomNumber block floor roomType capacity currentOccupancy feePerSemester');

    res.status(201).json({
      success: true,
      data: populatedAllocation,
      message: `Student ${student.name} successfully allocated to Room ${room.roomNumber} (Bed ${bedNum})`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Vacate student from room
 * @route   PUT /api/allocations/:id/vacate
 * @access  Admin only
 */
export const vacateAllocation = async (req, res, next) => {
  try {
    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      res.status(404);
      throw new Error('Allocation record not found');
    }

    if (allocation.status !== 'Active') {
      res.status(400);
      throw new Error(`Cannot vacate an allocation with status '${allocation.status}'`);
    }

    const room = await Room.findById(allocation.room);

    // Update allocation
    allocation.status = 'Vacated';
    allocation.endDate = new Date();
    if (req.body.remarks) {
      allocation.remarks = req.body.remarks;
    }
    await allocation.save();

    // Update room occupancy
    if (room) {
      room.currentOccupancy = Math.max(0, room.currentOccupancy - 1);
      if (room.status !== 'Maintenance') {
        room.status = room.currentOccupancy >= room.capacity ? 'Occupied' : 'Available';
      }
      await room.save();
    }

    res.json({
      success: true,
      data: allocation,
      message: 'Student room vacated successfully. Bed has been released.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Transfer student to another room / bed
 * @route   PUT /api/allocations/:id/transfer
 * @access  Admin only
 */
export const transferAllocation = async (req, res, next) => {
  try {
    const { newRoomId, newBedNumber, remarks } = req.body;

    if (!newRoomId || !newBedNumber) {
      res.status(400);
      throw new Error('Please provide newRoomId and newBedNumber');
    }

    const oldAllocation = await Allocation.findById(req.params.id);
    if (!oldAllocation || oldAllocation.status !== 'Active') {
      res.status(400);
      throw new Error('Active allocation not found');
    }

    const targetRoom = await Room.findById(newRoomId);
    if (!targetRoom) {
      res.status(404);
      throw new Error('Target room not found');
    }

    if (targetRoom.status === 'Maintenance') {
      res.status(400);
      throw new Error(`Room ${targetRoom.roomNumber} is under maintenance.`);
    }

    // Check capacity if moving to a different room
    const isDifferentRoom = oldAllocation.room.toString() !== targetRoom._id.toString();
    if (isDifferentRoom && targetRoom.currentOccupancy >= targetRoom.capacity) {
      res.status(400);
      throw new Error(`Room ${targetRoom.roomNumber} is at full capacity.`);
    }

    const newBedNum = Number(newBedNumber);
    if (newBedNum < 1 || newBedNum > targetRoom.capacity) {
      res.status(400);
      throw new Error(`Bed number must be between 1 and ${targetRoom.capacity}`);
    }

    // Check bed availability
    const bedTaken = await Allocation.findOne({
      room: targetRoom._id,
      bedNumber: newBedNum,
      status: 'Active',
      _id: { $ne: oldAllocation._id },
    });

    if (bedTaken) {
      res.status(400);
      throw new Error(`Bed ${newBedNum} in Room ${targetRoom.roomNumber} is already occupied.`);
    }

    // Update old allocation
    oldAllocation.status = 'Transferred';
    oldAllocation.endDate = new Date();
    oldAllocation.remarks = `Transferred to Room ${targetRoom.roomNumber} (Bed ${newBedNum}). ${remarks || ''}`;
    await oldAllocation.save();

    // Update old room if different
    if (isDifferentRoom) {
      const oldRoom = await Room.findById(oldAllocation.room);
      if (oldRoom) {
        oldRoom.currentOccupancy = Math.max(0, oldRoom.currentOccupancy - 1);
        if (oldRoom.status !== 'Maintenance') {
          oldRoom.status = oldRoom.currentOccupancy >= oldRoom.capacity ? 'Occupied' : 'Available';
        }
        await oldRoom.save();
      }

      // Increment new room
      targetRoom.currentOccupancy += 1;
      if (targetRoom.currentOccupancy >= targetRoom.capacity) {
        targetRoom.status = 'Occupied';
      }
      await targetRoom.save();
    }

    // Create new active allocation
    const newAllocation = await Allocation.create({
      student: oldAllocation.student,
      room: targetRoom._id,
      bedNumber: newBedNum,
      academicYear: oldAllocation.academicYear,
      startDate: new Date(),
      status: 'Active',
      remarks: `Transferred from previous allocation. ${remarks || ''}`,
    });

    const populatedNew = await Allocation.findById(newAllocation._id)
      .populate('student', 'name email phone enrollmentNo department')
      .populate('room', 'roomNumber block floor roomType capacity currentOccupancy feePerSemester');

    res.json({
      success: true,
      data: populatedNew,
      message: `Student successfully transferred to Room ${targetRoom.roomNumber} (Bed ${newBedNum})`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in student's active allocation & roommates
 * @route   GET /api/allocations/my-room
 * @access  Student only
 */
export const getMyRoom = async (req, res, next) => {
  try {
    const allocation = await Allocation.findOne({
      student: req.user._id,
      status: 'Active',
    }).populate('room');

    if (!allocation) {
      return res.json({
        success: true,
        data: null,
        message: 'No active room allocation found. Please contact the hostel office.',
      });
    }

    // Find roommates sharing this room
    const roommates = await Allocation.find({
      room: allocation.room._id,
      status: 'Active',
      student: { $ne: req.user._id },
    }).populate('student', 'name email phone enrollmentNo department gender avatar');

    res.json({
      success: true,
      data: {
        allocation: {
          _id: allocation._id,
          bedNumber: allocation.bedNumber,
          startDate: allocation.startDate,
          academicYear: allocation.academicYear,
          status: allocation.status,
          remarks: allocation.remarks,
        },
        room: allocation.room,
        roommates: roommates.map((r) => ({
          allocationId: r._id,
          bedNumber: r.bedNumber,
          student: r.student,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};
