import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../api/services';
import {
  Users,
  Search,
  DoorOpen,
  Eye,
  UserX,
  X,
  Phone,
  Mail,
  UserPlus,
  KeyRound,
  Copy,
  Check,
  Printer,
  RefreshCw,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Lock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';

const generateRandomPassword = () => {
  return `Hostel@${Math.floor(1000 + Math.random() * 9000)}`;
};

const Students = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [allocationStatus, setAllocationStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Deactivate dialog
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);
  const [studentToDeactivate, setStudentToDeactivate] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Add / Admit Student Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    enrollmentNo: '',
    department: 'Computer Science',
    phone: '',
    gender: 'Male',
    guardianName: '',
    guardianPhone: '',
    autoGenerate: true,
    password: generateRandomPassword(),
  });

  // Credential Slip Modal
  const [isCredentialSlipOpen, setIsCredentialSlipOpen] = useState(false);
  const [credentialSlipData, setCredentialSlipData] = useState(null);
  const [copied, setCopied] = useState(false);

  // Reset Password Modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [studentToReset, setStudentToReset] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetForm, setResetForm] = useState({
    autoGenerate: true,
    password: generateRandomPassword(),
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 15,
      };
      if (search) params.search = search;
      if (department) params.department = department;
      if (allocationStatus) params.allocationStatus = allocationStatus;

      const { data } = await studentAPI.getAll(params);
      setStudents(data.data || []);
      setSummary(data.summary || null);
      setTotalPages(data.pagination?.pages || 1);
    } catch (error) {
      toast.error('Failed to fetch students list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, department, allocationStatus, currentPage]);

  // Open Details Modal
  const handleOpenDetails = async (id) => {
    setSelectedStudentId(id);
    setIsDetailsModalOpen(true);
    setDetailsLoading(true);
    try {
      const { data } = await studentAPI.getById(id);
      setStudentDetails(data.data);
    } catch (error) {
      toast.error('Failed to load student complete record');
    } finally {
      setDetailsLoading(false);
    }
  };

  // Open Deactivate Dialog
  const handleOpenDeactivate = (student) => {
    setStudentToDeactivate(student);
    setIsDeactivateDialogOpen(true);
  };

  // Confirm Deactivate
  const handleDeactivateConfirm = async () => {
    if (!studentToDeactivate) return;
    setActionLoading(true);
    try {
      await studentAPI.delete(studentToDeactivate._id);
      toast.success(`Student ${studentToDeactivate.name} deactivated`);
      setIsDeactivateDialogOpen(false);
      setStudentToDeactivate(null);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to deactivate student');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Add Student Modal
  const handleOpenAddModal = () => {
    const freshPass = generateRandomPassword();
    setAddForm({
      name: '',
      email: '',
      enrollmentNo: `EN${new Date().getFullYear()}${Math.floor(100 + Math.random() * 900)}`,
      department: 'Computer Science',
      phone: '',
      gender: 'Male',
      guardianName: '',
      guardianPhone: '',
      autoGenerate: true,
      password: freshPass,
    });
    setShowPassword(false);
    setIsAddModalOpen(true);
  };

  // Handle Add Student Submit
  const handleAddStudentSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.email.trim()) {
      toast.error('Please enter student name and email');
      return;
    }

    setAddLoading(true);
    try {
      const payload = {
        name: addForm.name.trim(),
        email: addForm.email.trim(),
        password: addForm.password,
        enrollmentNo: addForm.enrollmentNo.trim(),
        department: addForm.department,
        phone: addForm.phone.trim(),
        gender: addForm.gender,
        guardianName: addForm.guardianName.trim(),
        guardianPhone: addForm.guardianPhone.trim(),
      };

      const { data } = await studentAPI.create(payload);
      toast.success('Student admission completed & credentials generated!');
      setIsAddModalOpen(false);

      // Present Credential Slip
      setCredentialSlipData({
        name: data.data.name,
        email: data.data.email,
        enrollmentNo: data.data.enrollmentNo,
        department: data.data.department,
        initialPassword: data.data.initialPassword,
        portalUrl: window.location.origin + '/login',
      });
      setIsCredentialSlipOpen(true);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create student account');
    } finally {
      setAddLoading(false);
    }
  };

  // Open Reset Password Modal
  const handleOpenResetModal = (student) => {
    setStudentToReset(student);
    setResetForm({
      autoGenerate: true,
      password: generateRandomPassword(),
    });
    setShowPassword(false);
    setIsResetModalOpen(true);
  };

  // Handle Reset Password Submit
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!studentToReset) return;

    setResetLoading(true);
    try {
      const { data } = await studentAPI.resetPassword(studentToReset._id, {
        newPassword: resetForm.password,
      });
      toast.success(data.message || 'Password reset successfully');
      setIsResetModalOpen(false);

      // Show updated credentials slip
      setCredentialSlipData({
        name: studentToReset.name,
        email: studentToReset.email,
        enrollmentNo: studentToReset.enrollmentNo,
        department: studentToReset.department,
        initialPassword: data.data.newPassword,
        portalUrl: window.location.origin + '/login',
        isReset: true,
      });
      setIsCredentialSlipOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setResetLoading(false);
    }
  };

  // Copy Credential Slip
  const handleCopyCredentials = () => {
    if (!credentialSlipData) return;
    const slipText = `==============================\nHOSTELHUB STUDENT CREDENTIALS\n==============================\nStudent Name: ${credentialSlipData.name}\nEnrollment No: ${credentialSlipData.enrollmentNo || 'N/A'}\nDepartment: ${credentialSlipData.department || 'N/A'}\nLogin URL: ${credentialSlipData.portalUrl}\nEmail / Username: ${credentialSlipData.email}\nPassword: ${credentialSlipData.initialPassword}\n==============================\nPlease sign in and update your profile.`;

    navigator.clipboard.writeText(slipText);
    setCopied(true);
    toast.success('Credentials copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  // Print Credential Slip
  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header with Admit Student Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Student Management</h1>
          <p className="text-sm text-navy-500 mt-1">
            Admit students, issue initial login credentials, manage allocations, and reset student passwords
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="btn-primary flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Admit New Student</span>
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Students</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{summary.total}</p>
            <p className="text-xs text-navy-400 mt-0.5">Admitted resident accounts</p>
          </div>
          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Allocated</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{summary.allocated}</p>
            <p className="text-xs text-navy-400 mt-0.5">Currently assigned to rooms</p>
          </div>
          <div className="card p-4 border-l-4 border-l-amber-500">
            <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Unallocated</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{summary.unallocated}</p>
            <p className="text-xs text-navy-400 mt-0.5">Ready for room assignment</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Allocation Status Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto">
          {[
            { label: 'All Students', value: '' },
            { label: 'Allocated', value: 'allocated' },
            { label: 'Unallocated', value: 'unallocated' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setAllocationStatus(tab.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                allocationStatus === tab.value
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Department Filters */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, enroll no, email..."
              className="input pl-9 text-xs"
            />
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setCurrentPage(1);
            }}
            className="input w-auto text-xs py-2"
          >
            <option value="">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Electronics & Communication">Electronics & Comm</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : students.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title="No Students Found"
            description="No student records match your filter criteria. Click 'Admit New Student' to create one."
            actionLabel="Admit New Student"
            onAction={handleOpenAddModal}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student & Account</th>
                  <th>Enrollment No.</th>
                  <th>Department</th>
                  <th>Room Assignment</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    {/* Student name & email */}
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                          {student.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900 leading-tight">{student.name}</p>
                          <p className="text-xs text-navy-500">{student.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Enrollment */}
                    <td className="font-medium text-navy-700 text-xs font-mono">
                      {student.enrollmentNo || '—'}
                    </td>

                    {/* Department */}
                    <td className="text-xs text-navy-600">
                      {student.department || '—'}
                    </td>

                    {/* Room Assignment */}
                    <td>
                      {student.allocation ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <DoorOpen className="w-3.5 h-3.5" />
                          <span>
                            Room {student.allocation.roomNumber} (Bed {student.allocation.bedNumber})
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          Unallocated
                        </span>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="text-xs text-navy-600">
                      {student.phone || '—'}
                    </td>

                    {/* Active state */}
                    <td>
                      {student.isActive ? (
                        <span className="badge badge-success text-[10px]">Active</span>
                      ) : (
                        <span className="badge badge-danger text-[10px]">Deactivated</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenDetails(student._id)}
                          className="btn-ghost btn-sm text-xs text-primary-600 hover:text-primary-800"
                          title="View student profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden lg:inline">Profile</span>
                        </button>

                        <button
                          onClick={() => handleOpenResetModal(student)}
                          className="p-1.5 text-navy-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Reset student password / Issue new credentials"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>

                        {student.isActive && (
                          <button
                            onClick={() => handleOpenDeactivate(student)}
                            className="p-1.5 text-navy-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Deactivate account"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setCurrentPage(p)}
          />
        </div>
      )}

      {/* ==================== ADMIT NEW STUDENT MODAL ==================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">New Student Admission</h3>
                  <p className="text-xs text-navy-500">Create student account & issue initial login credentials</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-4 mt-4">
              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="label">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="e.g. Rohan Verma"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="rohan@hostelhub.com"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Enrollment Number</label>
                  <input
                    type="text"
                    value={addForm.enrollmentNo}
                    onChange={(e) => setAddForm({ ...addForm, enrollmentNo: e.target.value })}
                    placeholder="e.g. EN2026101"
                    className="input font-mono"
                  />
                </div>

                <div>
                  <label className="label">Department</label>
                  <select
                    value={addForm.department}
                    onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                    className="input"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="label">Gender</label>
                  <select
                    value={addForm.gender}
                    onChange={(e) => setAddForm({ ...addForm, gender: e.target.value })}
                    className="input"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="label">Phone Number</label>
                  <input
                    type="tel"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Guardian Name</label>
                  <input
                    type="text"
                    value={addForm.guardianName}
                    onChange={(e) => setAddForm({ ...addForm, guardianName: e.target.value })}
                    placeholder="Parent / Guardian Name"
                    className="input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="label">Guardian Emergency Phone</label>
                  <input
                    type="tel"
                    value={addForm.guardianPhone}
                    onChange={(e) => setAddForm({ ...addForm, guardianPhone: e.target.value })}
                    placeholder="+91 9876500000"
                    className="input"
                  />
                </div>
              </div>

              {/* Password & Credentials Section */}
              <div className="p-4 rounded-xl bg-primary-50/60 border border-primary-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary-600" />
                    <span className="text-xs font-bold text-navy-800 uppercase tracking-wider">
                      Initial Login Credentials
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddForm({ ...addForm, password: generateRandomPassword() })}
                    className="text-xs text-primary-600 hover:text-primary-800 font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Regenerate</span>
                  </button>
                </div>

                <div>
                  <label className="label text-navy-700">Initial Student Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={addForm.password}
                      onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                      className="input pr-10 font-mono font-medium text-navy-900 bg-white"
                      placeholder="Minimum 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-navy-500 mt-1">
                    Student will use their email and this initial password to sign in.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="btn-primary flex items-center gap-2"
                >
                  {addLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Admit & Issue Credentials</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== CREDENTIAL SLIP MODAL ==================== */}
      {isCredentialSlipOpen && credentialSlipData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-sm print:p-0 print:bg-white">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in border border-navy-100 print:shadow-none print:border-none">
            {/* Header */}
            <div className="text-center pb-4 border-b border-navy-100">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2 shadow-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">
                {credentialSlipData.isReset ? 'Password Reset Slip' : 'Student Admission Credential Slip'}
              </h3>
              <p className="text-xs text-navy-500 mt-1">
                Provide these login credentials directly to the student
              </p>
            </div>

            {/* Credential Voucher Card */}
            <div className="mt-4 p-4 rounded-xl bg-navy-50 border-2 border-dashed border-primary-300 space-y-3 font-sans">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-navy-200/60">
                <span className="font-bold text-primary-700 tracking-wider">HOSTELHUB PORTAL</span>
                <span className="badge badge-success text-[10px]">Active Resident</span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-navy-400 block text-[11px]">Student Name</span>
                  <p className="font-bold text-navy-900 text-sm">{credentialSlipData.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-navy-400 block text-[11px]">Enrollment No</span>
                    <p className="font-mono font-semibold text-navy-800">{credentialSlipData.enrollmentNo || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-navy-400 block text-[11px]">Department</span>
                    <p className="font-semibold text-navy-800">{credentialSlipData.department || 'N/A'}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-navy-200/60">
                  <span className="text-navy-400 block text-[11px]">Login Email / Username</span>
                  <p className="font-bold text-primary-700 font-mono text-sm">{credentialSlipData.email}</p>
                </div>

                <div>
                  <span className="text-navy-400 block text-[11px]">
                    {credentialSlipData.isReset ? 'New Password' : 'Initial Password'}
                  </span>
                  <div className="p-2.5 rounded-lg bg-white border border-navy-200 flex items-center justify-between">
                    <span className="font-mono font-bold text-navy-900 tracking-wide">
                      {credentialSlipData.initialPassword}
                    </span>
                    <span className="text-[10px] text-amber-700 font-medium px-2 py-0.5 rounded bg-amber-50">
                      Confidential
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-navy-400 block text-[11px]">Portal Web Address</span>
                  <p className="text-xs text-navy-600 underline font-mono">{credentialSlipData.portalUrl}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 space-y-2 print:hidden">
              <button
                onClick={handleCopyCredentials}
                className="btn-primary w-full justify-center flex items-center gap-2 py-2.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Credentials Copied!' : 'Copy Credentials to Clipboard'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handlePrintSlip}
                  className="btn-secondary justify-center flex items-center gap-1.5 py-2 text-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Slip</span>
                </button>

                <button
                  onClick={() => {
                    setIsCredentialSlipOpen(false);
                    navigate('/admin/allocations');
                  }}
                  className="btn-secondary justify-center flex items-center gap-1.5 py-2 text-xs text-primary-600 font-semibold"
                >
                  <DoorOpen className="w-4 h-4" />
                  <span>Allocate Room</span>
                </button>
              </div>

              <button
                onClick={() => setIsCredentialSlipOpen(false)}
                className="w-full text-center py-2 text-xs text-navy-500 hover:text-navy-700 font-medium"
              >
                Close & Return to List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== RESET PASSWORD MODAL ==================== */}
      {isResetModalOpen && studentToReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy-900">Reset Student Password</h3>
                  <p className="text-xs text-navy-500">{studentToReset.name} ({studentToReset.email})</p>
                </div>
              </div>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 mt-4">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                You can generate a new temporary password and share the updated credential slip with the student.
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">New Password *</label>
                  <button
                    type="button"
                    onClick={() => setResetForm({ ...resetForm, password: generateRandomPassword() })}
                    className="text-xs text-primary-600 hover:text-primary-800 font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate New</span>
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={resetForm.password}
                    onChange={(e) => setResetForm({ ...resetForm, password: e.target.value })}
                    className="input pr-10 font-mono font-medium"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="btn-primary flex items-center gap-2"
                >
                  {resetLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Save & Issue New Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== STUDENT DETAILS MODAL ==================== */}
      {isDetailsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <h3 className="text-lg font-bold text-navy-900">Student Profile</h3>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-12 flex justify-center">
                <Loader />
              </div>
            ) : studentDetails && (
              <div className="space-y-4 mt-4">
                {/* Header Profile card */}
                <div className="flex items-center gap-4 p-4 bg-navy-50 rounded-xl border border-navy-100">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 text-white font-bold flex items-center justify-center text-xl shadow-md">
                    {studentDetails.student?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-navy-900">{studentDetails.student?.name}</h4>
                    <p className="text-xs text-navy-500">{studentDetails.student?.email}</p>
                    <span className="badge badge-success text-[10px] mt-1">
                      {studentDetails.student?.isActive ? 'Active Account' : 'Deactivated'}
                    </span>
                  </div>
                </div>

                {/* Personal Information Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-navy-100 bg-white">
                    <span className="text-navy-400 block mb-0.5">Enrollment Number</span>
                    <strong className="text-navy-800 font-mono">{studentDetails.student?.enrollmentNo || 'N/A'}</strong>
                  </div>
                  <div className="p-3 rounded-lg border border-navy-100 bg-white">
                    <span className="text-navy-400 block mb-0.5">Department</span>
                    <strong className="text-navy-800">{studentDetails.student?.department || 'N/A'}</strong>
                  </div>
                  <div className="p-3 rounded-lg border border-navy-100 bg-white">
                    <span className="text-navy-400 block mb-0.5">Phone</span>
                    <strong className="text-navy-800">{studentDetails.student?.phone || 'N/A'}</strong>
                  </div>
                  <div className="p-3 rounded-lg border border-navy-100 bg-white">
                    <span className="text-navy-400 block mb-0.5">Gender</span>
                    <strong className="text-navy-800">{studentDetails.student?.gender || 'N/A'}</strong>
                  </div>
                </div>

                {/* Guardian Information */}
                {(studentDetails.student?.guardianName || studentDetails.student?.guardianPhone) && (
                  <div className="p-3.5 rounded-xl border border-navy-200 bg-navy-50/50">
                    <h5 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2">
                      Emergency / Guardian Contact
                    </h5>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-navy-400">Guardian Name:</span>
                        <p className="font-semibold text-navy-900">{studentDetails.student?.guardianName || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-navy-400">Guardian Phone:</span>
                        <p className="font-semibold text-navy-900">{studentDetails.student?.guardianPhone || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Active Allocation */}
                <div>
                  <h5 className="text-xs font-bold text-navy-500 uppercase tracking-wider mb-2">
                    Room Allocation History
                  </h5>
                  {studentDetails.allocations?.length === 0 ? (
                    <div className="p-4 bg-navy-50 rounded-xl text-center text-xs text-navy-500 border border-dashed border-navy-200">
                      No room allocation records found.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {studentDetails.allocations.map((alloc) => (
                        <div
                          key={alloc._id}
                          className="p-3 rounded-xl border border-navy-200 bg-white flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-navy-900">
                              <DoorOpen className="w-3.5 h-3.5 text-primary-600" />
                              <span>Room {alloc.room?.roomNumber}</span>
                              <span className="font-normal text-navy-500">(Bed {alloc.bedNumber})</span>
                            </div>
                            <p className="text-[11px] text-navy-400 mt-0.5">
                              {alloc.academicYear} • Since {new Date(alloc.startDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className={`badge ${alloc.status === 'Active' ? 'badge-success' : 'badge-neutral'} text-[10px]`}>
                            {alloc.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== DEACTIVATE CONFIRM DIALOG ==================== */}
      <ConfirmDialog
        isOpen={isDeactivateDialogOpen}
        onClose={() => {
          setIsDeactivateDialogOpen(false);
          setStudentToDeactivate(null);
        }}
        onConfirm={handleDeactivateConfirm}
        title={`Deactivate ${studentToDeactivate?.name}?`}
        message={`Are you sure you want to deactivate ${studentToDeactivate?.name}? They will not be able to log in to the portal.`}
        confirmText="Deactivate Student"
        variant="danger"
        loading={actionLoading}
      />
    </div>
  );
};

export default Students;
