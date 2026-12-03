import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Receipt,
  MessageSquareWarning,
  Megaphone,
  ArrowRight,
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();

  const quickLinks = [
    { to: '/student/my-room', icon: Home, label: 'My Room', description: 'View your room details & roommates', color: 'bg-blue-100 text-blue-600' },
    { to: '/student/fees', icon: Receipt, label: 'Fee History', description: 'Check payment status & dues', color: 'bg-emerald-100 text-emerald-600' },
    { to: '/student/complaints', icon: MessageSquareWarning, label: 'Complaints', description: 'File or track a complaint', color: 'bg-amber-100 text-amber-600' },
    { to: '/student/notices', icon: Megaphone, label: 'Notices', description: 'View hostel announcements', color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy-900">
          Welcome, {user?.name} 👋
        </h1>
        <p className="text-navy-500 mt-1">
          Access your hostel information and services below.
        </p>
      </div>

      {/* Info card */}
      <div className="card p-6 mb-6 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-primary-200 text-sm font-medium">Student Profile</p>
            <h2 className="text-xl font-bold text-white mt-1">{user?.name}</h2>
            <p className="text-primary-200 text-sm mt-1">{user?.email}</p>
            {user?.enrollmentNo && (
              <p className="text-primary-200 text-sm">Enrollment: {user.enrollmentNo}</p>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <span className="text-2xl font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Quick links grid */}
      <h2 className="text-lg font-semibold text-navy-900 mb-4">Quick Access</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickLinks.map((link) => (
          <a
            key={link.to}
            href={link.to}
            className="card-hover p-5 flex items-start gap-4 group"
          >
            <div className={`stat-icon ${link.color}`}>
              <link.icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-navy-900 group-hover:text-primary-700 transition-colors">{link.label}</h3>
                <ArrowRight className="w-4 h-4 text-navy-300 group-hover:text-primary-600 transition-colors" />
              </div>
              <p className="text-xs text-navy-500 mt-1">{link.description}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default StudentDashboard;
