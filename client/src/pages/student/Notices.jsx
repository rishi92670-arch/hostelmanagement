import { useState, useEffect } from 'react';
import { noticeAPI } from '../../api/services';
import {
  Megaphone,
  Pin,
  Calendar,
  Search,
  Filter,
  Sparkles,
  AlertCircle,
  Bell,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const CATEGORIES = ['All', 'General', 'Maintenance', 'Rules', 'Event', 'Urgent'];

const StudentNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);
        const params = {};
        if (selectedCategory && selectedCategory !== 'All') {
          params.category = selectedCategory;
        }
        if (search) {
          params.search = search;
        }

        const { data } = await noticeAPI.getAll(params);
        setNotices(data.data || []);
      } catch (error) {
        toast.error('Failed to load notices');
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, [search, selectedCategory]);

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Urgent':
        return <span className="badge badge-danger">Urgent Alert</span>;
      case 'High':
        return <span className="badge badge-warning">Important</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Hostel Bulletin Board</h1>
        <p className="text-sm text-navy-500 mt-1">
          Official announcements, schedule changes, and guidelines from the hostel office
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-3">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-navy-100">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
              }`}
            >
              {cat === 'All' ? 'All Notices' : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search announcements by keywords..."
            className="input pl-9 text-xs"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-24 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : notices.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Megaphone}
            title="No Notices Available"
            description="There are currently no active announcements matching your query."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <div
              key={notice._id}
              className={`card p-6 transition-all ${
                notice.isPinned
                  ? 'border-primary-400 shadow-md bg-gradient-to-r from-primary-50/20 via-white to-white'
                  : ''
              }`}
            >
              <div className="space-y-2.5">
                {/* Badges bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {notice.isPinned && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-600 text-white shadow-sm">
                      <Pin className="w-3 h-3" />
                      <span>Pinned Announcement</span>
                    </span>
                  )}
                  <span className="badge badge-info">{notice.category}</span>
                  {getPriorityBadge(notice.priority)}
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-navy-900 leading-snug">
                  {notice.title}
                </h3>

                {/* Content */}
                <p className="text-sm text-navy-700 leading-relaxed whitespace-pre-line">
                  {notice.content}
                </p>

                {/* Metadata */}
                <div className="flex items-center gap-3 text-xs text-navy-400 pt-3 border-t border-navy-100">
                  <span>Hostel Administration</span>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentNotices;
