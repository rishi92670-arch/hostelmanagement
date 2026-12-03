import Fee from '../models/Fee.js';
import User from '../models/User.js';
import Allocation from '../models/Allocation.js';

/**
 * Generate a unique receipt number
 */
const generateReceiptNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `REC-${new Date().getFullYear()}-${timestamp}${random}`;
};

/**
 * @desc    Get all fees with filters, search, and pagination
 * @route   GET /api/fees
 * @access  Admin only
 */
export const getFees = async (req, res, next) => {
  try {
    const { status, semester, academicYear, search, page = 1, limit = 50 } = req.query;

    const query = {};

    if (status) {
      if (status === 'Overdue') {
        query.paymentStatus = { $in: ['Pending', 'Partial'] };
        query.dueDate = { $lt: new Date() };
      } else {
        query.paymentStatus = status;
      }
    }

    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Search by student name or receipt / transaction ID
    if (search) {
      const matchingStudents = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      const studentIds = matchingStudents.map((s) => s._id);

      query.$or = [
        { student: { $in: studentIds } },
        { receiptNumber: { $regex: search, $options: 'i' } },
        { transactionId: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Fee.countDocuments(query);
    const fees = await Fee.find(query)
      .populate('student', 'name email phone enrollmentNo department gender')
      .populate({
        path: 'allocation',
        populate: { path: 'room', select: 'roomNumber block floor roomType' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Calculate overall financial statistics across all records
    const allFees = await Fee.find({});
    const now = new Date();

    const stats = {
      totalAmount: allFees.reduce((acc, f) => acc + (f.amount || 0), 0),
      totalCollected: allFees.reduce((acc, f) => acc + (f.paidAmount || 0), 0),
      totalPending: allFees.reduce((acc, f) => acc + (f.balance || 0), 0),
      overdueCount: allFees.filter(
        (f) => (f.paymentStatus === 'Pending' || f.paymentStatus === 'Partial') && new Date(f.dueDate) < now
      ).length,
      paidCount: allFees.filter((f) => f.paymentStatus === 'Paid').length,
      partialCount: allFees.filter((f) => f.paymentStatus === 'Partial').length,
      pendingCount: allFees.filter((f) => f.paymentStatus === 'Pending').length,
    };

    res.json({
      success: true,
      data: fees,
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
 * @desc    Create a fee demand / invoice
 * @route   POST /api/fees
 * @access  Admin only
 */
export const createFee = async (req, res, next) => {
  try {
    const { studentId, amount, dueDate, semester, academicYear } = req.body;

    if (!studentId || !amount || !dueDate || !semester || !academicYear) {
      res.status(400);
      throw new Error('Please provide studentId, amount, dueDate, semester, and academicYear');
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Valid student not found');
    }

    // Check if student has active allocation
    const allocation = await Allocation.findOne({ student: student._id, status: 'Active' });

    // Check if a fee record already exists for this semester
    const existingFee = await Fee.findOne({
      student: student._id,
      semester: semester.trim(),
      academicYear: academicYear.trim(),
    });

    if (existingFee) {
      res.status(400);
      throw new Error(
        `A fee invoice for ${student.name} for ${semester} (${academicYear}) already exists.`
      );
    }

    const feeAmount = Number(amount);
    const fee = await Fee.create({
      student: student._id,
      allocation: allocation ? allocation._id : null,
      amount: feeAmount,
      paidAmount: 0,
      balance: feeAmount,
      dueDate: new Date(dueDate),
      semester: semester.trim(),
      academicYear: academicYear.trim(),
      paymentStatus: 'Pending',
    });

    const populatedFee = await Fee.findById(fee._id).populate('student', 'name email phone enrollmentNo department');

    res.status(201).json({
      success: true,
      data: populatedFee,
      message: `Fee invoice of ₹${feeAmount.toLocaleString('en-IN')} created for ${student.name}`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record a fee payment (full or partial)
 * @route   PUT /api/fees/:id/record-payment
 * @access  Admin only
 */
export const recordPayment = async (req, res, next) => {
  try {
    const { amountPaid, paymentMethod, transactionId } = req.body;

    if (!amountPaid || Number(amountPaid) <= 0) {
      res.status(400);
      throw new Error('Please provide a valid payment amount greater than 0');
    }

    if (!paymentMethod) {
      res.status(400);
      throw new Error('Please select a payment method (Cash, UPI, Card, NetBanking)');
    }

    const fee = await Fee.findById(req.params.id).populate('student', 'name email phone');
    if (!fee) {
      res.status(404);
      throw new Error('Fee record not found');
    }

    if (fee.paymentStatus === 'Paid') {
      res.status(400);
      throw new Error('This fee record has already been paid in full');
    }

    const paymentAmount = Number(amountPaid);

    if (paymentAmount > fee.balance) {
      res.status(400);
      throw new Error(
        `Payment amount (₹${paymentAmount}) cannot exceed remaining balance (₹${fee.balance})`
      );
    }

    // Update fee details
    fee.paidAmount += paymentAmount;
    fee.balance = Math.max(0, fee.amount - fee.paidAmount);
    fee.paidDate = new Date();
    fee.paymentMethod = paymentMethod;

    if (transactionId) {
      fee.transactionId = transactionId.trim();
    }

    if (fee.balance === 0) {
      fee.paymentStatus = 'Paid';
    } else {
      fee.paymentStatus = 'Partial';
    }

    if (!fee.receiptNumber) {
      fee.receiptNumber = generateReceiptNumber();
    }

    await fee.save();

    res.json({
      success: true,
      data: fee,
      message: `Payment of ₹${paymentAmount.toLocaleString('en-IN')} recorded successfully! Receipt: ${fee.receiptNumber}`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in student's fee invoices & payment history
 * @route   GET /api/fees/my-fees
 * @access  Student only
 */
export const getMyFees = async (req, res, next) => {
  try {
    const fees = await Fee.find({ student: req.user._id })
      .populate({
        path: 'allocation',
        populate: { path: 'room', select: 'roomNumber block floor roomType' },
      })
      .sort({ createdAt: -1 });

    const totalAmount = fees.reduce((acc, f) => acc + (f.amount || 0), 0);
    const totalPaid = fees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
    const totalPending = fees.reduce((acc, f) => acc + (f.balance || 0), 0);

    res.json({
      success: true,
      data: fees,
      summary: {
        totalAmount,
        totalPaid,
        totalPending,
        totalInvoices: fees.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single fee receipt details by ID
 * @route   GET /api/fees/:id
 * @access  Protected
 */
export const getFeeById = async (req, res, next) => {
  try {
    const fee = await Fee.findById(req.params.id)
      .populate('student', 'name email phone enrollmentNo department gender guardianName guardianPhone')
      .populate({
        path: 'allocation',
        populate: { path: 'room', select: 'roomNumber block floor roomType' },
      });

    if (!fee) {
      res.status(404);
      throw new Error('Fee invoice record not found');
    }

    // Ensure student only views their own receipt
    if (req.user.role === 'student' && fee.student._id.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view this receipt');
    }

    res.json({
      success: true,
      data: fee,
    });
  } catch (error) {
    next(error);
  }
};
