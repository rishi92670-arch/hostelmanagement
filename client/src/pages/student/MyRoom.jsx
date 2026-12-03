import { useState, useEffect } from 'react';
import { allocationAPI } from '../../api/services';
import {
  Home,
  DoorOpen,
  Users,
  Calendar,
  Sparkles,
  Phone,
  Mail,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const MyRoom = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyRoom = async () => {
      try {
        setLoading(true);
        const res = await allocationAPI.getMyRoom();
        setData(res.data.data);
      } catch (error) {
        toast.error('Failed to load room details');
      } finally {
        setLoading(false);
      }
    };

    fetchMyRoom();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // If student has no active allocation
  if (!data || !data.room) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Home className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-navy-900 mb-2">No Room Allocated Yet</h2>
          <p className="text-sm text-navy-500 max-w-md mx-auto mb-6">
            You do not currently have an active room allocation assigned to your account.
            Please visit the hostel administrative office or contact your hostel warden for bed assignment.
          </p>

          <div className="p-4 bg-navy-50 rounded-xl text-left border border-navy-100 max-w-md mx-auto text-xs text-navy-600 space-y-2">
            <p className="font-semibold text-navy-800 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-primary-600" />
              <span>Hostel Administration Contact</span>
            </p>
            <p>Office: Ground Floor, Administrative Block</p>
            <p>Hours: Mon - Fri, 9:00 AM - 5:00 PM</p>
            <p>Email: admin@hostelhub.com</p>
          </div>
        </div>
      </div>
    );
  }

  const { room, allocation, roommates } = data;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">My Room</h1>
        <p className="text-sm text-navy-500 mt-1">
          Details about your allocated room, assigned bed, and roommates
        </p>
      </div>

      {/* Main Hero Card */}
      <div className="card overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-primary-950 text-white p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/30 text-primary-200 border border-primary-400/30">
                Block {room.block}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90">
                Floor {room.floor}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Active Resident
              </span>
            </div>

            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-1">
              Room {room.roomNumber}
            </h2>

            <p className="text-navy-300 text-sm mt-2 flex items-center gap-2">
              <span>{room.roomType} Room</span>
              <span>•</span>
              <span>Academic Year {allocation.academicYear}</span>
            </p>
          </div>

          {/* Assigned Bed Badge */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex items-center gap-5 shrink-0">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg">
              <span className="text-2xl font-black text-white">B{allocation.bedNumber}</span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-primary-200 font-semibold">Your Assignment</p>
              <p className="text-xl font-bold text-white mt-0.5">Bed #{allocation.bedNumber}</p>
              <p className="text-xs text-navy-300">Allocated {new Date(allocation.startDate).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Quick Specs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/10 text-xs">
          <div>
            <span className="text-navy-400 block">Room Capacity</span>
            <strong className="text-sm text-white font-semibold">{room.capacity} Beds</strong>
          </div>
          <div>
            <span className="text-navy-400 block">Current Occupancy</span>
            <strong className="text-sm text-white font-semibold">{room.currentOccupancy} Occupants</strong>
          </div>
          <div>
            <span className="text-navy-400 block">Semester Fee</span>
            <strong className="text-sm text-white font-semibold">₹{room.feePerSemester?.toLocaleString('en-IN')}</strong>
          </div>
          <div>
            <span className="text-navy-400 block">Room Status</span>
            <strong className="text-sm text-emerald-400 font-semibold">Verified Active</strong>
          </div>
        </div>
      </div>

      {/* Grid: Amenities & Roommates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Amenities Card */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary-600" />
            <h3 className="text-base font-bold text-navy-900">Room Amenities</h3>
          </div>

          {room.amenities?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {room.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="px-3 py-1.5 rounded-lg bg-navy-50 border border-navy-200 text-xs font-medium text-navy-700 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{amenity}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-navy-500">Standard hostel amenities included.</p>
          )}

          {/* Hostel Rules reminder */}
          <div className="mt-6 pt-4 border-t border-navy-100">
            <h4 className="text-xs font-bold text-navy-800 uppercase tracking-wider mb-2">Hostel Guidelines</h4>
            <ul className="text-xs text-navy-500 space-y-1.5 list-disc pl-4">
              <li>Curfew is 10:00 PM on weekdays.</li>
              <li>Keep noise levels low during study hours (8 PM - 6 AM).</li>
              <li>Report electrical or plumbing faults via Complaints.</li>
            </ul>
          </div>
        </div>

        {/* Roommates Section (Span 2 cols) */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" />
              <h3 className="text-base font-bold text-navy-900">
                Your Roommates ({roommates?.length || 0})
              </h3>
            </div>
            <span className="text-xs text-navy-400 font-medium">
              Sharing Room {room.roomNumber}
            </span>
          </div>

          {!roommates || roommates.length === 0 ? (
            <div className="p-8 text-center bg-navy-50 rounded-xl border border-dashed border-navy-200">
              <Users className="w-8 h-8 text-navy-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-navy-800">No other roommates yet</p>
              <p className="text-xs text-navy-500 mt-1 max-w-xs mx-auto">
                {room.capacity > 1
                  ? 'Other beds in this room are currently available or unassigned.'
                  : 'You have a private single room.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {roommates.map((rm) => (
                <div
                  key={rm.allocationId}
                  className="p-4 rounded-xl border border-navy-200 bg-white hover:border-primary-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                      {rm.student?.name?.charAt(0) || 'R'}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-navy-900">{rm.student?.name}</p>
                        <span className="badge badge-neutral text-[10px] font-bold">
                          Bed {rm.bedNumber}
                        </span>
                      </div>
                      <p className="text-xs text-navy-500 mt-0.5">
                        {rm.student?.enrollmentNo ? `${rm.student.enrollmentNo} • ` : ''}
                        {rm.student?.department || 'Student'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1 text-xs text-navy-600 pl-14 sm:pl-0">
                    {rm.student?.phone && (
                      <span className="flex items-center gap-1 text-navy-700">
                        <Phone className="w-3.5 h-3.5 text-navy-400" />
                        <span>{rm.student.phone}</span>
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-navy-500 text-[11px]">
                      <Mail className="w-3.5 h-3.5 text-navy-400" />
                      <span>{rm.student?.email}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyRoom;
