import { useState, useEffect } from 'react';
import { attendanceAPI } from '../../api/services';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Plane,
  Search,
  Filter,
  CheckCheck,
  Printer,
  Save,
  AlertTriangle,
  Phone,
  DoorOpen,
  User,
  Users,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const getTodayString = () => new Date().toISOString().split('T')[0];

const getYesterdayString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

const Attendance = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedBlock, setSelectedBlock] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState(null);
  const [attendanceSheet, setAttendanceSheet] = useState([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Fetch daily attendance
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = {
        date: selectedDate,
      };
      if (selectedBlock) params.block = selectedBlock;
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const { data } = await attendanceAPI.getDaily(params);
      setAttendanceSheet(data.data.sheet || []);
      setSummary(data.data.summary || null);
      setHasUnsavedChanges(false);
    } catch (error) {
      toast.error('Failed to load attendance roll call');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate, selectedBlock, search, statusFilter]);

  // Update status for a single student in local state
  const handleStatusChange = (studentId, newStatus) => {
    setAttendanceSheet((prev) =>
      prev.map((item) =>
        item.studentId === studentId
          ? { ...item, status: newStatus }
          : item
      )
    );
    setHasUnsavedChanges(true);
  };

  // Update remarks for a single student
  const handleRemarksChange = (studentId, remarks) => {
    setAttendanceSheet((prev) =>
      prev.map((item) =>
        item.studentId === studentId
          ? { ...item, remarks }
          : item
      )
    );
    setHasUnsavedChanges(true);
  };

  // Quick mark all present
  const handleQuickMarkAllPresent = async () => {
    try {
      setSaving(true);
      const { data } = await attendanceAPI.markQuickPresent({
        date: selectedDate,
        block: selectedBlock,
      });
      toast.success(data.message || 'Marked all residents Present');
      fetchAttendance();
    } catch (error) {
      toast.error('Failed to mark all present');
    } finally {
      setSaving(false);
    }
  };

  // Save all current sheet changes
  const handleSaveAttendance = async () => {
    if (attendanceSheet.length === 0) return;
    try {
      setSaving(true);
      const recordsToSave = attendanceSheet.map((item) => ({
        studentId: item.studentId,
        roomId: item.room._id,
        status: item.status === 'Unmarked' ? 'Present' : item.status,
        remarks: item.remarks,
      }));

      const { data } = await attendanceAPI.mark({
        date: selectedDate,
        records: recordsToSave,
      });

      toast.success(data.message || 'Attendance records saved successfully');
      setHasUnsavedChanges(false);
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  // Print roll call sheet
  const handlePrint = () => {
    window.print();
  };

  // Get absent students for alert bar
  const absentStudents = attendanceSheet.filter((item) => item.status === 'Absent');

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Hostel Attendance & Roll Call</h1>
            <span className="badge badge-primary text-[10px]">Night Curfew</span>
          </div>
          <p className="text-sm text-navy-500 mt-1">
            Conduct daily evening roll calls, monitor absentees, night outs, and curfew adherence
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            onClick={handleQuickMarkAllPresent}
            disabled={saving || loading || attendanceSheet.length === 0}
            className="btn-secondary flex items-center gap-2 text-xs font-semibold py-2"
            title="Mark all residents as Present in one click"
          >
            <CheckCheck className="w-4 h-4 text-emerald-600" />
            <span>Mark All Present</span>
          </button>

          <button
            onClick={handlePrint}
            className="btn-secondary flex items-center gap-2 text-xs py-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Roll Call</span>
          </button>

          <button
            onClick={handleSaveAttendance}
            disabled={saving || loading}
            className={`btn-primary flex items-center gap-2 text-xs py-2 ${
              hasUnsavedChanges ? 'ring-2 ring-primary-400 animate-pulse' : ''
            }`}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes *' : 'Save Attendance'}</span>
          </button>
        </div>
      </div>

      {/* Date & Block Controls Strip */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Date Picker + Quick Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Calendar className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input pl-9 py-1.5 text-xs font-semibold text-navy-900"
              />
            </div>

            <button
              onClick={() => setSelectedDate(getTodayString())}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedDate === getTodayString()
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-700 hover:bg-navy-200'
              }`}
            >
              Today
            </button>

            <button
              onClick={() => setSelectedDate(getYesterdayString())}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedDate === getYesterdayString()
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-700 hover:bg-navy-200'
              }`}
            >
              Yesterday
            </button>
          </div>

          {/* Block Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-navy-400 font-medium">Block:</span>
            {['', 'A', 'B', 'C', 'D'].map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBlock(b ? `Block ${b}` : '')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  (b === '' && selectedBlock === '') || selectedBlock === `Block ${b}`
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
                }`}
              >
                {b ? `Block ${b}` : 'All Blocks'}
              </button>
            ))}
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="pt-2 border-t border-navy-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: 'All Residents', value: '' },
              { label: 'Present', value: 'Present' },
              { label: 'Absent', value: 'Absent' },
              { label: 'On Leave', value: 'On Leave' },
              { label: 'Late', value: 'Late' },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  statusFilter === tab.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, room, bed..."
              className="input pl-8 py-1.5 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Real-Time Roll Call Stats */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="card p-3.5">
            <p className="text-[11px] font-semibold text-navy-500 uppercase tracking-wider">Residents</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{summary.totalResidents}</p>
            <p className="text-[11px] text-navy-400 mt-0.5">{summary.markedCount} marked roll-call</p>
          </div>

          <div className="card p-3.5 border-l-4 border-l-emerald-500 bg-emerald-50/20">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Present</p>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-800 mt-1">{summary.presentCount}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
              {summary.attendanceRate}% present rate
            </p>
          </div>

          <div className="card p-3.5 border-l-4 border-l-rose-500 bg-rose-50/20">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Absent</p>
              <XCircle className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-rose-800 mt-1">{summary.absentCount}</p>
            <p className="text-[11px] text-rose-600 font-medium mt-0.5">Unexcused absentees</p>
          </div>

          <div className="card p-3.5 border-l-4 border-l-sky-500 bg-sky-50/20">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-sky-700 uppercase tracking-wider">On Leave</p>
              <Plane className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-sky-800 mt-1">{summary.onLeaveCount}</p>
            <p className="text-[11px] text-sky-600 font-medium mt-0.5">Official gate passes</p>
          </div>

          <div className="card p-3.5 border-l-4 border-l-amber-500 bg-amber-50/20">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">Late</p>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-800 mt-1">{summary.lateCount}</p>
            <p className="text-[11px] text-amber-600 font-medium mt-0.5">Late entry records</p>
          </div>
        </div>
      )}

      {/* Absent Alert Callout */}
      {absentStudents.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-800">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-rose-900 text-sm">
              Missing / Absent Residents Alert ({absentStudents.length})
            </p>
            <p className="text-rose-700 mt-0.5">
              The following resident(s) are recorded absent for {selectedDate}. Contact emergency guardians if unexcused:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {absentStudents.map((s) => (
                <span
                  key={s.studentId}
                  className="px-2.5 py-1 rounded-md bg-white border border-rose-300 font-semibold text-rose-900 flex items-center gap-1.5 shadow-2xs"
                >
                  <DoorOpen className="w-3.5 h-3.5 text-rose-600" />
                  <span>{s.name} (Room {s.room.roomNumber})</span>
                  {s.phone && <span className="font-mono text-navy-500 font-normal">📞 {s.phone}</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Roster Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : attendanceSheet.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarCheck}
            title="No Allocated Residents Found"
            description="There are currently no active student room allocations matching your block filter."
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="p-3 bg-navy-50/70 border-b border-navy-100 flex items-center justify-between text-xs text-navy-500">
            <span>
              Showing <strong>{attendanceSheet.length}</strong> resident(s) for <strong>{selectedDate}</strong>
            </span>
            {hasUnsavedChanges && (
              <span className="badge badge-warning text-[10px] animate-pulse">
                Unsaved attendance edits — Click Save Attendance above
              </span>
            )}
          </div>

          <div className="table-container border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Room & Bed</th>
                  <th>Student Resident</th>
                  <th>Roll-Call Status</th>
                  <th>Remarks / Gate Pass Note</th>
                </tr>
              </thead>
              <tbody>
                {attendanceSheet.map((item) => (
                  <tr key={item.studentId} className="hover:bg-navy-50/40 transition-colors">
                    {/* Room & Bed */}
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-navy-100 text-navy-700 flex items-center justify-center font-bold text-xs">
                          {item.room.block.replace('Block ', '')}
                        </div>
                        <div>
                          <p className="font-bold text-navy-900 text-xs">
                            Room {item.room.roomNumber}
                          </p>
                          <p className="text-[11px] text-navy-500 font-medium">
                            Bed #{item.bedNumber} • {item.room.block}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Student Info */}
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 text-white font-bold flex items-center justify-center text-xs">
                          {item.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900 leading-tight text-xs">{item.name}</p>
                          <p className="text-[11px] text-navy-500 font-mono">
                            {item.enrollmentNo || item.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Status Toggle Button Group */}
                    <td>
                      <div className="inline-flex rounded-lg border border-navy-200 p-0.5 bg-navy-50">
                        {/* Present */}
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.studentId, 'Present')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                            item.status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-navy-600 hover:text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Present</span>
                        </button>

                        {/* Absent */}
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.studentId, 'Absent')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                            item.status === 'Absent'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-navy-600 hover:text-rose-700 hover:bg-rose-50'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Absent</span>
                        </button>

                        {/* On Leave */}
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.studentId, 'On Leave')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                            item.status === 'On Leave'
                              ? 'bg-sky-600 text-white shadow-xs'
                              : 'text-navy-600 hover:text-sky-700 hover:bg-sky-50'
                          }`}
                        >
                          <Plane className="w-3.5 h-3.5" />
                          <span>Leave</span>
                        </button>

                        {/* Late */}
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.studentId, 'Late')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                            item.status === 'Late'
                              ? 'bg-amber-600 text-white shadow-xs'
                              : 'text-navy-600 hover:text-amber-700 hover:bg-amber-50'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Late</span>
                        </button>
                      </div>
                    </td>

                    {/* Remarks Input */}
                    <td>
                      <input
                        type="text"
                        value={item.remarks}
                        onChange={(e) => handleRemarksChange(item.studentId, e.target.value)}
                        placeholder="e.g. Leave pass, sick, library..."
                        className="input text-xs py-1.5 w-full max-w-xs"
                      />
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

export default Attendance;
