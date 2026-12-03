import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    block: {
      type: String,
      required: [true, 'Block is required'],
      enum: ['A', 'B', 'C', 'D'],
    },
    floor: {
      type: Number,
      required: [true, 'Floor is required'],
      min: [0, 'Floor cannot be negative'],
      max: [10, 'Floor cannot exceed 10'],
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: ['Single', 'Double', 'Triple', 'Quad'],
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [4, 'Capacity cannot exceed 4'],
    },
    currentOccupancy: {
      type: Number,
      default: 0,
      min: 0,
    },
    feePerSemester: {
      type: Number,
      required: [true, 'Fee per semester is required'],
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Available', 'Occupied', 'Maintenance'],
      default: 'Available',
    },
    amenities: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Virtual: check if room is full
roomSchema.virtual('isFull').get(function () {
  return this.currentOccupancy >= this.capacity;
});

// Ensure virtuals are included in JSON
roomSchema.set('toJSON', { virtuals: true });
roomSchema.set('toObject', { virtuals: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;
