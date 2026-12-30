import React from 'react';

interface MedExLogoProps {
  compact?: boolean;
  className?: string;
}

export const MedExLogo: React.FC<MedExLogoProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 4.5V19.5M4.5 12H19.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            cx="12"
            cy="12"
            r="8.25"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[17px] font-semibold tracking-tight text-slate-900">
            Med<span className="text-brand-700">Ex</span>
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-slate-500">
            Medical Understanding
          </span>
        </div>
      )}
    </div>
  );
};
