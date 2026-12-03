import Room from '../models/Room.js';
import Allocation from '../models/Allocation.js';

/**
 * @desc    Get all rooms with filtering, search, and pagination
 * @route   GET /api/rooms
 * @access  Protected
 */
export const getRooms = async (req, res, next) => {
  try {
    const { block, floor, roomType, status, search, page = 1, limit = 50 } = req.query;

    const query = {};

    if (block) query.block = block;
    if (floor !== undefined && floor !== '') query.floor = Number(floor);
    if (roomType) query.roomType = roomType;
    if (status) query.status = status;
    if (search) {
      query.roomNumber = { $regex: search, $options: 'i' };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Room.countDocuments(query);
    const rooms = await Room.find(query)
      .sort({ block: 1, floor: 1, roomNumber: 1 })
      .skip(skip)
      .limit(limitNum);

    // Get statistics across all rooms
    const allRooms = await Room.find({});
    const stats = {
      totalRooms: allRooms.length,
      availableRooms: allRooms.filter((r) => r.status === 'Available').length,
      occupiedRooms: allRooms.filter((r) => r.status === 'Occupied').length,
      maintenanceRooms: allRooms.filter((r) => r.status === 'Maintenance').length,
      totalCapacity: allRooms.reduce((acc, r) => acc + r.capacity, 0),
      currentOccupancy: allRooms.reduce((acc, r) => acc + r.currentOccupancy, 0),
    };

    res.json({
      success: true,
      data: rooms,
      stats,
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
 * @desc    Get single room by ID with occupants
 * @route   GET /api/rooms/:id
 * @access  Protected
 */
export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    // Find active occupants
    const activeAllocations = await Allocation.find({
      room: room._id,
      status: 'Active',
    }).populate('student', 'name email phone enrollmentNo department gender avatar');

    res.json({
      success: true,
      data: {
        ...room.toObject(),
        occupants: activeAllocations.map((a) => ({
          allocationId: a._id,
          bedNumber: a.bedNumber,
          startDate: a.startDate,
          student: a.student,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new room
 * @route   POST /api/rooms
 * @access  Admin only
 */
export const createRoom = async (req, res, next) => {
  try {
    const { roomNumber, block, floor, roomType, capacity, feePerSemester, status, amenities } = req.body;

    if (!roomNumber || !block || floor === undefined || !roomType || !capacity || feePerSemester === undefined) {
      res.status(400);
      throw new Error('Please provide all required fields (roomNumber, block, floor, roomType, capacity, feePerSemester)');
    }

    const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
    if (existingRoom) {
      res.status(400);
      throw new Error(`Room ${roomNumber} already exists`);
    }

    const room = await Room.create({
      roomNumber: roomNumber.trim(),
      block,
      floor: Number(floor),
      roomType,
      capacity: Number(capacity),
      feePerSemester: Number(feePerSemester),
      status: status || 'Available',
      amenities: Array.isArray(amenities) ? amenities : [],
    });

    res.status(201).json({
      success: true,
      data: room,
      message: 'Room created successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update room details
 * @route   PUT /api/rooms/:id
 * @access  Admin only
 */
export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    const { roomNumber, block, floor, roomType, capacity, feePerSemester, status, amenities } = req.body;

    // If roomNumber is being changed, verify uniqueness
    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const existing = await Room.findOne({ roomNumber: roomNumber.trim() });
      if (existing) {
        res.status(400);
        throw new Error(`Room number ${roomNumber} already in use`);
      }
      room.roomNumber = roomNumber.trim();
    }

    // Capacity validation: cannot reduce capacity below current occupancy
    if (capacity !== undefined) {
      const newCapacity = Number(capacity);
      if (newCapacity < room.currentOccupancy) {
        res.status(400);
        throw new Error(
          `Cannot reduce capacity to ${newCapacity}. Room currently has ${room.currentOccupancy} active occupant(s).`
        );
      }
      room.capacity = newCapacity;
    }

    if (block) room.block = block;
    if (floor !== undefined) room.floor = Number(floor);
    if (roomType) room.roomType = roomType;
    if (feePerSemester !== undefined) room.feePerSemester = Number(feePerSemester);
    if (status) room.status = status;
    if (amenities !== undefined) room.amenities = Array.isArray(amenities) ? amenities : [];

    // Recalculate status based on occupancy
    if (room.status !== 'Maintenance') {
      room.status = room.currentOccupancy >= room.capacity ? 'Occupied' : 'Available';
    }

    const updatedRoom = await room.save();

    res.json({
      success: true,
      data: updatedRoom,
      message: 'Room updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a room
 * @route   DELETE /api/rooms/:id
 * @access  Admin only
 */
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    // Safeguard: Check if room has active occupants
    if (room.currentOccupancy > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete room ${room.roomNumber}. It currently has ${room.currentOccupancy} active occupant(s). Vacate occupants first.`
      );
    }

    // Check if active allocations exist in DB
    const activeAllocations = await Allocation.countDocuments({
      room: room._id,
      status: 'Active',
    });

    if (activeAllocations > 0) {
      res.status(400);
      throw new Error('Cannot delete room with active allocations. Vacate occupants first.');
    }

    await Room.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `Room ${room.roomNumber} deleted successfully`,
    });
  } catch (error) {
    next(error);
  }
};
