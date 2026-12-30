import React from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MedExLogo } from '../brand/MedExLogo';
import { NAV_GROUP_LABELS, NAV_ITEMS } from '../../data/navigation';
import type { NavGroup, PageId } from '../../types/navigation';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const GROUP_ORDER: NavGroup[] = ['overview', 'records', 'explore', 'account'];

const NAV_ICON_COLORS: Record<PageId, string> = {
  dashboard: 'text-brand-700',
  ask: 'text-accent-blue',
  reports: 'text-accent-blue',
  prescriptions: 'text-accent-lavender',
  history: 'text-accent-peach',
  terminology: 'text-accent-mint',
  nutrition: 'text-accent-yellow',
  body: 'text-brand-500',
  settings: 'text-ink-secondary',
};

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) => {
  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const renderContent = (isMobile = false) => {
    const isMini = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-surface-sidebar">
        {/* Brand header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-surface-border ${
            isMini ? 'justify-center px-3' : 'justify-between px-5'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="rounded-lg text-left"
            aria-label="MedEx Home"
          >
            <MedExLogo compact={isMini} />
          </button>

          {!isMobile && !isMini && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation groups */}
        <nav
          aria-label="Main navigation"
          className={`flex-1 overflow-y-auto py-5 space-y-5 ${
            isMini ? 'px-2.5' : 'px-3'
          }`}
        >
          {isMini && (
            <div className="flex justify-center pb-1">
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          {GROUP_ORDER.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group}>
                {!isMini && (
                  <p className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-ink-muted">
                    {NAV_GROUP_LABELS[group]}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          title={isMini ? item.label : undefined}
                          className={`group relative flex w-full items-center rounded-xl text-left text-[13.5px] font-medium transition-all duration-150 ${
                            isMini
                              ? 'justify-center px-0 py-2.5'
                              : 'gap-3 px-3 py-2.5'
                          } ${
                            isActive
                              ? 'bg-pastel-mint text-brand-700 shadow-[inset_0_0_0_1px_rgba(15,85,84,0.14)]'
                              : 'text-ink-primary/85 hover:bg-white/75 hover:text-ink-primary'
                          }`}
                        >
                          {isActive && !isMini && (
                            <span
                              className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-700"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                              isActive
                                ? 'text-brand-700'
                                : `${NAV_ICON_COLORS[item.id]} opacity-85 group-hover:opacity-100`
                            }`}
                            strokeWidth={isActive ? 2.1 : 1.85}
                          />
                          {!isMini && (
                            <>
                              <span className="truncate">
                                {item.shortLabel ?? item.label}
                              </span>
                              {item.badge && (
                                <span
                                  className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                                    isActive
                                      ? 'bg-brand-700 text-white'
                                      : 'bg-brand-50 text-brand-700 border border-brand-200/70'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer clinical disclaimer card */}
        <div className={`shrink-0 border-t border-surface-border ${isMini ? 'p-2.5' : 'p-4'}`}>
          {isMini ? (
            <div
              title="Educational platform only — not a substitute for professional medical advice."
              className="flex h-10 w-full items-center justify-center rounded-xl border border-surface-border bg-white/75 text-brand-700"
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.9} />
            </div>
          ) : (
            <div className="rounded-xl border border-surface-border bg-white/75 px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                  strokeWidth={1.9}
                />
                <div>
                  <p className="text-[12px] font-semibold text-slate-800">
                    Educational Platform
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    For understanding only—not medical advice. Session storage resets on restart.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent / collapsible sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-surface-border lg:transition-[width] lg:duration-200 ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-[272px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="relative flex w-[280px] max-w-[85vw] flex-col border-r border-surface-border bg-surface-sidebar shadow-xl"
            aria-label="Mobile navigation drawer"
          >
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
