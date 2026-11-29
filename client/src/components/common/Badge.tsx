import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TriageUrgency } from '@careconnect/shared';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'teal' | 'blue' | 'green' | 'amber' | 'rose' | 'slate' | 'neutral';
  size?: 'sm' | 'md';
  urgency?: TriageUrgency;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'teal',
  size = 'md',
  urgency,
  className
}) => {
  let resolvedVariant = variant;

  if (urgency) {
    switch (urgency) {
      case 'emergency':
        resolvedVariant = 'rose';
        break;
      case 'urgent':
        resolvedVariant = 'amber';
        break;
      case 'routine':
        resolvedVariant = 'blue';
        break;
      case 'self_care':
        resolvedVariant = 'green';
        break;
    }
  }

  const variants = {
    teal: 'bg-brand-50 text-brand-700 border-brand-200/60',
    blue: 'bg-medical-50 text-medical-700 border-medical-200/60',
    green: 'bg-mint-50 text-mint-700 border-mint-200/60',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/80 font-semibold animate-pulse',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    neutral: 'bg-white text-slate-600 border-slate-200',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5 rounded-md border',
    md: 'text-xs px-2.5 py-1 rounded-lg border font-medium',
  };

  return (
    <span className={twMerge(clsx('inline-flex items-center gap-1 leading-none', variants[resolvedVariant], sizes[size], className))}>
      {children}
    </span>
  );
};
