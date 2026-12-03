import { useState, useEffect } from 'react';
import { complaintAPI } from '../../api/services';
import {
  MessageSquareWarning,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Wrench,
  Wifi,
  Droplets,
  Hammer,
  Sparkles,
  HelpCircle,
  X,
  Send,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CATEGORIES = ['Electrical', 'Plumbing', 'Carpentry', 'Cleanliness', 'Wifi', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const StudentComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    title: '',
    category: 'Electrical',
    priority: 'Medium',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Delete
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [complaintToDelete, setComplaintToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      const { data } = await complaintAPI.getAll();
      setComplaints(data.data || []);
      setCounts(data.counts || null);
    } catch (error) {
      toast.error('Failed to load your complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newForm.title || !newForm.description) {
      toast.error('Please enter title and description');
      return;
    }

    setSubmitting(true);
    try {
      await complaintAPI.create(newForm);
      toast.success('Complaint submitted! Our maintenance team will review it.');
      setIsNewModalOpen(false);
      setNewForm({
        title: '',
        category: 'Electrical',
        priority: 'Medium',
        description: '',
      });
      fetchMyComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!complaintToDelete) return;
    setDeleteLoading(true);
    try {
      await complaintAPI.delete(complaintToDelete._id);
      toast.success('Complaint cancelled successfully');
      setIsDeleteDialogOpen(false);
      setComplaintToDelete(null);
      fetchMyComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel complaint');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Urgent':
        return <span className="badge badge-danger">Urgent Priority</span>;
      case 'High':
        return <span className="badge badge-warning">High Priority</span>;
      case 'Medium':
        return <span className="badge badge-info">Medium Priority</span>;
      default:
        return <span className="badge badge-neutral">Low Priority</span>;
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
        return <span className="badge badge-warning">Pending Review</span>;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Electrical':
        return <Wrench className="w-5 h-5 text-amber-500" />;
      case 'Plumbing':
        return <Droplets className="w-5 h-5 text-blue-500" />;
      case 'Carpentry':
        return <Hammer className="w-5 h-5 text-orange-500" />;
      case 'Wifi':
        return <Wifi className="w-5 h-5 text-purple-500" />;
      case 'Cleanliness':
        return <Sparkles className="w-5 h-5 text-emerald-500" />;
      default:
        return <HelpCircle className="w-5 h-5 text-navy-400" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Hostel Complaints & Repairs</h1>
          <p className="text-sm text-navy-500 mt-1">
            Submit maintenance issues for your room and track resolution status
          </p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>File Complaint</span>
        </button>
      </div>

      {/* Summary Cards */}
      {counts && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Filed</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.total}</p>
          </div>
          <div className="card p-4 border-l-4 border-l-amber-500">
            <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.pending}</p>
          </div>
          <div className="card p-4 border-l-4 border-l-blue-500">
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">In Progress</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.inProgress}</p>
          </div>
          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Resolved</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.resolved}</p>
          </div>
        </div>
      )}

      {/* Complaints List */}
      {loading ? (
        <div className="py-24 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={MessageSquareWarning}
            title="No Complaints Filed"
            description="Have an electrical, plumbing, or Wi-Fi issue in your room? File a complaint and our hostel team will attend to it."
            action={
              <button onClick={() => setIsNewModalOpen(true)} className="btn-primary btn-sm">
                <Plus className="w-4 h-4" />
                File Your First Complaint
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((item) => (
            <div
              key={item._id}
              className="card p-5 transition-all hover:border-primary-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-navy-100 flex items-center justify-center shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-navy-900 leading-snug">{item.title}</h3>
                      {getPriorityBadge(item.priority)}
                      {getStatusBadge(item.status)}
                    </div>

                    <p className="text-xs text-navy-600 leading-relaxed pt-1">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-navy-400 pt-2">
                      <span>Category: <strong>{item.category}</strong></span>
                      {item.room && (
                        <span>Room: <strong>{item.room.roomNumber}</strong></span>
                      )}
                      <span>Submitted on {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>

                    {/* Admin remarks box */}
                    {item.adminRemarks && (
                      <div className="mt-3 p-3.5 bg-primary-50 rounded-xl border border-primary-100 text-xs text-primary-900">
                        <div className="flex items-center gap-1.5 font-bold text-primary-800 text-[11px] uppercase tracking-wider mb-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary-600" />
                          <span>Admin Response & Feedback</span>
                        </div>
                        <p>{item.adminRemarks}</p>
                        {item.resolvedDate && (
                          <span className="text-[10px] text-primary-600 block mt-1">
                            Resolved on {new Date(item.resolvedDate).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Cancel action if still Pending */}
                {item.status === 'Pending' && (
                  <button
                    onClick={() => {
                      setComplaintToDelete(item);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="p-1.5 text-navy-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Cancel pending complaint"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== FILE NEW COMPLAINT MODAL ==================== */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                  <MessageSquareWarning className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">File a Complaint</h3>
                  <p className="text-xs text-navy-500">Report room maintenance or hostel issues</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 mt-4">
              <div>
                <label className="label">Category *</label>
                <select
                  value={newForm.category}
                  onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
                  className="input"
                  required
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Priority Level *</label>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewForm({ ...newForm, priority: p })}
                      className={`p-2 rounded-lg border text-xs font-semibold transition-all ${
                        newForm.priority === p
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'border-navy-200 text-navy-700 hover:bg-navy-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Brief Title *</label>
                <input
                  type="text"
                  maxLength="100"
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  placeholder="e.g. Geyser not heating water in bathroom"
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="label">Detailed Description *</label>
                <textarea
                  rows="4"
                  maxLength="1000"
                  value={newForm.description}
                  onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                  placeholder="Describe the issue in detail, when it began, and any relevant details..."
                  className="input text-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting...' : 'Submit Complaint'}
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
        title="Cancel Complaint?"
        message="Are you sure you want to cancel this complaint? This cannot be undone."
        confirmText="Cancel Ticket"
        variant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default StudentComplaints;
