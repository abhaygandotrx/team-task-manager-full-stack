import * as React from 'react';
import { cn } from '@/lib/utils';

interface ToastProps {
  title: string;
  description: string;
  variant?: 'success' | 'error' | 'info';
}

export function Toast({ title, description, variant = 'info' }: ToastProps) {
  const variants = {
    success: 'bg-emerald-500 text-white',
    error: 'bg-rose-500 text-white',
    info: 'bg-slate-900 text-white'
  };

  return (
    <div className={cn('rounded-3xl px-4 py-3 shadow-card', variants[variant])}>
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-slate-100">{description}</p>
    </div>
  );
}
