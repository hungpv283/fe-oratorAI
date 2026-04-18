import React from 'react';
import { clsx } from 'clsx';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const sizeMap = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className, label }) => (
  <div className={clsx('flex flex-col items-center gap-3', className)} role="status" aria-label={label || 'Loading'}>
    <svg
      className={clsx('animate-spin text-brand', sizeMap[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
    {label && <p className="text-sm text-muted font-medium">{label}</p>}
  </div>
);

export const FullPageSpinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
    <Spinner size="lg" label={label} />
  </div>
);

export default Spinner;
