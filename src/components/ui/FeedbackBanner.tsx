import React from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';

interface FeedbackBannerProps {
  tone: 'error' | 'success' | 'info';
  message: string;
  onDismiss?: () => void;
  action?: React.ReactNode;
}

const styles = {
  error: 'border-red-200 bg-red-50/90 text-red-900',
  success: 'border-brand-200 bg-brand-50/90 text-brand-900',
  info: 'border-sky-200 bg-sky-50/90 text-sky-900',
};

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  tone,
  message,
  onDismiss,
  action,
}) => {
  const Icon = tone === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] ${styles[tone]}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">{message}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {action}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="rounded-md p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export const LoadingPanel: React.FC<{ label?: string }> = ({
  label = 'Loading...',
}) => (
  <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-surface-border bg-white/70 py-14 text-sm text-slate-500">
    <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
    <span>{label}</span>
  </div>
);
