import { useState, useEffect } from 'react';
import { noticeAPI } from '../../api/services';
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  Pin,
  AlertTriangle,
  Calendar,
  Users,
  Trash2,
  X,
  Send,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CATEGORIES = ['General', 'Maintenance', 'Event', 'Rules', 'Urgent'];
const PRIORITIES = ['Normal', 'High', 'Urgent'];
const AUDIENCES = ['All', 'Block A', 'Block B', 'Block C', 'Block D', 'Students'];

const AdminNotices = () => {
  const [notices, setNotices] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    category: 'General',
    priority: 'Normal',
    targetAudience: 'All',
    isPinned: false,
  });

  // Delete dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [noticeToDelete, setNoticeToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedPriority) params.priority = selectedPriority;

      const { data } = await noticeAPI.getAll(params);
      setNotices(data.data || []);
      setCounts(data.counts || null);
    } catch (error) {
      toast.error('Failed to fetch notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [search, selectedCategory, selectedPriority]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newNotice.title || !newNotice.content) {
      toast.error('Please enter title and content');
      return;
    }

    setSubmitting(true);
    try {
      await noticeAPI.create(newNotice);
      toast.success('Notice published to bulletin board!');
      setIsNewModalOpen(false);
      setNewNotice({
        title: '',
        content: '',
        category: 'General',
        priority: 'Normal',
        targetAudience: 'All',
        isPinned: false,
      });
      fetchNotices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish notice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!noticeToDelete) return;
    setDeleteLoading(true);
    try {
      await noticeAPI.delete(noticeToDelete._id);
      toast.success('Notice removed from bulletin board');
      setIsDeleteDialogOpen(false);
      setNoticeToDelete(null);
      fetchNotices();
    } catch (error) {
      toast.error('Failed to delete notice');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Urgent':
        return <span className="badge badge-danger">Urgent</span>;
      case 'High':
        return <span className="badge badge-warning">High Priority</span>;
      default:
        return <span className="badge badge-neutral">Normal</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Notice Board Management</h1>
          <p className="text-sm text-navy-500 mt-1">
            Broadcast official hostel announcements, guidelines, and urgent notifications
          </p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Notice</span>
        </button>
      </div>

      {/* Summary Cards */}
      {counts && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Notices</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.total}</p>
            <p className="text-xs text-navy-400 mt-0.5">Active announcements</p>
          </div>
          <div className="card p-4 border-l-4 border-l-primary-600">
            <p className="text-xs font-medium text-primary-600 uppercase tracking-wider">Pinned Notices</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.pinned}</p>
            <p className="text-xs text-navy-400 mt-0.5">Featured on bulletin top</p>
          </div>
          <div className="card p-4 border-l-4 border-l-red-500">
            <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Urgent Alerts</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{counts.urgent}</p>
            <p className="text-xs text-navy-400 mt-0.5">High attention items</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notice title or content..."
            className="input pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input w-auto text-xs py-2"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="input w-auto text-xs py-2"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : notices.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Megaphone}
            title="No Notices Published"
            description="Create your first hostel announcement to keep residents informed."
            action={
              <button onClick={() => setIsNewModalOpen(true)} className="btn-primary btn-sm">
                <Plus className="w-4 h-4" />
                Publish First Notice
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <div
              key={notice._id}
              className={`card p-6 transition-all ${
                notice.isPinned
                  ? 'border-primary-400 shadow-md bg-gradient-to-r from-primary-50/30 to-white'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.isPinned && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-600 text-white">
                        <Pin className="w-3 h-3" />
                        <span>Pinned</span>
                      </span>
                    )}
                    <span className="badge badge-info">{notice.category}</span>
                    {getPriorityBadge(notice.priority)}
                    <span className="text-[11px] text-navy-400">
                      Audience: <strong>{notice.targetAudience}</strong>
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-navy-900 leading-snug">
                    {notice.title}
                  </h3>

                  {/* Content */}
                  <p className="text-sm text-navy-700 leading-relaxed whitespace-pre-line">
                    {notice.content}
                  </p>

                  {/* Footer metadata */}
                  <div className="flex items-center gap-3 text-xs text-navy-400 pt-2 border-t border-navy-100">
                    <span>
                      Posted by <strong>{notice.postedBy?.name || 'Administrator'}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(notice.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => {
                    setNoticeToDelete(notice);
                    setIsDeleteDialogOpen(true);
                  }}
                  className="p-2 text-navy-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                  title="Delete notice"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== PUBLISH NOTICE MODAL ==================== */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">Publish Notice</h3>
                  <p className="text-xs text-navy-500">Post announcements to student bulletin board</p>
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
                <label className="label">Notice Title *</label>
                <input
                  type="text"
                  maxLength="150"
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  placeholder="e.g. Scheduled Water Tank Cleaning on Sunday"
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category</label>
                  <select
                    value={newNotice.category}
                    onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                    className="input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Priority</label>
                  <select
                    value={newNotice.priority}
                    onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                    className="input"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Target Audience</label>
                <select
                  value={newNotice.targetAudience}
                  onChange={(e) => setNewNotice({ ...newNotice, targetAudience: e.target.value })}
                  className="input"
                >
                  {AUDIENCES.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Notice Content *</label>
                <textarea
                  rows="5"
                  maxLength="5000"
                  value={newNotice.content}
                  onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                  placeholder="Write announcement details..."
                  className="input text-xs"
                  required
                />
              </div>

              {/* Pin checkbox */}
              <label className="flex items-center gap-2 p-3 bg-navy-50 rounded-lg border border-navy-200 cursor-pointer text-xs text-navy-800">
                <input
                  type="checkbox"
                  checked={newNotice.isPinned}
                  onChange={(e) => setNewNotice({ ...newNotice, isPinned: e.target.checked })}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="font-semibold">Pin this notice to top of Bulletin Board</span>
              </label>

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
                  {submitting ? 'Publishing...' : 'Publish Notice'}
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
          setNoticeToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Notice?"
        message="Are you sure you want to remove this notice from the bulletin board?"
        confirmText="Delete Notice"
        variant="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default AdminNotices;
