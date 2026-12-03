import { useState, useEffect } from 'react';
import { analyticsAPI } from '../../api/services';
import {
  BarChart3,
  TrendingUp,
  CreditCard,
  DoorOpen,
  Users,
  MessageSquareWarning,
  Printer,
  Download,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  PieChart as PieIcon,
  Layers,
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

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await analyticsAPI.getDashboard();
        setData(res.data.data);
      } catch (error) {
        toast.error('Failed to load analytics data');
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Reports & Analytics Hub</h1>
          <p className="text-sm text-navy-500 mt-1">
            Institutional metrics, bed utilization reports, revenue auditing, and maintenance analytics
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="btn-primary"
        >
          <Printer className="w-4 h-4" />
          <span>Print Executive Report</span>
        </button>
      </div>

      {/* Printable Report Header */}
      <div className="hidden print:block pb-4 mb-4 border-b border-navy-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-navy-900">HostelHub — Executive Report</h1>
            <p className="text-xs text-navy-500">College Hostel Operational & Financial Audit</p>
          </div>
          <div className="text-right text-xs text-navy-400">
            <span>Generated on: {new Date().toLocaleDateString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <span className="text-xs font-semibold text-navy-400 uppercase tracking-wider block mb-1">
            Occupancy Rate
          </span>
          <p className="text-3xl font-extrabold text-navy-900">{kpis.occupancyRate}%</p>
          <p className="text-[11px] text-navy-500 mt-0.5">{kpis.currentOccupancy} of {kpis.totalCapacity} beds filled</p>
        </div>

        <div className="card p-4 border-l-4 border-l-emerald-500">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider block mb-1">
            Collection Efficiency
          </span>
          <p className="text-3xl font-extrabold text-navy-900">{kpis.feeCollectionRate}%</p>
          <p className="text-[11px] text-navy-500 mt-0.5">₹{kpis.totalFeeCollected?.toLocaleString('en-IN')} collected</p>
        </div>

        <div className="card p-4 border-l-4 border-l-primary-600">
          <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider block mb-1">
            Resolution Rate
          </span>
          <p className="text-3xl font-extrabold text-navy-900">{kpis.resolutionRate}%</p>
          <p className="text-[11px] text-navy-500 mt-0.5">{kpis.resolvedComplaints} of {kpis.totalComplaints} tickets closed</p>
        </div>

        <div className="card p-4 border-l-4 border-l-amber-500">
          <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider block mb-1">
            Outstanding Due
          </span>
          <p className="text-3xl font-extrabold text-navy-900">
            ₹{kpis.totalFeePending?.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-navy-500 mt-0.5">{kpis.overdueFeesCount} overdue accounts</p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block Capacity Chart */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Block Bed Capacity Breakdown</h2>
              <p className="text-xs text-navy-500">Occupancy comparison across residential blocks</p>
            </div>
            <Layers className="w-5 h-5 text-navy-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.blockOccupancy || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="occupied" name="Occupied Beds" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="available" name="Available Beds" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Complaints by Category Chart */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Complaints by Maintenance Category</h2>
              <p className="text-xs text-navy-500">Resolution performance across disciplines</p>
            </div>
            <MessageSquareWarning className="w-5 h-5 text-navy-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.complaintsByCategory || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} />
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="count" name="Total Filed" fill="#64748B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabular Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block Inventory Table */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900 mb-3">Block Occupancy Summary</h2>
          <div className="table-container border border-navy-100 rounded-lg">
            <table className="table">
              <thead>
                <tr>
                  <th>Block</th>
                  <th>Total Beds</th>
                  <th>Occupied</th>
                  <th>Available</th>
                  <th>Utilization</th>
                </tr>
              </thead>
              <tbody>
                {charts.blockOccupancy?.map((b) => (
                  <tr key={b.block}>
                    <td className="font-bold text-navy-900">{b.block}</td>
                    <td>{b.capacity}</td>
                    <td className="text-primary-700 font-semibold">{b.occupied}</td>
                    <td className="text-emerald-700 font-semibold">{b.available}</td>
                    <td>
                      <span className="font-bold">
                        {b.capacity > 0 ? `${Math.round((b.occupied / b.capacity) * 100)}%` : '0%'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial Revenue Audit Table */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900 mb-3">Revenue Audit Ledger</h2>
          <div className="table-container border border-navy-100 rounded-lg">
            <table className="table">
              <thead>
                <tr>
                  <th>Fee Category</th>
                  <th>Invoices</th>
                  <th className="text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {charts.feeStatusBreakdown?.map((item) => (
                  <tr key={item.name}>
                    <td className="font-medium text-navy-900">{item.name}</td>
                    <td>{item.count}</td>
                    <td className="text-right font-bold text-navy-800">
                      ₹{item.value?.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                <tr className="bg-navy-50 font-bold border-t-2 border-navy-300">
                  <td className="text-navy-900">Total Demanded</td>
                  <td>{kpis.totalStudents}</td>
                  <td className="text-right text-navy-900">
                    ₹{kpis.totalFeeDemanded?.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
