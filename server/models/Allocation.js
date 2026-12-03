import mongoose from 'mongoose';

const allocationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room is required'],
    },
    bedNumber: {
      type: Number,
      required: [true, 'Bed number is required'],
      min: [1, 'Bed number must be at least 1'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Transferred', 'Vacated'],
      default: 'Active',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index: a student can have only one active allocation
allocationSchema.index(
  { student: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Active' },
  }
);

const Allocation = mongoose.model('Allocation', allocationSchema);

export default Allocation;
