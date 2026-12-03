import { useState, useEffect, useRef } from 'react';
import { feeAPI, studentAPI } from '../../api/services';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  DollarSign,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  X,
  Building2,
  Calendar,
  Wallet,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  // Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    studentId: '',
    amount: 25000,
    semester: 'Semester 1',
    academicYear: '2024-2025',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  // Payment Form
  const [paymentForm, setPaymentForm] = useState({
    amountPaid: '',
    paymentMethod: 'UPI',
    transactionId: '',
  });

  const receiptPrintRef = useRef(null);

  const fetchFees = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 15,
      };
      if (search) params.search = search;
      if (selectedStatus) params.status = selectedStatus;
      if (selectedSemester) params.semester = selectedSemester;

      const { data } = await feeAPI.getAll(params);
      setFees(data.data || []);
      setStats(data.stats || null);
      setTotalPages(data.pagination?.pages || 1);
    } catch (error) {
      toast.error('Failed to fetch fee records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFees();
  }, [search, selectedStatus, selectedSemester, currentPage]);

  // Open Invoice Modal
  const handleOpenInvoiceModal = async () => {
    setIsInvoiceModalOpen(true);
    try {
      const res = await studentAPI.getAll({ limit: 100 });
      setStudentsList(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load students');
    }
  };

  // Submit Invoice
  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceForm.studentId || !invoiceForm.amount || !invoiceForm.dueDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    setActionLoading(true);
    try {
      await feeAPI.create(invoiceForm);
      toast.success('Fee demand invoice generated successfully!');
      setIsInvoiceModalOpen(false);
      fetchFees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate fee demand');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Record Payment Modal
  const handleOpenPaymentModal = (fee) => {
    setSelectedFee(fee);
    setPaymentForm({
      amountPaid: fee.balance,
      paymentMethod: 'UPI',
      transactionId: '',
    });
    setIsPaymentModalOpen(true);
  };

  // Submit Record Payment
  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentForm.amountPaid || Number(paymentForm.amountPaid) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setActionLoading(true);
    try {
      await feeAPI.recordPayment(selectedFee._id, paymentForm);
      toast.success(`Payment of ₹${Number(paymentForm.amountPaid).toLocaleString('en-IN')} recorded!`);
      setIsPaymentModalOpen(false);
      setSelectedFee(null);
      fetchFees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Receipt Modal
  const handleOpenReceiptModal = (fee) => {
    setSelectedFee(fee);
    setIsReceiptModalOpen(true);
  };

  // Print Receipt
  const handlePrintReceipt = () => {
    window.print();
  };

  const getStatusBadge = (fee) => {
    const isOverdue =
      (fee.paymentStatus === 'Pending' || fee.paymentStatus === 'Partial') &&
      new Date(fee.dueDate) < new Date();

    if (fee.paymentStatus === 'Paid') {
      return <span className="badge badge-success">Paid</span>;
    }
    if (isOverdue) {
      return <span className="badge badge-danger">Overdue</span>;
    }
    if (fee.paymentStatus === 'Partial') {
      return <span className="badge badge-warning">Partial</span>;
    }
    return <span className="badge badge-info">Pending</span>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Fee Management</h1>
          <p className="text-sm text-navy-500 mt-1">
            Track student fee demands, record payments, and issue official receipts
          </p>
        </div>

        <button
          onClick={handleOpenInvoiceModal}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Fee Demand</span>
        </button>
      </div>

      {/* Financial Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-500 uppercase tracking-wider">Total Demanded</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">
              ₹{stats.totalAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-0.5">Total fees generated</p>
          </div>

          <div className="card p-4 border-l-4 border-l-emerald-500">
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Total Collected</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">
              ₹{stats.totalCollected.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-0.5">
              {stats.totalAmount > 0
                ? `${Math.round((stats.totalCollected / stats.totalAmount) * 100)}% collected`
                : '0%'}
            </p>
          </div>

          <div className="card p-4 border-l-4 border-l-amber-500">
            <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Outstanding Balance</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">
              ₹{stats.totalPending.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-0.5">Pending collection</p>
          </div>

          <div className="card p-4 border-l-4 border-l-red-500">
            <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Overdue Dues</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{stats.overdueCount}</p>
            <p className="text-xs text-navy-400 mt-0.5">Invoices past due date</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {[
            { label: 'All Invoices', value: '' },
            { label: 'Pending', value: 'Pending' },
            { label: 'Partial', value: 'Partial' },
            { label: 'Paid', value: 'Paid' },
            { label: 'Overdue', value: 'Overdue' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setSelectedStatus(tab.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedStatus === tab.value
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Semester Filters */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search student, receipt, txn..."
              className="input pl-9 text-xs"
            />
          </div>

          <select
            value={selectedSemester}
            onChange={(e) => {
              setSelectedSemester(e.target.value);
              setCurrentPage(1);
            }}
            className="input w-auto text-xs py-2"
          >
            <option value="">All Semesters</option>
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : fees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CreditCard}
            title="No Fee Records Found"
            description="No fee demands match your criteria. Generate an invoice to get started."
            action={
              <button onClick={handleOpenInvoiceModal} className="btn-primary btn-sm">
                <Plus className="w-4 h-4" />
                Generate First Fee Demand
              </button>
            }
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Semester / Year</th>
                  <th>Total Fee</th>
                  <th>Amount Paid</th>
                  <th>Balance Due</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Payment Info</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((fee) => {
                  const isPaid = fee.paymentStatus === 'Paid';
                  const isOverdue =
                    !isPaid && new Date(fee.dueDate) < new Date();

                  return (
                    <tr key={fee._id}>
                      {/* Student */}
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-xs">
                            {fee.student?.name?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <p className="font-semibold text-navy-900 leading-tight">
                              {fee.student?.name || 'Unknown Student'}
                            </p>
                            <p className="text-xs text-navy-500">
                              {fee.student?.enrollmentNo ? `${fee.student.enrollmentNo} • ` : ''}
                              {fee.student?.department || 'Student'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Semester */}
                      <td>
                        <span className="font-medium text-navy-800 text-xs block">
                          {fee.semester}
                        </span>
                        <span className="text-[11px] text-navy-400">
                          {fee.academicYear}
                        </span>
                      </td>

                      {/* Total */}
                      <td className="font-semibold text-navy-900">
                        ₹{fee.amount.toLocaleString('en-IN')}
                      </td>

                      {/* Paid */}
                      <td className="text-emerald-700 font-semibold">
                        ₹{fee.paidAmount.toLocaleString('en-IN')}
                      </td>

                      {/* Balance */}
                      <td>
                        <div className="space-y-1 min-w-[100px]">
                          <span
                            className={`font-bold text-xs ${
                              fee.balance > 0 ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            ₹{fee.balance.toLocaleString('en-IN')}
                          </span>
                          <div className="w-20 bg-navy-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((fee.paidAmount / fee.amount) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Due Date */}
                      <td>
                        <span
                          className={`text-xs font-medium ${
                            isOverdue ? 'text-red-600 font-bold' : 'text-navy-600'
                          }`}
                        >
                          {new Date(fee.dueDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </td>

                      {/* Status */}
                      <td>{getStatusBadge(fee)}</td>

                      {/* Payment info */}
                      <td>
                        {fee.receiptNumber ? (
                          <div className="text-xs">
                            <span className="font-mono text-primary-700 block">
                              {fee.receiptNumber}
                            </span>
                            <span className="text-navy-400 text-[10px]">
                              via {fee.paymentMethod || 'Direct'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-navy-400 italic">No receipt</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isPaid && (
                            <button
                              onClick={() => handleOpenPaymentModal(fee)}
                              className="btn-primary btn-sm text-xs py-1"
                            >
                              <DollarSign className="w-3.5 h-3.5" />
                              <span>Pay</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenReceiptModal(fee)}
                            className="btn-ghost btn-sm text-xs text-navy-600"
                            title="View / Print Receipt"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setCurrentPage(p)}
          />
        </div>
      )}

      {/* ==================== CREATE FEE INVOICE MODAL ==================== */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">Generate Fee Demand</h3>
                  <p className="text-xs text-navy-500">Create a semester fee invoice for a student</p>
                </div>
              </div>
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4 mt-4">
              <div>
                <label className="label">Select Student *</label>
                <select
                  value={invoiceForm.studentId}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, studentId: e.target.value })}
                  className="input"
                  required
                >
                  <option value="">-- Choose student --</option>
                  {studentsList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.enrollmentNo || 'No Enroll No'} • {s.department || 'Student'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Semester *</label>
                  <select
                    value={invoiceForm.semester}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, semester: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                    <option value="Semester 3">Semester 3</option>
                    <option value="Semester 4">Semester 4</option>
                  </select>
                </div>
                <div>
                  <label className="label">Academic Year *</label>
                  <input
                    type="text"
                    value={invoiceForm.academicYear}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, academicYear: e.target.value })}
                    placeholder="2024-2025"
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Fee Amount (₹) *</label>
                  <input
                    type="number"
                    min="500"
                    step="500"
                    value={invoiceForm.amount}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Due Date *</label>
                  <input
                    type="date"
                    value={invoiceForm.dueDate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn-primary"
                >
                  {actionLoading ? 'Generating...' : 'Generate Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== RECORD PAYMENT MODAL ==================== */}
      {isPaymentModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Record Fee Payment</h3>
                <p className="text-xs text-navy-500">Student: {selectedFee.student?.name}</p>
              </div>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Balance Card */}
            <div className="p-3.5 my-4 bg-navy-50 rounded-xl border border-navy-200 text-xs space-y-1">
              <div className="flex justify-between text-navy-500">
                <span>Total Invoice:</span>
                <span className="font-semibold text-navy-900">₹{selectedFee.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-navy-500">
                <span>Already Paid:</span>
                <span className="font-semibold text-emerald-600">₹{selectedFee.paidAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-navy-900 font-bold pt-1 border-t border-navy-200">
                <span>Remaining Balance:</span>
                <span className="text-amber-700 font-bold">₹{selectedFee.balance.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="label mb-0">Amount to Pay (₹) *</label>
                  <button
                    type="button"
                    onClick={() => setPaymentForm({ ...paymentForm, amountPaid: selectedFee.balance })}
                    className="text-[11px] text-primary-600 font-semibold hover:underline"
                  >
                    Pay Full Balance
                  </button>
                </div>
                <input
                  type="number"
                  min="1"
                  max={selectedFee.balance}
                  value={paymentForm.amountPaid}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amountPaid: e.target.value })}
                  className="input font-bold text-lg"
                  required
                />
              </div>

              <div>
                <label className="label">Payment Method *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['UPI', 'Cash', 'Card', 'NetBanking'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: method })}
                      className={`p-2 rounded-lg border text-xs font-semibold transition-all ${
                        paymentForm.paymentMethod === method
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'border-navy-200 text-navy-700 hover:bg-navy-50'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Transaction / Reference ID</label>
                <input
                  type="text"
                  value={paymentForm.transactionId}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                  placeholder="e.g. UPI-982341209 / Bank Ref"
                  className="input text-xs"
                />
              </div>

              {/* Preview Remaining */}
              {paymentForm.amountPaid > 0 && (
                <div className="text-xs text-navy-500 bg-emerald-50 text-emerald-800 p-2.5 rounded-lg border border-emerald-200">
                  Remaining balance after this payment:{' '}
                  <strong>
                    ₹{Math.max(0, selectedFee.balance - Number(paymentForm.amountPaid)).toLocaleString('en-IN')}
                  </strong>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn-primary"
                >
                  {actionLoading ? 'Recording...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PRINTABLE RECEIPT MODAL ==================== */}
      {isReceiptModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-sm print:p-0 print:bg-white">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto print:shadow-none print:max-w-none print:p-0">
            {/* Header controls (hidden during print) */}
            <div className="flex items-center justify-between pb-4 border-b border-navy-100 print:hidden">
              <span className="text-xs font-bold text-navy-400 uppercase tracking-widest">Official Receipt</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintReceipt}
                  className="btn-outline btn-sm text-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="p-1.5 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Receipt Paper */}
            <div ref={receiptPrintRef} className="pt-4 print:pt-0">
              {/* Receipt Header */}
              <div className="flex items-start justify-between pb-6 border-b border-navy-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center shadow-md">
                    <Building2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-navy-900 tracking-tight">HostelHub</h2>
                    <p className="text-xs text-navy-500">College Hostel Management</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-navy-400 uppercase tracking-wider block">Receipt Number</span>
                  <span className="font-mono text-sm font-bold text-primary-700">
                    {selectedFee.receiptNumber || 'INVOICE-PENDING'}
                  </span>
                  <span className="text-[11px] text-navy-500 block mt-0.5">
                    Date:{' '}
                    {selectedFee.paidDate
                      ? new Date(selectedFee.paidDate).toLocaleDateString('en-IN')
                      : new Date().toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Bill To & Details */}
              <div className="grid grid-cols-2 gap-4 py-5 text-xs border-b border-navy-100">
                <div>
                  <p className="text-navy-400 font-medium mb-1">Student Details:</p>
                  <p className="font-bold text-navy-900 text-sm">{selectedFee.student?.name}</p>
                  <p className="text-navy-600">Enrollment: {selectedFee.student?.enrollmentNo || 'N/A'}</p>
                  <p className="text-navy-600">Department: {selectedFee.student?.department || 'N/A'}</p>
                  <p className="text-navy-600">Phone: {selectedFee.student?.phone || 'N/A'}</p>
                </div>

                <div className="text-right">
                  <p className="text-navy-400 font-medium mb-1">Accommodation Details:</p>
                  <p className="font-bold text-navy-900">
                    {selectedFee.allocation?.room?.roomNumber
                      ? `Room ${selectedFee.allocation.room.roomNumber} (Block ${selectedFee.allocation.room.block})`
                      : 'Hostel Resident'}
                  </p>
                  <p className="text-navy-600">Term: {selectedFee.semester}</p>
                  <p className="text-navy-600">Year: {selectedFee.academicYear}</p>
                  <p className="text-navy-600">Method: {selectedFee.paymentMethod || 'Online'}</p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="py-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-navy-200 text-navy-500 uppercase tracking-wider">
                      <th className="text-left py-2">Description</th>
                      <th className="text-right py-2">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-100">
                    <tr>
                      <td className="py-3">
                        <p className="font-semibold text-navy-800">
                          Hostel Accommodation & Maintenance Fee
                        </p>
                        <p className="text-[11px] text-navy-400">
                          {selectedFee.semester} • Academic Year {selectedFee.academicYear}
                        </p>
                      </td>
                      <td className="text-right font-bold text-navy-900 py-3">
                        ₹{selectedFee.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="border-t border-navy-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-navy-600">
                  <span>Subtotal:</span>
                  <span>₹{selectedFee.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Total Amount Paid:</span>
                  <span>₹{selectedFee.paidAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-bold text-navy-900 text-sm pt-2 border-t border-navy-200">
                  <span>Outstanding Balance:</span>
                  <span className={selectedFee.balance > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                    ₹{selectedFee.balance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Transaction ID & Footer */}
              {selectedFee.transactionId && (
                <div className="mt-4 p-2.5 bg-navy-50 rounded-lg text-xs text-navy-600">
                  <span>Transaction Reference ID: </span>
                  <strong className="font-mono">{selectedFee.transactionId}</strong>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-dashed border-navy-200 text-center text-[11px] text-navy-400">
                <p>This is a computer-generated receipt for HostelHub College Management System.</p>
                <p className="mt-0.5">For inquiries or queries, contact hostel office at admin@hostelhub.com</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fees;
