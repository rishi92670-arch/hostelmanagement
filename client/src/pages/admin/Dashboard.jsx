import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { analyticsAPI } from '../../api/services';
import {
  Users,
  DoorOpen,
  CreditCard,
  MessageSquareWarning,
  TrendingUp,
  ArrowRight,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  Megaphone,
  CalendarCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];
const CATEGORY_COLORS = ['#6366F1', '#3B82F6', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6'];

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await analyticsAPI.getDashboard();
        setData(res.data.data);
      } catch (error) {
        toast.error('Failed to load dashboard analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const charts = data?.charts || {};
  const recent = data?.recentActivity || {};

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Welcome back, {user?.name || 'Administrator'} 👋
          </h1>
          <p className="text-sm text-navy-500 mt-1">
            HostelHub operational overview, live occupancy, and financial metrics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live System Operational</span>
          </span>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="card p-5 hover:border-primary-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy-500 uppercase tracking-wider">Students</span>
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-navy-900 mt-2">{kpis.totalStudents}</p>
          <div className="flex items-center justify-between text-xs text-navy-500 mt-2 pt-2 border-t border-navy-100">
            <span>{kpis.activeAllocations} resident</span>
            <span className="text-amber-600 font-medium">{kpis.unallocatedStudents} unassigned</span>
          </div>
        </div>

        {/* Room Occupancy */}
        <div className="card p-5 hover:border-primary-200 transition-all border-l-4 border-l-primary-600">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-primary-700 uppercase tracking-wider">Bed Occupancy</span>
            <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
              <DoorOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-navy-900 mt-2">{kpis.occupancyRate}%</p>
          <div className="flex items-center justify-between text-xs text-navy-500 mt-2 pt-2 border-t border-navy-100">
            <span>{kpis.currentOccupancy} / {kpis.totalCapacity} beds filled</span>
            <span className="text-emerald-600 font-medium">{kpis.availableRooms} rooms free</span>
          </div>
        </div>

        {/* Fee Collection */}
        <div className="card p-5 hover:border-primary-200 transition-all border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Fee Collected</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-navy-900 mt-2">
            ₹{kpis.totalFeeCollected?.toLocaleString('en-IN')}
          </p>
          <div className="flex items-center justify-between text-xs text-navy-500 mt-2 pt-2 border-t border-navy-100">
            <span>{kpis.feeCollectionRate}% collection rate</span>
            <span className="text-amber-600 font-medium">₹{kpis.totalFeePending?.toLocaleString('en-IN')} due</span>
          </div>
        </div>

        {/* Complaints */}
        <div className="card p-5 hover:border-primary-200 transition-all border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Open Tickets</span>
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-navy-900 mt-2">{kpis.openComplaints}</p>
          <div className="flex items-center justify-between text-xs text-navy-500 mt-2 pt-2 border-t border-navy-100">
            <span>{kpis.resolvedComplaints} resolved</span>
            <span className="text-emerald-600 font-medium">{kpis.resolutionRate}% closed</span>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Block Bed Occupancy Bar Chart (2 cols) */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Bed Occupancy by Block</h2>
              <p className="text-xs text-navy-500">Occupied vs Available student beds across blocks</p>
            </div>
            <span className="badge badge-neutral text-xs">Live Status</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.blockOccupancy || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="block" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '8px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                    border: 'none',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="occupied" name="Occupied Beds" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="available" name="Available Beds" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Payment Breakdown Pie Chart (1 col) */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Fee Status Share</h2>
                <p className="text-xs text-navy-500">Revenue collection breakdown</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600">₹{kpis.totalFeeDemanded?.toLocaleString('en-IN')}</span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.feeStatusBreakdown?.filter((item) => item.count > 0) || []}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {charts.feeStatusBreakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Custom Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-navy-100 text-xs">
            {charts.feeStatusBreakdown?.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-navy-600 truncate">{entry.name}:</span>
                <span className="font-bold text-navy-900">{entry.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Navigation Shortcuts */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-navy-900 mb-4">Quick Management Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { label: 'Roll Call', path: '/admin/attendance', icon: CalendarCheck, color: 'text-rose-600 bg-rose-50' },
            { label: 'Add Room', path: '/admin/rooms', icon: DoorOpen, color: 'text-primary-600 bg-primary-50' },
            { label: 'Allocate Bed', path: '/admin/allocations', icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Record Fee', path: '/admin/fees', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'View Complaints', path: '/admin/complaints', icon: MessageSquareWarning, color: 'text-amber-600 bg-amber-50' },
            { label: 'Publish Notice', path: '/admin/notices', icon: Megaphone, color: 'text-purple-600 bg-purple-50' },
            { label: 'Full Analytics', path: '/admin/analytics', icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
          ].map((action) => (
            <a
              key={action.label}
              href={action.path}
              className="flex flex-col items-center text-center p-3.5 rounded-xl border border-navy-100 hover:border-primary-300 hover:shadow-sm transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${action.color}`}>
                <action.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-navy-800 group-hover:text-primary-700">
                {action.label}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Bottom Row: Recent Allocations & Complaints */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Allocations */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-900">Recent Room Allocations</h2>
            <a href="/admin/allocations" className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {!recent.allocations || recent.allocations.length === 0 ? (
            <p className="text-xs text-navy-400 py-6 text-center">No recent allocations.</p>
          ) : (
            <div className="space-y-3">
              {recent.allocations.map((alloc) => (
                <div
                  key={alloc._id}
                  className="p-3 rounded-xl border border-navy-100 bg-navy-50/50 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-xs">
                      {alloc.student?.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">{alloc.student?.name}</p>
                      <p className="text-[11px] text-navy-400">{alloc.student?.enrollmentNo || 'Student'}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-navy-800">
                      Room {alloc.room?.roomNumber} (Bed {alloc.bedNumber})
                    </span>
                    <span className="block text-[10px] text-navy-400">Block {alloc.room?.block}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Complaints */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-900">Latest Maintenance Requests</h2>
            <a href="/admin/complaints" className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {!recent.complaints || recent.complaints.length === 0 ? (
            <p className="text-xs text-navy-400 py-6 text-center">No recent complaints.</p>
          ) : (
            <div className="space-y-3">
              {recent.complaints.map((comp) => (
                <div
                  key={comp._id}
                  className="p-3 rounded-xl border border-navy-100 bg-navy-50/50 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5 max-w-[240px]">
                    <p className="font-semibold text-navy-900 truncate">{comp.title}</p>
                    <p className="text-[11px] text-navy-400">
                      {comp.student?.name} • Room {comp.room?.roomNumber || 'N/A'}
                    </p>
                  </div>

                  <span
                    className={`badge text-[10px] ${
                      comp.status === 'Resolved'
                        ? 'badge-success'
                        : comp.status === 'In Progress'
                        ? 'badge-info'
                        : 'badge-warning'
                    }`}
                  >
                    {comp.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
