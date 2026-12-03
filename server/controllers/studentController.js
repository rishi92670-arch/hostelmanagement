import User from '../models/User.js';
import Allocation from '../models/Allocation.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';

/**
 * @desc    Get all students with room assignment info, filters, search, and pagination
 * @route   GET /api/students
 * @access  Admin only
 */
export const getStudents = async (req, res, next) => {
  try {
    const { search, department, allocationStatus, page = 1, limit = 50 } = req.query;

    const query = { role: 'student' };

    if (department) query.department = department;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { enrollmentNo: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const totalStudents = await User.countDocuments(query);
    const students = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Fetch active allocations for these students
    const studentIds = students.map((s) => s._id);
    const activeAllocations = await Allocation.find({
      student: { $in: studentIds },
      status: 'Active',
    }).populate('room', 'roomNumber block floor roomType');

    // Map allocation to student
    const allocationMap = {};
    activeAllocations.forEach((alloc) => {
      allocationMap[alloc.student.toString()] = alloc;
    });

    let formattedStudents = students.map((s) => {
      const alloc = allocationMap[s._id.toString()];
      return {
        ...s.toObject(),
        allocation: alloc
          ? {
              allocationId: alloc._id,
              roomNumber: alloc.room?.roomNumber,
              block: alloc.room?.block,
              bedNumber: alloc.bedNumber,
              academicYear: alloc.academicYear,
              startDate: alloc.startDate,
            }
          : null,
        isAllocated: !!alloc,
      };
    });

    // Filter by allocationStatus if requested
    if (allocationStatus === 'allocated') {
      formattedStudents = formattedStudents.filter((s) => s.isAllocated);
    } else if (allocationStatus === 'unallocated') {
      formattedStudents = formattedStudents.filter((s) => !s.isAllocated);
    }

    // Overall summary counts
    const allStudentsCount = await User.countDocuments({ role: 'student' });
    const allAllocatedCount = await Allocation.countDocuments({ status: 'Active' });

    res.json({
      success: true,
      data: formattedStudents,
      summary: {
        total: allStudentsCount,
        allocated: allAllocatedCount,
        unallocated: Math.max(0, allStudentsCount - allAllocatedCount),
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalStudents,
        pages: Math.ceil(totalStudents / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student details with allocations, fees, and complaints history
 * @route   GET /api/students/:id
 * @access  Admin only
 */
export const getStudentById = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('-password');

    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    const allocations = await Allocation.find({ student: student._id })
      .populate('room', 'roomNumber block floor roomType capacity')
      .sort({ createdAt: -1 });

    const fees = await Fee.find({ student: student._id }).sort({ createdAt: -1 });
    const complaints = await Complaint.find({ student: student._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        student,
        allocations,
        fees,
        complaints,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student details
 * @route   PUT /api/students/:id
 * @access  Admin only
 */
export const updateStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });

    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    const fields = [
      'name',
      'email',
      'phone',
      'enrollmentNo',
      'department',
      'gender',
      'guardianName',
      'guardianPhone',
      'isActive',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    const updated = await student.save();

    res.json({
      success: true,
      data: updated,
      message: 'Student details updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Deactivate or remove student account
 * @route   DELETE /api/students/:id
 * @access  Admin only
 */
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });

    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    // Check if student has active room allocation
    const activeAlloc = await Allocation.findOne({ student: student._id, status: 'Active' });
    if (activeAlloc) {
      res.status(400);
      throw new Error('Cannot delete student with an active room allocation. Please vacate their room first.');
    }

    // Soft delete: deactivate account
    student.isActive = false;
    await student.save();

    res.json({
      success: true,
      message: `Student ${student.name} deactivated successfully`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin admits a new student and generates initial login credentials
 * @route   POST /api/students
 * @access  Admin only
 */
export const createStudent = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      enrollmentNo,
      department,
      phone,
      gender,
      guardianName,
      guardianPhone,
    } = req.body;

    if (!name || !email) {
      res.status(400);
      throw new Error('Student name and email are required');
    }

    const trimmedEmail = email.toLowerCase().trim();

    // Check if email already registered
    const emailExists = await User.findOne({ email: trimmedEmail });
    if (emailExists) {
      res.status(400);
      throw new Error('An account with this email address already exists');
    }

    // Check if enrollment number already used
    if (enrollmentNo && enrollmentNo.trim()) {
      const enrollmentExists = await User.findOne({
        enrollmentNo: enrollmentNo.trim(),
        role: 'student',
      });
      if (enrollmentExists) {
        res.status(400);
        throw new Error(`Enrollment number ${enrollmentNo} is already registered to another student`);
      }
    }

    // Set initial password (admin provided or auto-generated secure code)
    const initialPassword = password && password.trim().length >= 6
      ? password.trim()
      : `Hostel@${Math.floor(1000 + Math.random() * 9000)}`;

    const newStudent = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      password: initialPassword,
      role: 'student',
      enrollmentNo: enrollmentNo ? enrollmentNo.trim() : '',
      department: department ? department.trim() : '',
      phone: phone ? phone.trim() : '',
      gender: gender || '',
      guardianName: guardianName ? guardianName.trim() : '',
      guardianPhone: guardianPhone ? guardianPhone.trim() : '',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: newStudent._id,
        name: newStudent.name,
        email: newStudent.email,
        enrollmentNo: newStudent.enrollmentNo,
        department: newStudent.department,
        phone: newStudent.phone,
        gender: newStudent.gender,
        guardianName: newStudent.guardianName,
        guardianPhone: newStudent.guardianPhone,
        initialPassword: initialPassword, // Provide plain password for initial credential slip
      },
      message: 'Student admitted and login credentials generated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin resets student password / issues fresh credentials
 * @route   PUT /api/students/:id/reset-password
 * @access  Admin only
 */
export const resetStudentPassword = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    const { newPassword } = req.body;
    const freshPassword = newPassword && newPassword.trim().length >= 6
      ? newPassword.trim()
      : `Hostel@${Math.floor(1000 + Math.random() * 9000)}`;

    student.password = freshPassword;
    await student.save();

    res.json({
      success: true,
      message: `Login password reset successfully for ${student.name}`,
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        enrollmentNo: student.enrollmentNo,
        newPassword: freshPassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

