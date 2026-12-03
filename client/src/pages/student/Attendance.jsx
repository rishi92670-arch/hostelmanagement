import { useState, useEffect } from 'react';
import { attendanceAPI } from '../../api/services';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Plane,
  Calendar,
  ShieldCheck,
  DoorOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const StudentAttendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMyAttendance = async () => {
    try {
      setLoading(true);
      const res = await attendanceAPI.getMyAttendance();
      setData(res.data.data);
    } catch (error) {
      toast.error('Failed to load your attendance history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAttendance();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  const summary = data?.summary || {
    totalDays: 0,
    presentCount: 0,
    absentCount: 0,
    onLeaveCount: 0,
    lateCount: 0,
    attendanceRate: 100,
  };

  const records = data?.records || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">My Hostel Attendance</h1>
        <p className="text-sm text-navy-500 mt-1">
          Review your evening roll-call history, curfew records, and official leaves
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-500">
          <p className="text-xs font-semibold text-navy-500 uppercase tracking-wider">Attendance Rate</p>
          <p className="text-3xl font-extrabold text-navy-900 mt-1">{summary.attendanceRate}%</p>
          <p className="text-xs text-navy-400 mt-0.5">{summary.presentCount} of {summary.totalDays} sessions present</p>
        </div>

        <div className="card p-4 border-l-4 border-l-emerald-500 bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Present</p>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-800 mt-1">{summary.presentCount}</p>
          <p className="text-xs text-emerald-600 mt-0.5">Recorded in hostel</p>
        </div>

        <div className="card p-4 border-l-4 border-l-rose-500 bg-rose-50/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-rose-700 uppercase tracking-wider">Absent</p>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-3xl font-extrabold text-rose-800 mt-1">{summary.absentCount}</p>
          <p className="text-xs text-rose-600 mt-0.5">Unexcused misses</p>
        </div>

        <div className="card p-4 border-l-4 border-l-sky-500 bg-sky-50/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-sky-700 uppercase tracking-wider">On Leave</p>
            <Plane className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-extrabold text-sky-800 mt-1">{summary.onLeaveCount}</p>
          <p className="text-xs text-sky-600 mt-0.5">Permitted home passes</p>
        </div>
      </div>

      {/* History Table */}
      {records.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarCheck}
            title="No Attendance Recorded Yet"
            description="Your daily roll call records will appear here as the warden conducts evening rounds."
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-navy-100 flex items-center justify-between">
            <h3 className="font-bold text-navy-900 text-sm">Recent Daily Roll Calls</h3>
            <span className="text-xs text-navy-400 font-medium">{records.length} records</span>
          </div>

          <div className="table-container border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Roll Call Date</th>
                  <th>Room Assigned</th>
                  <th>Status</th>
                  <th>Remarks / Pass Details</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec._id}>
                    <td className="font-medium text-navy-900 text-xs">
                      {new Date(rec.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    <td className="text-xs text-navy-700">
                      {rec.room ? `Room ${rec.room.roomNumber} (${rec.room.block})` : '—'}
                    </td>

                    <td>
                      {rec.status === 'Present' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Present</span>
                        </span>
                      )}
                      {rec.status === 'Absent' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Absent</span>
                        </span>
                      )}
                      {rec.status === 'On Leave' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                          <Plane className="w-3.5 h-3.5" />
                          <span>On Leave</span>
                        </span>
                      )}
                      {rec.status === 'Late' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Late Entry</span>
                        </span>
                      )}
                    </td>

                    <td className="text-xs text-navy-500">
                      {rec.remarks || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAttendance;
