import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  ArrowLeftRight,
  CreditCard,
  MessageSquareWarning,
  Megaphone,
  BarChart3,
  User,
  Home,
  Receipt,
  X,
  Building2,
  CalendarCheck,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();

  const adminNavItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/attendance', icon: CalendarCheck, label: 'Attendance' },
    { to: '/admin/students', icon: Users, label: 'Students' },
    { to: '/admin/rooms', icon: DoorOpen, label: 'Rooms' },
    { to: '/admin/allocations', icon: ArrowLeftRight, label: 'Allocations' },
    { to: '/admin/fees', icon: CreditCard, label: 'Fee Management' },
    { to: '/admin/complaints', icon: MessageSquareWarning, label: 'Complaints' },
    { to: '/admin/notices', icon: Megaphone, label: 'Notices' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const studentNavItems = [
    { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/student/attendance', icon: CalendarCheck, label: 'My Attendance' },
    { to: '/student/my-room', icon: Home, label: 'My Room' },
    { to: '/student/fees', icon: Receipt, label: 'Fee History' },
    { to: '/student/complaints', icon: MessageSquareWarning, label: 'Complaints' },
    { to: '/student/notices', icon: Megaphone, label: 'Notice Board' },
    { to: '/student/profile', icon: User, label: 'Profile' },
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
        : 'text-navy-300 hover:text-white hover:bg-navy-800'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-navy-900 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-navy-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-600/30">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">HostelHub</h1>
              <p className="text-[10px] text-navy-400 uppercase tracking-widest">Management</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-navy-400 hover:text-white hover:bg-navy-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClasses}
              onClick={onClose}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-navy-800">
          <p className="text-xs text-navy-500">© 2024 HostelHub</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
