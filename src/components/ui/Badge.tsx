import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'info' | 'amber';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-secondary text-ink-secondary border-surface-border',
  brand: 'bg-surface-mint text-brand-700 border-brand-200/80',
  info: 'bg-surface-bluegrey text-ink-primary border-[#D2DCE6]',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
