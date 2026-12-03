import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/services';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  DoorOpen,
  Lock,
  Save,
  CheckCircle2,
  Shield,
  KeyRound,
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentProfile = () => {
  const { user, updateUser } = useAuth();

  // Contact Form
  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    guardianName: user?.guardianName || '',
    guardianPhone: user?.guardianPhone || '',
  });
  const [contactLoading, setContactLoading] = useState(false);

  // Password Form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setContactForm({
        name: user.name || '',
        phone: user.phone || '',
        guardianName: user.guardianName || '',
        guardianPhone: user.guardianPhone || '',
      });
    }
  }, [user]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactLoading(true);
    try {
      const { data } = await authAPI.updateProfile(contactForm);
      updateUser(data.data);
      toast.success('Profile details updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setContactLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setPasswordLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully!');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Student Profile</h1>
        <p className="text-sm text-navy-500 mt-1">
          Manage your personal information, emergency contacts, and account security
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="card p-6 bg-gradient-to-r from-navy-900 to-primary-950 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-primary-200 text-xs">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-white">
                  {user?.enrollmentNo || 'No Enrollment No'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-500/30 text-primary-200">
                  {user?.department || 'Department N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="sm:text-right text-xs text-navy-300">
            <span className="block text-navy-400 uppercase tracking-widest text-[10px]">Account Role</span>
            <span className="font-bold text-white text-sm capitalize">{user?.role} Account</span>
            <span className="block text-emerald-400 mt-1">● Active Student</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Information Form */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-navy-100">
            <User className="w-5 h-5 text-primary-600" />
            <h3 className="text-base font-bold text-navy-900">Contact & Guardian Info</h3>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input
                type="text"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="input"
                required
              />
            </div>

            <div>
              <label className="label">Phone Number</label>
              <input
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                className="input"
              />
            </div>

            <div>
              <label className="label">Guardian / Parent Name</label>
              <input
                type="text"
                value={contactForm.guardianName}
                onChange={(e) => setContactForm({ ...contactForm, guardianName: e.target.value })}
                placeholder="e.g. Mr. Sharma"
                className="input"
              />
            </div>

            <div>
              <label className="label">Guardian Emergency Phone</label>
              <input
                type="tel"
                value={contactForm.guardianPhone}
                onChange={(e) => setContactForm({ ...contactForm, guardianPhone: e.target.value })}
                placeholder="e.g. 9876543212"
                className="input"
              />
            </div>

            <button
              type="submit"
              disabled={contactLoading}
              className="btn-primary w-full justify-center"
            >
              <Save className="w-4 h-4" />
              <span>{contactLoading ? 'Saving...' : 'Save Profile Details'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-navy-100">
            <KeyRound className="w-5 h-5 text-primary-600" />
            <h3 className="text-base font-bold text-navy-900">Change Password</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                placeholder="Enter current password"
                className="input"
                required
              />
            </div>

            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                placeholder="Minimum 6 characters"
                className="input"
                required
              />
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                placeholder="Re-enter new password"
                className="input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="btn-primary w-full justify-center"
            >
              <Lock className="w-4 h-4" />
              <span>{passwordLoading ? 'Updating...' : 'Change Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
