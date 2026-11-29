import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, PhoneCall } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BRAND_CONFIG } from '../../constants/branding';

export interface AlertProps {
  type?: 'info' | 'warning' | 'error' | 'success' | 'emergency';
  title?: string;
  message: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  message,
  actionText,
  onAction,
  className
}) => {
  const configs = {
    info: {
      bg: 'bg-medical-50/80 border-medical-200 text-medical-900',
      icon: <Info className="w-5 h-5 text-medical-600 shrink-0" />,
      titleColor: 'text-medical-800'
    },
    warning: {
      bg: 'bg-amber-50/90 border-amber-300 text-amber-900',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
      titleColor: 'text-amber-800'
    },
    error: {
      bg: 'bg-rose-50 border-rose-300 text-rose-900',
      icon: <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />,
      titleColor: 'text-rose-800'
    },
    success: {
      bg: 'bg-mint-50 border-mint-300 text-mint-900',
      icon: <CheckCircle2 className="w-5 h-5 text-mint-600 shrink-0" />,
      titleColor: 'text-mint-800'
    },
    emergency: {
      bg: 'bg-rose-600 text-white border-rose-700 shadow-md',
      icon: <AlertCircle className="w-6 h-6 text-white shrink-0 animate-bounce" />,
      titleColor: 'text-white font-bold'
    }
  };

  const current = configs[type];

  return (
    <div className={twMerge(clsx('rounded-xl border p-4 transition-all duration-200', current.bg, className))}>
      <div className="flex items-start gap-3">
        {current.icon}
        <div className="flex-1 text-sm">
          {title && <h4 className={clsx('font-semibold text-base mb-1', current.titleColor)}>{title}</h4>}
          <div className="leading-relaxed">{message}</div>
          
          {type === 'emergency' && (
            <div className="mt-4 pt-3 border-t border-rose-500/50 flex flex-wrap gap-3 items-center">
              <a
                href={`tel:${BRAND_CONFIG.emergency.national}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-rose-700 rounded-lg font-bold text-sm shadow hover:bg-rose-50 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                Call National Emergency ({BRAND_CONFIG.emergency.national})
              </a>
              <a
                href={`tel:${BRAND_CONFIG.emergency.ambulance}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-700 text-white border border-rose-400 rounded-lg font-semibold text-sm hover:bg-rose-800 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                Call Ambulance ({BRAND_CONFIG.emergency.ambulance})
              </a>
            </div>
          )}

          {actionText && onAction && type !== 'emergency' && (
            <button
              onClick={onAction}
              className="mt-2 text-xs font-semibold underline underline-offset-2 hover:opacity-80 block"
            >
              {actionText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
