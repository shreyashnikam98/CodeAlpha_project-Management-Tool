import React from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

const toastStyles = {
  success: 'bg-emerald-900/90 text-emerald-100 border-emerald-700',
  error: 'bg-rose-900/90 text-rose-100 border-rose-700',
  warning: 'bg-amber-900/90 text-amber-100 border-amber-700',
  info: 'bg-indigo-900/90 text-indigo-100 border-indigo-700',
};

const toastIcons = {
  success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
  error: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
  info: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-300 animate-scale-up ${
            toastStyles[toast.type] || toastStyles.info
          }`}
        >
          {toastIcons[toast.type] || toastIcons.info}
          <div className="text-sm font-medium flex-1 pt-0.5">{toast.message}</div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-white/70 hover:text-white transition-colors p-0.5 rounded-md hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
