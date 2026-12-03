import { useState, useEffect } from 'react';
import { feeAPI } from '../../api/services';
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  X,
  Building2,
  Calendar,
  Wallet,
  ShieldCheck,
  QrCode,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const StudentFees = () => {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFee, setSelectedFee] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  useEffect(() => {
    const fetchMyFees = async () => {
      try {
        setLoading(true);
        const { data } = await feeAPI.getMyFees();
        setFees(data.data || []);
        setSummary(data.summary || null);
      } catch (error) {
        toast.error('Failed to load your fee records');
      } finally {
        setLoading(false);
      }
    };

    fetchMyFees();
  }, []);

  const handleOpenReceipt = (fee) => {
    setSelectedFee(fee);
    setIsReceiptModalOpen(true);
  };

  const getStatusBadge = (fee) => {
    const isOverdue =
      (fee.paymentStatus === 'Pending' || fee.paymentStatus === 'Partial') &&
      new Date(fee.dueDate) < new Date();

    if (fee.paymentStatus === 'Paid') {
      return <span className="badge badge-success">Paid in Full</span>;
    }
    if (isOverdue) {
      return <span className="badge badge-danger">Overdue</span>;
    }
    if (fee.paymentStatus === 'Partial') {
      return <span className="badge badge-warning">Partial Payment</span>;
    }
    return <span className="badge badge-info">Payment Pending</span>;
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Fee History & Receipts</h1>
        <p className="text-sm text-navy-500 mt-1">
          Review your hostel fee assessments, payment status, and download official receipts
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-5">
            <div className="flex items-center justify-between text-navy-500 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Total Assessed</span>
              <Wallet className="w-4 h-4 text-primary-600" />
            </div>
            <p className="text-2xl font-bold text-navy-900">
              ₹{summary.totalAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-1">Across all semesters</p>
          </div>

          <div className="card p-5 border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between text-emerald-600 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Total Paid</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-navy-900">
              ₹{summary.totalPaid.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-1">Cleared and confirmed</p>
          </div>

          <div className="card p-5 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between text-amber-600 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Remaining Balance</span>
              <AlertCircle className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-navy-900">
              ₹{summary.totalPending.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-navy-400 mt-1">Outstanding dues</p>
          </div>
        </div>
      )}

      {/* Fee Invoices List */}
      {fees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Receipt}
            title="No Fee Demands Yet"
            description="You do not currently have any fee invoices issued. Once assigned to a room, your semester invoices will appear here."
          />
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-navy-900">Semester Invoices</h2>
          <div className="grid grid-cols-1 gap-4">
            {fees.map((fee) => {
              const isPaid = fee.paymentStatus === 'Paid';
              const percentPaid = Math.min(100, Math.round((fee.paidAmount / fee.amount) * 100));

              return (
                <div
                  key={fee._id}
                  className="card p-5 sm:p-6 transition-all hover:border-primary-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-navy-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-navy-900">{fee.semester}</h3>
                        {getStatusBadge(fee)}
                      </div>
                      <p className="text-xs text-navy-500 mt-0.5">
                        Academic Year {fee.academicYear} • Due Date:{' '}
                        <strong>{new Date(fee.dueDate).toLocaleDateString('en-IN')}</strong>
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-xs text-navy-400 block">Total Due</span>
                      <span className="text-2xl font-extrabold text-navy-900">
                        ₹{fee.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Payment Progress */}
                  <div className="py-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-navy-600">
                        Paid: <strong>₹{fee.paidAmount.toLocaleString('en-IN')}</strong>
                      </span>
                      <span className={fee.balance > 0 ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                        Balance: ₹{fee.balance.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="w-full bg-navy-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${percentPaid}%` }}
                      />
                    </div>
                  </div>

                  {/* Footer & Receipt button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-navy-100 text-xs">
                    <div className="text-navy-500">
                      {fee.receiptNumber ? (
                        <span>
                          Receipt Number: <strong className="font-mono text-navy-800">{fee.receiptNumber}</strong>{' '}
                          (via {fee.paymentMethod || 'Online'})
                        </span>
                      ) : (
                        <span>Please clear dues with the hostel office or via UPI.</span>
                      )}
                    </div>

                    {fee.paidAmount > 0 && (
                      <button
                        onClick={() => handleOpenReceipt(fee)}
                        className="btn-outline btn-sm text-xs self-start sm:self-auto"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View / Print Receipt</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Payment Instructions Card */}
      <div className="card p-6 bg-gradient-to-br from-primary-50 to-white border-primary-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-base font-bold text-navy-900">How to Pay Hostel Fees</h3>
            <p className="text-xs text-navy-600 leading-relaxed">
              Fees can be paid directly at the Hostel Administration Accounts Desk, or via NEFT / UPI transfer.
              After payment, submit the transaction reference ID to the accounts office to receive your official receipt.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 bg-white rounded-lg border border-primary-100">
                <span className="text-navy-400 block text-[11px]">Bank Account Transfer:</span>
                <p className="font-semibold text-navy-900">College Hostel Board</p>
                <p className="text-navy-600">A/C: 9812039482109</p>
                <p className="text-navy-600">IFSC: SBIN0001234 (SBI Main Branch)</p>
              </div>

              <div className="p-3 bg-white rounded-lg border border-primary-100">
                <span className="text-navy-400 block text-[11px]">Direct UPI ID:</span>
                <p className="font-semibold text-navy-900 font-mono">hostelhub@collegebank</p>
                <p className="text-navy-500 text-[11px] mt-1">
                  Mention your Enrollment No. in the transfer note.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== PRINTABLE RECEIPT MODAL ==================== */}
      {isReceiptModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-sm print:p-0 print:bg-white">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto print:shadow-none print:max-w-none print:p-0">
            {/* Header controls (hidden during print) */}
            <div className="flex items-center justify-between pb-4 border-b border-navy-100 print:hidden">
              <span className="text-xs font-bold text-navy-400 uppercase tracking-widest">Fee Receipt</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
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

            {/* Printable Paper */}
            <div className="pt-4 print:pt-0">
              <div className="flex items-start justify-between pb-6 border-b border-navy-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center shadow-md">
                    <Building2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-navy-900">HostelHub</h2>
                    <p className="text-xs text-navy-500">Official Student Fee Receipt</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-navy-400 uppercase tracking-wider block">Receipt Number</span>
                  <span className="font-mono text-sm font-bold text-primary-700">
                    {selectedFee.receiptNumber}
                  </span>
                  <span className="text-[11px] text-navy-500 block mt-0.5">
                    Date:{' '}
                    {selectedFee.paidDate
                      ? new Date(selectedFee.paidDate).toLocaleDateString('en-IN')
                      : new Date().toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 py-5 text-xs border-b border-navy-100">
                <div>
                  <p className="text-navy-400 font-medium mb-1">Student:</p>
                  <p className="font-bold text-navy-900 text-sm">Rahul Sharma</p>
                  <p className="text-navy-600">Enrollment: EN2024001</p>
                  <p className="text-navy-600">Department: Computer Science</p>
                </div>

                <div className="text-right">
                  <p className="text-navy-400 font-medium mb-1">Fee Period:</p>
                  <p className="font-bold text-navy-900">{selectedFee.semester}</p>
                  <p className="text-navy-600">Year: {selectedFee.academicYear}</p>
                  <p className="text-navy-600">Method: {selectedFee.paymentMethod || 'UPI'}</p>
                </div>
              </div>

              {/* Line items */}
              <div className="py-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-navy-200 text-navy-500 uppercase tracking-wider">
                      <th className="text-left py-2">Item</th>
                      <th className="text-right py-2">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-3 font-semibold text-navy-800">
                        Hostel Accommodation & Maintenance Fee ({selectedFee.semester})
                      </td>
                      <td className="text-right font-bold text-navy-900 py-3">
                        ₹{selectedFee.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="border-t border-navy-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-navy-600">
                  <span>Subtotal:</span>
                  <span>₹{selectedFee.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Paid Amount:</span>
                  <span>₹{selectedFee.paidAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-bold text-navy-900 text-sm pt-2 border-t border-navy-200">
                  <span>Outstanding Balance:</span>
                  <span>₹{selectedFee.balance.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {selectedFee.transactionId && (
                <div className="mt-4 p-2.5 bg-navy-50 rounded-lg text-xs text-navy-600">
                  <span>Transaction ID: </span>
                  <strong className="font-mono">{selectedFee.transactionId}</strong>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-dashed border-navy-200 text-center text-[11px] text-navy-400">
                <p>This is a computer-generated receipt for HostelHub College Management System.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentFees;
