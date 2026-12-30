import React, { useEffect, useState } from 'react';
import { Menu, MessageSquareText } from 'lucide-react';
import { MedExLogo } from '../brand/MedExLogo';
import { Button } from '../ui/Button';
import { getNavItem } from '../../data/navigation';
import { medexApi } from '../../services/medexApi';
import type { PageId } from '../../types/navigation';

interface TopBarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  onNavigate,
  onOpenMobileMenu,
}) => {
  const current = getNavItem(activePage);
  const [aiReady, setAiReady] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    medexApi
      .getAiStatus()
      .then((res) => {
        if (active) setAiReady(Boolean(res.ai?.configured));
      })
      .catch(() => {
        if (active) setAiReady(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-surface-border bg-[#F7FAF9]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="lg:hidden">
          <MedExLogo />
        </div>

        <div className="hidden lg:flex lg:items-center lg:gap-2 min-w-0">
          <span className="text-[13px] font-medium text-slate-400">MedEx</span>
          <span className="text-slate-300">/</span>
          <span className="truncate text-[13.5px] font-semibold text-slate-900">
            {current.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {aiReady !== null && (
          <div
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${
              aiReady
                ? 'border-brand-200 bg-pastel-mint text-brand-700'
                : 'border-amber-200 bg-pastel-yellow text-accent-yellow'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                aiReady ? 'bg-brand-600' : 'bg-amber-500'
              }`}
            />
            {aiReady ? 'Gemini AI Active' : 'AI Unavailable'}
          </div>
        )}

        {activePage !== 'ask' && (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<MessageSquareText className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('ask')}
          >
            Ask MedEx
          </Button>
        )}
      </div>
    </header>
  );
};
