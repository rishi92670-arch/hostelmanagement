import { useState, useEffect } from 'react';
import { complaintAPI } from '../../api/services';
import {
  MessageSquareWarning,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Edit2,
  Trash2,
  X,
  DoorOpen,
  Wrench,
  Wifi,
  Droplets,
  Hammer,
  Sparkles,
  HelpCircle,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';

const CATEGORIES = ['Electrical', 'Plumbing', 'Carpentry', 'Cleanliness', 'Wifi', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Status update modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: 'In Progress',
    adminRemarks: '',
  });
  const [actionLoading, setActionLoading] = useState(false);

  // Delete dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [complaintToDelete, setComplaintToDelete] = useState(null);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 15,
      };
      if (search) params.search = search;
      if (selectedStatus) params.status = selectedStatus;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedPriority) params.priority = selectedPriority;

      const { data } = await complaintAPI.getAll(params);
      setComplaints(data.data || []);
      setCounts(data.counts || null);
      setTotalPages(data.pagination?.pages || 1);
    } catch (error) {
      toast.error('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [search, selectedStatus, selectedCategory, selectedPriority, currentPage]);

  const handleOpenStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    setStatusForm({
      status: complaint.status,
      adminRemarks: complaint.adminRemarks || '',
    });
    setIsStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await complaintAPI.updateStatus(selectedComplaint._id, statusForm);
      toast.success(`Complaint status updated to '${statusForm.status}'`);
      setIsStatusModalOpen(false);
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update complaint status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!complaintToDelete) return;
    setActionLoading(true);
    try {
      await complaintAPI.delete(complaintToDelete._id);
      toast.success('Complaint record removed');
      setIsDeleteDialogOpen(false);
      setComplaintToDelete(null);
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to delete complaint');
    } finally {
      setActionLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Urgent':
        return <span className="badge badge-danger">Urgent</span>;
      case 'High':
        return <span className="badge badge-warning">High</span>;
      case 'Medium':
        return <span className="badge badge-info">Medium</span>;
      default:
        return <span className="badge badge-neutral">Low</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return <span className="badge badge-success">Resolved</span>;
      case 'In Progress':
        return <span className="badge badge-info">In Progress</span>;
      case 'Rejected':
        return <span className="badge badge-danger">Rejected</span>;
      default:
        return <span className="badge badge-warning">Pending</span>;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Electrical':
        return <Wrench className="w-4 h-4 text-amber-500" />;
      case 'Plumbing':
        return <Droplets className="w-4 h-4 text-blue-500" />;
      case 'Carpentry':
        return <Hammer className="w-4 h-4 text-orange-500" />;
      case 'Wifi':
        return <Wifi className="w-4 h-4 text-purple-500" />;
      case 'Cleanliness':
        return <Sparkles className="w-4 h-4 text-emerald-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-navy-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Complaint Management</h1>
        <p className="text-sm text-navy-500 mt-1">
          Review, assign technicians, and resolve student maintenance requests
        </p>
      </div>

      {/* Summary Stats */}
      {counts && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Complaints</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.total}</p>
            <p className="text-xs text-navy-400 mt-0.5">All tickets logged</p>
          </div>
          <div className="card p-4 border-l-4 border-l-amber-500">
            <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Pending Review</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.pending}</p>
            <p className="text-xs text-navy-400 mt-0.5">Awaiting assignment</p>
          </div>
          <div className="card p-4 border-l-4 border-l-blue-500">
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">In Progress</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.inProgress}</p>
            <p className="text-xs text-navy-400 mt-0.5">Technicians active</p>
          </div>
          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Resolved</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.resolved}</p>
            <p className="text-xs text-navy-400 mt-0.5">Closed successfully</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-navy-100">
          <span className="text-xs font-semibold text-navy-400 uppercase tracking-wider mr-2">Status:</span>
          {['', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map((s) => (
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

        {/* Search & Dropdowns */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search complaint title or description..."
              className="input pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="input w-auto text-xs py-2"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => {
                setSelectedPriority(e.target.value);
                setCurrentPage(1);
              }}
              className="input w-auto text-xs py-2"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>{pri}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={MessageSquareWarning}
            title="No Complaints Found"
            description="No student complaints match your current filter query."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((item) => (
            <div
              key={item._id}
              className="card p-5 transition-all hover:border-primary-200"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                {/* Left side details */}
                <div className="flex items-start gap-3.5 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-navy-100 flex items-center justify-center shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-navy-900 leading-tight">
                        {item.title}
                      </h3>
                      {getPriorityBadge(item.priority)}
                      {getStatusBadge(item.status)}
                    </div>

                    <p className="text-xs text-navy-600 leading-relaxed pt-1">
                      {item.description}
                    </p>

                    {/* Metadata line */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-navy-400 pt-2">
                      <span>By: <strong>{item.student?.name || 'Student'}</strong></span>
                      {item.room && (
                        <span>Room: <strong>{item.room.roomNumber} (Block {item.room.block})</strong></span>
                      )}
                      <span>Category: <strong>{item.category}</strong></span>
                      <span>Filed: {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>

                    {/* Admin remarks box */}
                    {item.adminRemarks && (
                      <div className="mt-3 p-3 bg-primary-50 rounded-lg border border-primary-100 text-xs text-primary-900">
                        <strong className="block text-[11px] text-primary-700 uppercase tracking-wider mb-0.5">
                          Admin Resolution Notes:
                        </strong>
                        <p>{item.adminRemarks}</p>
                        {item.resolvedDate && (
                          <span className="text-[10px] text-primary-500 block mt-1">
                            Resolved on {new Date(item.resolvedDate).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-start">
                  <button
                    onClick={() => handleOpenStatusModal(item)}
                    className="btn-primary btn-sm text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Update Status</span>
                  </button>

                  <button
                    onClick={() => {
                      setComplaintToDelete(item);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="p-2 text-navy-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete complaint"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setCurrentPage(p)}
          />
        </div>
      )}

      {/* ==================== STATUS UPDATE MODAL ==================== */}
      {isStatusModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Update Complaint Status</h3>
                <p className="text-xs text-navy-500 truncate max-w-xs">{selectedComplaint.title}</p>
              </div>
              <button
                onClick={() => setIsStatusModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-4 mt-4">
              <div>
                <label className="label">Status *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Pending', 'In Progress', 'Resolved', 'Rejected'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusForm({ ...statusForm, status })}
                      className={`p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                        statusForm.status === status
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'border-navy-200 text-navy-700 hover:bg-navy-50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Admin Feedback / Resolution Remarks</label>
                <textarea
                  rows="3"
                  value={statusForm.adminRemarks}
                  onChange={(e) => setStatusForm({ ...statusForm, adminRemarks: e.target.value })}
                  placeholder="e.g. Electrician scheduled for tomorrow morning / Replaced parts / Checked and confirmed resolved."
                  className="input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsStatusModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn-primary"
                >
                  {actionLoading ? 'Updating...' : 'Save Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setComplaintToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Complaint Ticket?"
        message="Are you sure you want to delete this complaint record permanently?"
        confirmText="Delete Ticket"
        variant="danger"
        loading={actionLoading}
      />
    </div>
  );
};

export default Complaints;
