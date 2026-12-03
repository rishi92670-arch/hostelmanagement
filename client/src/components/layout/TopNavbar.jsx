import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, LogOut, User, ChevronDown, Bell } from 'lucide-react';

const TopNavbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-navy-200 px-4 sm:px-6">
      <div className="flex items-center justify-between h-16">
        {/* Left: Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-navy-600 hover:bg-navy-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Right side */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Notifications placeholder */}
          <button className="relative p-2 rounded-lg text-navy-500 hover:bg-navy-100 transition-colors">
            <Bell className="w-5 h-5" />
          </button>

          {/* User dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-navy-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-sm font-semibold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-navy-900 leading-tight">{user?.name}</p>
                <p className="text-xs text-navy-500 capitalize">{user?.role}</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-navy-400 hidden sm:block transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-navy-200 shadow-lg py-1 z-50">
                <div className="px-4 py-3 border-b border-navy-100">
                  <p className="text-sm font-semibold text-navy-900">{user?.name}</p>
                  <p className="text-xs text-navy-500 truncate">{user?.email}</p>
                </div>

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate(user?.role === 'admin' ? '/admin/dashboard' : '/student/profile');
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-navy-700 hover:bg-navy-50 transition-colors"
                >
                  <User className="w-4 h-4" />
                  {user?.role === 'admin' ? 'Dashboard' : 'Profile'}
                </button>

                <div className="border-t border-navy-100 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
