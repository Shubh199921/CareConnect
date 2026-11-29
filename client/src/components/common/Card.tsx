import React, { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'flat' | 'interactive' | 'bordered';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className,
  ...props
}) => {
  const base = 'bg-white rounded-2xl transition-all duration-200';

  const variants = {
    default: 'border border-slate-200/80 shadow-soft',
    flat: 'bg-slate-50 border border-slate-200/60',
    interactive: 'border border-slate-200/80 shadow-soft hover:shadow-elevated hover:border-brand-200 cursor-pointer',
    bordered: 'border-2 border-slate-200',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={twMerge(clsx(base, variants[variant], paddings[padding], className))}
      {...props}
    >
      {children}
    </div>
  );
};
