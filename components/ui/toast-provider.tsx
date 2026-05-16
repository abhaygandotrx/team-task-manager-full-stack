"use client";

import * as React from 'react';
import { Toast } from './toast';

interface ToastItem {
  id: string;
  title: string;
  description: string;
  variant: 'success' | 'error' | 'info';
}

interface ToastContextValue {
  notify: (message: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const notify = React.useCallback((message: Omit<ToastItem, 'id'>) => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, ...message }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex w-full max-w-xs flex-col gap-3">
        {toasts.map((toast) => (
          <Toast key={toast.id} title={toast.title} description={toast.description} variant={toast.variant} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}
