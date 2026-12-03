import { AlertTriangle, X } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger', loading = false }) => {
  if (!isOpen) return null;

  const variantClasses = {
    danger: {
      icon: 'bg-red-100 text-red-600',
      button: 'btn-danger',
    },
    warning: {
      icon: 'bg-amber-100 text-amber-600',
      button: 'bg-amber-600 text-white hover:bg-amber-700 focus:ring-amber-500',
    },
  };

  const styles = variantClasses[variant] || variantClasses.danger;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-navy-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-navy-400 hover:text-navy-600 hover:bg-navy-100 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${styles.icon}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-semibold text-navy-900 mb-2">{title}</h3>
          <p className="text-sm text-navy-500 mb-6">{message}</p>

          <div className="flex items-center gap-3 w-full">
            <button
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className={`btn flex-1 ${styles.button}`}
              disabled={loading}
            >
              {loading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
