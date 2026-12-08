import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastEventDetail } from '../lib/emailUtils';

export const ToastNotificationContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastEventDetail[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent<ToastEventDetail>;
      if (customEvent.detail) {
        setToasts((prev) => [...prev.slice(-3), customEvent.detail]); // keep max 4
      }
    };

    window.addEventListener('infinity-toast', handleToast);
    return () => window.removeEventListener('infinity-toast', handleToast);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.slice(1));
    }, 4000);
    return () => clearTimeout(timer);
  }, [toasts]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-2 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 text-xs font-semibold animate-in slide-in-from-top-4 fade-in duration-200 ${
            toast.type === 'success'
              ? 'bg-[#0e152c]/95 border-emerald-500/50 text-emerald-200 shadow-emerald-950/50'
              : toast.type === 'error'
              ? 'bg-[#250818]/95 border-rose-500/50 text-rose-200 shadow-rose-950/50'
              : 'bg-[#0b1227]/95 border-purple-500/50 text-purple-200 shadow-purple-950/50'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.type === 'success' ? (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={18} />
              </div>
            ) : toast.type === 'error' ? (
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <AlertCircle size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                <Mail size={18} />
              </div>
            )}
            <p className="leading-snug break-words text-white text-xs">{toast.message}</p>
          </div>

          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition shrink-0"
            title="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
