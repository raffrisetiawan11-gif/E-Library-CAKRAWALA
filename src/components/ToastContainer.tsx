import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/library';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 sm:w-88"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--success)' }}
            />
          ) : toast.type === 'error' ? (
            <AlertCircle
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--danger)' }}
            />
          ) : (
            <Info
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent)' }}
            />
          );

        return (
          <div
            key={toast.id}
            className="animate-enter pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {icon}
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:opacity-70"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
