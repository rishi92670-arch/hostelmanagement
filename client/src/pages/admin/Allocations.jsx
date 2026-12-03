import { useState, useEffect } from 'react';
import { allocationAPI, roomAPI, studentAPI } from '../../api/services';
import {
  ArrowLeftRight,
  Plus,
  Search,
  Filter,
  UserCheck,
  DoorOpen,
  Calendar,
  LogOut,
  X,
  AlertTriangle,
  History,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';

const Allocations = () => {
  const [allocations, setAllocations] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Active');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [isAllocateModalOpen, setIsAllocateModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isVacateDialogOpen, setIsVacateDialogOpen] = useState(false);
  const [selectedAlloc, setSelectedAlloc] = useState(null);
  const [vacateRemarks, setVacateRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Data for Allocation modal
  const [unallocatedStudents, setUnallocatedStudents] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);

  // Form State for Allocation
  const [allocForm, setAllocForm] = useState({
    studentId: '',
    roomId: '',
    bedNumber: 1,
    academicYear: '2024-2025',
    remarks: '',
  });

  // Transfer Form State
  const [transferForm, setTransferForm] = useState({
    newRoomId: '',
    newBedNumber: 1,
    remarks: '',
  });

  // Fetch Allocations
  const fetchAllocations = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 15,
      };
      if (search) params.search = search;
      if (selectedStatus) params.status = selectedStatus;

      const { data } = await allocationAPI.getAll(params);
      setAllocations(data.data || []);
      setCounts(data.counts || null);
      setTotalPages(data.pagination?.pages || 1);
    } catch (error) {
      toast.error('Failed to fetch allocations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllocations();
  }, [search, selectedStatus, currentPage]);

  // Open Allocate Modal and load dropdown choices
  const handleOpenAllocateModal = async () => {
    setIsAllocateModalOpen(true);
    setModalLoading(true);
    try {
      // 1. Get unallocated students
      const studentsRes = await studentAPI.getAll({ allocationStatus: 'unallocated', limit: 100 });
      setUnallocatedStudents(studentsRes.data.data || []);

      // 2. Get available rooms
      const roomsRes = await roomAPI.getAll({ status: 'Available', limit: 100 });
      setAvailableRooms(roomsRes.data.data || []);

      // Reset form
      setAllocForm({
        studentId: '',
        roomId: '',
        bedNumber: 1,
        academicYear: '2024-2025',
        remarks: '',
      });
    } catch (error) {
      toast.error('Failed to load eligible students and rooms');
    } finally {
      setModalLoading(false);
    }
  };

  // Submit Allocation
  const handleAllocateSubmit = async (e) => {
    e.preventDefault();
    if (!allocForm.studentId || !allocForm.roomId || !allocForm.bedNumber) {
      toast.error('Please select student, room, and bed');
      return;
    }

    setActionLoading(true);
    try {
      await allocationAPI.create(allocForm);
      toast.success('Room allocated successfully!');
      setIsAllocateModalOpen(false);
      fetchAllocations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to allocate room');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Vacate Dialog
  const handleOpenVacate = (alloc) => {
    setSelectedAlloc(alloc);
    setVacateRemarks('');
    setIsVacateDialogOpen(true);
  };

  // Confirm Vacate
  const handleVacateConfirm = async () => {
    if (!selectedAlloc) return;
    setActionLoading(true);
    try {
      await allocationAPI.vacate(selectedAlloc._id, { remarks: vacateRemarks });
      toast.success(`Room vacated for ${selectedAlloc.student?.name}`);
      setIsVacateDialogOpen(false);
      setSelectedAlloc(null);
      fetchAllocations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to vacate room');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Transfer Modal
  const handleOpenTransfer = async (alloc) => {
    setSelectedAlloc(alloc);
    setIsTransferModalOpen(true);
    setModalLoading(true);
    try {
      const roomsRes = await roomAPI.getAll({ status: 'Available', limit: 100 });
      setAvailableRooms(roomsRes.data.data || []);
      setTransferForm({
        newRoomId: '',
        newBedNumber: 1,
        remarks: '',
      });
    } catch (error) {
      toast.error('Failed to load available rooms');
    } finally {
      setModalLoading(false);
    }
  };

  // Submit Transfer
  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferForm.newRoomId || !transferForm.newBedNumber) {
      toast.error('Please select new room and bed');
      return;
    }

    setActionLoading(true);
    try {
      await allocationAPI.transfer(selectedAlloc._id, transferForm);
      toast.success(`Student transferred successfully!`);
      setIsTransferModalOpen(false);
      setSelectedAlloc(null);
      fetchAllocations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to transfer student');
    } finally {
      setActionLoading(false);
    }
  };

  // Helper for available beds in chosen room
  const selectedRoomForAlloc = availableRooms.find((r) => r._id === allocForm.roomId);
  const selectedRoomForTransfer = availableRooms.find((r) => r._id === transferForm.newRoomId);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Room Allocations</h1>
          <p className="text-sm text-navy-500 mt-1">
            Assign students to rooms, manage transfers, and process check-outs
          </p>
        </div>

        <button
          onClick={handleOpenAllocateModal}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Allocate Room</span>
        </button>
      </div>

      {/* Summary Stats */}
      {counts && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Active Allocations</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.active}</p>
            <p className="text-xs text-navy-400 mt-0.5">Students currently resident</p>
          </div>
          <div className="card p-4 border-l-4 border-l-navy-400">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Vacated</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.vacated}</p>
            <p className="text-xs text-navy-400 mt-0.5">Checked out history</p>
          </div>
          <div className="card p-4 border-l-4 border-l-blue-500">
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">Transfers</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.transferred}</p>
            <p className="text-xs text-navy-400 mt-0.5">Room changes logged</p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Records</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.total}</p>
            <p className="text-xs text-navy-400 mt-0.5">All-time lifecycle logs</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto">
          {['Active', 'Vacated', 'Transferred', ''].map((s) => (
            <button
              key={s || 'all'}
              onClick={() => {
                setSelectedStatus(s);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedStatus === s
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
              }`}
            >
              {s || 'All Statuses'}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search student or room..."
            className="input pl-9 text-xs"
          />
        </div>
      </div>

      {/* Allocations Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : allocations.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ArrowLeftRight}
            title="No Allocations Found"
            description="No room allocations match your current filter criteria."
            action={
              <button onClick={handleOpenAllocateModal} className="btn-primary btn-sm">
                <Plus className="w-4 h-4" />
                Allocate First Student
              </button>
            }
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Room Assigned</th>
                  <th>Bed No.</th>
                  <th>Academic Year</th>
                  <th>Allocation Period</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => {
                  const isActive = alloc.status === 'Active';
                  return (
                    <tr key={alloc._id}>
                      {/* Student info */}
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-xs">
                            {alloc.student?.name?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <p className="font-semibold text-navy-900 leading-tight">
                              {alloc.student?.name || 'Unknown Student'}
                            </p>
                            <p className="text-xs text-navy-500">
                              {alloc.student?.enrollmentNo ? `${alloc.student.enrollmentNo} • ` : ''}
                              {alloc.student?.department || 'Student'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Room */}
                      <td>
                        <div className="flex items-center gap-1.5">
                          <DoorOpen className="w-4 h-4 text-primary-600" />
                          <span className="font-bold text-navy-900">
                            {alloc.room?.roomNumber || 'N/A'}
                          </span>
                          <span className="text-xs text-navy-500">
                            (Block {alloc.room?.block})
                          </span>
                        </div>
                      </td>

                      {/* Bed */}
                      <td>
                        <span className="badge badge-neutral font-semibold">
                          Bed {alloc.bedNumber}
                        </span>
                      </td>

                      {/* Academic Year */}
                      <td>
                        <span className="text-xs font-medium text-navy-700">
                          {alloc.academicYear}
                        </span>
                      </td>

                      {/* Date */}
                      <td>
                        <div className="text-xs text-navy-600">
                          <span>{new Date(alloc.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          {alloc.endDate && (
                            <span className="text-navy-400 block text-[11px]">
                              to {new Date(alloc.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        {alloc.status === 'Active' ? (
                          <span className="badge badge-success">Active</span>
                        ) : alloc.status === 'Transferred' ? (
                          <span className="badge badge-info">Transferred</span>
                        ) : (
                          <span className="badge badge-neutral">Vacated</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="text-right">
                        {isActive ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenTransfer(alloc)}
                              className="btn-ghost btn-sm text-xs text-primary-600 hover:text-primary-800"
                              title="Transfer to another room"
                            >
                              <ArrowLeftRight className="w-3.5 h-3.5" />
                              <span>Transfer</span>
                            </button>
                            <button
                              onClick={() => handleOpenVacate(alloc)}
                              className="btn-ghost btn-sm text-xs text-red-600 hover:text-red-800 hover:bg-red-50"
                              title="Vacate room"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Vacate</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-navy-400 italic">No action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* ==================== ALLOCATE ROOM MODAL ==================== */}
      {isAllocateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">New Room Allocation</h3>
                  <p className="text-xs text-navy-500">Assign unallocated student to an available room</p>
                </div>
              </div>
              <button
                onClick={() => setIsAllocateModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalLoading ? (
              <div className="py-12 flex justify-center">
                <Loader />
              </div>
            ) : (
              <form onSubmit={handleAllocateSubmit} className="space-y-4 mt-4">
                {/* Select Student */}
                <div>
                  <label className="label">Select Student *</label>
                  {unallocatedStudents.length === 0 ? (
                    <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800">
                      ⚠️ All registered students currently have active room allocations. Register a new student first.
                    </div>
                  ) : (
                    <select
                      value={allocForm.studentId}
                      onChange={(e) => setAllocForm({ ...allocForm, studentId: e.target.value })}
                      className="input"
                      required
                    >
                      <option value="">-- Choose unallocated student --</option>
                      {unallocatedStudents.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({s.enrollmentNo || 'No Enroll No'} • {s.department || 'N/A'})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Select Room */}
                <div>
                  <label className="label">Select Available Room *</label>
                  {availableRooms.length === 0 ? (
                    <div className="p-3 bg-red-50 rounded-lg border border-red-200 text-xs text-red-800">
                      ⚠️ No rooms currently available. Please create a new room or vacate beds.
                    </div>
                  ) : (
                    <select
                      value={allocForm.roomId}
                      onChange={(e) => setAllocForm({ ...allocForm, roomId: e.target.value, bedNumber: 1 })}
                      className="input"
                      required
                    >
                      <option value="">-- Choose room --</option>
                      {availableRooms.map((r) => (
                        <option key={r._id} value={r._id}>
                          Room {r.roomNumber} (Block {r.block}, Floor {r.floor}) — {r.roomType} • {r.capacity - r.currentOccupancy} bed(s) free • ₹{r.feePerSemester}/sem
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Bed Number Selector */}
                {selectedRoomForAlloc && (
                  <div>
                    <label className="label">Assign Bed Number *</label>
                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: selectedRoomForAlloc.capacity }).map((_, idx) => {
                        const bedNum = idx + 1;
                        const isSelected = allocForm.bedNumber === bedNum;
                        return (
                          <button
                            key={bedNum}
                            type="button"
                            onClick={() => setAllocForm({ ...allocForm, bedNumber: bedNum })}
                            className={`p-2.5 rounded-lg border text-center transition-all ${
                              isSelected
                                ? 'bg-primary-600 text-white border-primary-600 font-bold'
                                : 'border-navy-200 text-navy-700 hover:bg-navy-50'
                            }`}
                          >
                            <span className="text-xs block">Bed</span>
                            <span className="text-base font-bold">{bedNum}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Academic Year */}
                <div>
                  <label className="label">Academic Year *</label>
                  <input
                    type="text"
                    value={allocForm.academicYear}
                    onChange={(e) => setAllocForm({ ...allocForm, academicYear: e.target.value })}
                    placeholder="2024-2025"
                    className="input"
                    required
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="label">Remarks (Optional)</label>
                  <input
                    type="text"
                    value={allocForm.remarks}
                    onChange={(e) => setAllocForm({ ...allocForm, remarks: e.target.value })}
                    placeholder="Special preferences, medical notes, etc."
                    className="input"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-100">
                  <button
                    type="button"
                    onClick={() => setIsAllocateModalOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading || unallocatedStudents.length === 0 || availableRooms.length === 0}
                    className="btn-primary"
                  >
                    {actionLoading ? 'Allocating...' : 'Confirm Allocation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== TRANSFER MODAL ==================== */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Transfer Student</h3>
                <p className="text-xs text-navy-500">
                  Moving {selectedAlloc?.student?.name} from Room {selectedAlloc?.room?.roomNumber} (Bed {selectedAlloc?.bedNumber})
                </p>
              </div>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4 mt-4">
              <div>
                <label className="label">Target Room *</label>
                <select
                  value={transferForm.newRoomId}
                  onChange={(e) => setTransferForm({ ...transferForm, newRoomId: e.target.value, newBedNumber: 1 })}
                  className="input"
                  required
                >
                  <option value="">-- Choose destination room --</option>
                  {availableRooms
                    .filter((r) => r._id !== selectedAlloc?.room?._id)
                    .map((r) => (
                      <option key={r._id} value={r._id}>
                        Room {r.roomNumber} (Block {r.block}) — {r.capacity - r.currentOccupancy} bed(s) available
                      </option>
                    ))}
                </select>
              </div>

              {selectedRoomForTransfer && (
                <div>
                  <label className="label">Select Destination Bed *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: selectedRoomForTransfer.capacity }).map((_, idx) => {
                      const bedNum = idx + 1;
                      const isSelected = transferForm.newBedNumber === bedNum;
                      return (
                        <button
                          key={bedNum}
                          type="button"
                          onClick={() => setTransferForm({ ...transferForm, newBedNumber: bedNum })}
                          className={`p-2.5 rounded-lg border text-center transition-all ${
                            isSelected
                              ? 'bg-primary-600 text-white border-primary-600 font-bold'
                              : 'border-navy-200 text-navy-700 hover:bg-navy-50'
                          }`}
                        >
                          <span className="text-xs block">Bed</span>
                          <span className="text-base font-bold">{bedNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="label">Transfer Reason / Remarks</label>
                <input
                  type="text"
                  value={transferForm.remarks}
                  onChange={(e) => setTransferForm({ ...transferForm, remarks: e.target.value })}
                  placeholder="e.g. Student requested quieter floor"
                  className="input"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !transferForm.newRoomId}
                  className="btn-primary"
                >
                  {actionLoading ? 'Transferring...' : 'Complete Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== VACATE CONFIRM DIALOG ==================== */}
      {isVacateDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <LogOut className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-navy-900 mb-1">
                Vacate Room for {selectedAlloc?.student?.name}?
              </h3>
              <p className="text-sm text-navy-500 mb-4">
                This will release <strong>Bed {selectedAlloc?.bedNumber}</strong> in{' '}
                <strong>Room {selectedAlloc?.room?.roomNumber}</strong> back into available inventory.
              </p>

              <div className="w-full text-left mb-6">
                <label className="label text-xs">Checkout Remarks (Optional)</label>
                <input
                  type="text"
                  value={vacateRemarks}
                  onChange={(e) => setVacateRemarks(e.target.value)}
                  placeholder="e.g. Semester completed, cleared dues"
                  className="input text-xs"
                />
              </div>

              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={() => setIsVacateDialogOpen(false)}
                  className="btn-secondary flex-1"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleVacateConfirm}
                  className="btn-danger flex-1"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Vacating...' : 'Confirm Vacate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Allocations;
