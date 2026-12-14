import React, { useEffect } from 'react';
import { useLaundry } from '../context/LaundryContext';
import { AlertCircle, CheckCircle2, Info, X, Bell } from 'lucide-react';

export default function NotificationToast() {
  const { toastNotification, closeToast } = useLaundry();

  useEffect(() => {
    if (!toastNotification) return;
    const timer = setTimeout(() => {
      closeToast();
    }, 6000);
    return () => clearTimeout(timer);
  }, [toastNotification, closeToast]);

  if (!toastNotification) return null;

  const isError = toastNotification.type === 'error';
  const isSuccess = toastNotification.type === 'success';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-in shadow-2xl transition-all duration-300">
      <div
        className={`rounded-xl border p-4 flex items-start gap-3.5 backdrop-blur-md ${
          isError
            ? 'bg-rose-50/95 border-rose-300 text-rose-950 shadow-rose-200/50'
            : isSuccess
            ? 'bg-emerald-50/95 border-emerald-300 text-emerald-950 shadow-emerald-200/50'
            : 'bg-blue-50/95 border-blue-300 text-blue-950 shadow-blue-200/50'
        }`}
      >
        <div className="shrink-0 mt-0.5">
          {isError ? (
            <AlertCircle className="w-5 h-5 text-rose-600" />
          ) : isSuccess ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Bell className="w-5 h-5 text-blue-600 animate-pulse" />
          )}
        </div>

        <div className="flex-1 text-sm">
          <p className="font-bold tracking-tight text-slate-900 mb-0.5">
            {toastNotification.title || (isError ? 'Action Failed' : 'Notification')}
          </p>
          <p className="text-slate-700 leading-snug">{toastNotification.message}</p>
        </div>

        <button
          onClick={closeToast}
          className="text-slate-400 hover:text-slate-700 transition p-1 -mr-1 -mt-1 rounded-lg"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
