'use client';

import { cn } from '@/lib/utils';
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(
    (message: string, type: Toast['type'] = 'info') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      // Auto-remove after 3 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

function ToastContainer({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: string) => void;
}) {
  const latest = toasts[toasts.length - 1];
  const politeMessage = latest && latest.type !== 'error' ? latest.message : '';
  const assertiveMessage = latest && latest.type === 'error' ? latest.message : '';

  return (
    <>
      {/*
        The live regions are always mounted and only their text changes.
        Injecting a node that already carries aria-live is unreliable: most
        screen readers only announce mutations inside a region that was
        present beforehand.
      */}
      <div className="sr-only" role="status" aria-live="polite">
        {politeMessage}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive">
        {assertiveMessage}
      </div>

      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
        aria-hidden="true"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'flex items-center gap-2 rounded-md px-4 py-3 text-sm font-medium shadow-lg',
              {
                'bg-success text-success-foreground': toast.type === 'success',
                'bg-destructive text-destructive-foreground':
                  toast.type === 'error',
                'bg-primary text-primary-foreground': toast.type === 'info',
              }
            )}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              tabIndex={-1}
              className="ml-2 cursor-pointer opacity-70 hover:opacity-100"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
