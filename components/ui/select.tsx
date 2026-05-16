import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';

const Select = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-100',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
Select.displayName = 'Select';

interface DropdownItemProps {
  onSelect: () => void;
  children: React.ReactNode;
}

export function DropdownItem({ onSelect, children }: DropdownItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
    >
      {children}
    </button>
  );
}

export { Select, SelectPrimitive };
