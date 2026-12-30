import React, { useEffect, useState } from 'react';
import {
  Activity,
  Apple,
  ArrowRight,
  BookOpen,
  ClipboardList,
  Clock,
  FileText,
  Loader2,
  MessageSquareText,
  Pill,
  Settings,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FeedbackBanner } from '../components/ui/FeedbackBanner';
import { ASK_PROMPT_STARTERS } from '../data/sections';
import { medexApi } from '../services/medexApi';
import type { HealthData } from '../types/api';
import type { PageId } from '../types/navigation';

interface DashboardPageProps {
  onNavigate: (page: PageId, draftQuery?: string) => void;
}

interface ActivityItem {
  id: string;
  title: string;
  type: 'Report' | 'Prescription' | 'History';
  timestamp: string;
  page: PageId;
}

const CAPABILITIES = [
  {
    icon: FileText,
    title: 'Report Clarity',
    description:
      'Summarize lab panels, highlight explicit High/Low flags, and decode test names.',
    tile: 'bg-pastel-blue text-accent-blue border-[#C9DCEF]',
  },
  {
    icon: Pill,
    title: 'Prescription Context',
    description:
      'Review written medicine names, dosing notes, and clinical abbreviations clearly.',
    tile: 'bg-pastel-lavender text-accent-lavender border-[#DDD2F0]',
  },
  {
    icon: BookOpen,
    title: 'Plain Terminology',
    description:
      'Explore clinical vocabulary in everyday language with instant AI explanations.',
    tile: 'bg-pastel-mint text-accent-mint border-[#C4E1DB]',
  },
  {
    icon: Apple,
    title: 'Nutrition & Anatomy',
    description:
      'Connect vitamins, minerals, food sources, and 9 interactive anatomy atlas systems.',
    tile: 'bg-pastel-yellow text-accent-yellow border-[#E9DFBE]',
  },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [userName, setUserName] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [reportCount, setReportCount] = useState<number>(0);
  const [rxCount, setRxCount] = useState<number>(0);
  const [historyCount, setHistoryCount] = useState<number>(0);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const [
          healthRes,
          profileRes,
          reportsRes,
          rxRes,
          historyRes,
          reportDocsRes,
          rxDocsRes,
        ] = await Promise.all([
          medexApi.getHealth(),
          medexApi.getProfile(),
          medexApi.listReports(),
          medexApi.listPrescriptions(),
          medexApi.listHistory(),
          medexApi.listDocuments('report'),
          medexApi.listDocuments('prescription'),
        ]);

        if (!active) return;
        setHealth(healthRes);
        setUserName(profileRes.user.fullName);

        // User-scoped totals combining both structured entries and uploaded PDF/image files
        setReportCount(reportsRes.reports.length + reportDocsRes.documents.length);
        setRxCount(rxRes.prescriptions.length + rxDocsRes.documents.length);
        setHistoryCount(historyRes.entries.length);

        const combined: ActivityItem[] = [
          ...reportsRes.reports.map((r) => ({
            id: r._id,
            title: r.title,
            type: 'Report' as const,
            timestamp: r.updatedAt || r.createdAt,
            page: 'reports' as PageId,
          })),
          ...reportDocsRes.documents.map((d) => ({
            id: d._id,
            title: d.displayName,
            type: 'Report' as const,
            timestamp: d.updatedAt || d.uploadedAt,
            page: 'reports' as PageId,
          })),
          ...rxRes.prescriptions.map((p) => ({
            id: p._id,
            title: p.title,
            type: 'Prescription' as const,
            timestamp: p.updatedAt || p.createdAt,
            page: 'prescriptions' as PageId,
          })),
          ...rxDocsRes.documents.map((d) => ({
            id: d._id,
            title: d.displayName,
            type: 'Prescription' as const,
            timestamp: d.updatedAt || d.uploadedAt,
            page: 'prescriptions' as PageId,
          })),
          ...historyRes.entries.map((h) => ({
            id: h._id,
            title: h.title,
            type: 'History' as const,
            timestamp: h.updatedAt || h.createdAt,
            page: 'history' as PageId,
          })),
        ]
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
          .slice(0, 6);

        setRecentActivity(combined);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load live data from the MedEx backend.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const counts = health?.storage?.counts;
  const aiConfigured = Boolean(health?.ai?.configured);

  const summaryStats = [
    {
      label: 'Medical Reports',
      value: loading ? '—' : reportCount,
      icon: FileText,
      page: 'reports' as PageId,
      cardClass: 'bg-pastel-blue/70 border-[#C8DCF0] hover:border-accent-blue/40',
      iconClass: 'bg-white text-accent-blue border-[#C8DCF0]',
    },
    {
      label: 'Prescriptions',
      value: loading ? '—' : rxCount,
      icon: Pill,
      page: 'prescriptions' as PageId,
      cardClass: 'bg-pastel-lavender/75 border-[#DDD2F0] hover:border-accent-lavender/40',
      iconClass: 'bg-white text-accent-lavender border-[#DDD2F0]',
    },
    {
      label: 'History Entries',
      value: loading ? '—' : historyCount,
      icon: ClipboardList,
      page: 'history' as PageId,
      cardClass: 'bg-pastel-peach/75 border-[#EBD8CA] hover:border-accent-peach/40',
      iconClass: 'bg-white text-accent-peach border-[#EBD8CA]',
    },
    {
      label: 'Body Systems',
      value: '9',
      icon: Activity,
      page: 'body' as PageId,
      cardClass: 'bg-pastel-mint/75 border-[#C2DFD9] hover:border-brand-500/40',
      iconClass: 'bg-white text-brand-700 border-[#C2DFD9]',
    },
  ];

  const quickAccessItems: {
    id: PageId;
    title: string;
    description: string;
    icon: LucideIcon;
    meta: string;
    iconBg: string;
  }[] = [
    {
      id: 'reports',
      title: 'Medical Reports',
      description: 'Upload or paste reports for structured Gemini AI summaries.',
      icon: FileText,
      meta: loading ? 'Loading...' : `${reportCount} ${reportCount === 1 ? 'report' : 'reports'}`,
      iconBg: 'bg-pastel-blue text-accent-blue border-[#C8DCF0]',
    },
    {
      id: 'prescriptions',
      title: 'Prescriptions',
      description: 'Clarify written medication names, schedules, and abbreviations.',
      icon: Pill,
      meta: loading ? 'Loading...' : `${rxCount} ${rxCount === 1 ? 'entry' : 'entries'}`,
      iconBg: 'bg-pastel-lavender text-accent-lavender border-[#DDD2F0]',
    },
    {
      id: 'history',
      title: 'Medical History',
      description: 'Maintain session health notes, conditions, and allergies.',
      icon: ClipboardList,
      meta: loading ? 'Loading...' : `${historyCount} ${historyCount === 1 ? 'entry' : 'entries'}`,
      iconBg: 'bg-pastel-peach text-accent-peach border-[#EBD8CA]',
    },
    {
      id: 'terminology',
      title: 'Medical Terminology',
      description: 'Search definitions or ask AI to explain any clinical term.',
      icon: BookOpen,
      meta: counts ? `${counts.terminology} terms indexed` : '—',
      iconBg: 'bg-pastel-mint text-accent-mint border-[#C2DFD9]',
    },
    {
      id: 'nutrition',
      title: 'Nutrition & Deficiency Guide',
      description: 'Browse vitamins, minerals, food sources, and deficiency context.',
      icon: Apple,
      meta: counts ? `${counts.nutrition} API guides` : '—',
      iconBg: 'bg-pastel-yellow text-accent-yellow border-[#E9DFBE]',
    },
    {
      id: 'body',
      title: 'Explore Your Body',
      description: 'Interactive clinical anatomy atlas across 9 organ systems.',
      icon: Activity,
      meta: '9 anatomical atlases',
      iconBg: 'bg-pastel-sage text-brand-700 border-[#C6E2DC]',
    },
    {
      id: 'settings',
      title: 'Profile & Settings',
      description: 'Manage demo user profile, units, and preferences.',
      icon: Settings,
      meta: userName || 'Demo profile',
      iconBg: 'bg-surface-secondary text-ink-secondary border-surface-border',
    },
  ];

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('ask', quickPrompt.trim() || undefined);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <section className="flex flex-col gap-3 rounded-2xl border border-brand-200/70 bg-pastel-sage px-5 py-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone="brand">MedEx Workspace</Badge>
            {health && (
              <Badge tone={aiConfigured ? 'info' : 'amber'}>
                {aiConfigured ? 'Gemini AI Connected' : 'AI Unavailable'}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
            {userName ? `Welcome back, ${userName}` : 'Welcome to MedEx'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            Understand medical reports, prescriptions, clinical terminology, nutrition, and human anatomy in plain language.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="md"
            leftIcon={<FileText className="h-4 w-4 text-accent-blue" />}
            onClick={() => onNavigate('reports')}
          >
            Reports
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<MessageSquareText className="h-4 w-4" />}
            onClick={() => onNavigate('ask')}
          >
            Ask MedEx
          </Button>
        </div>
      </section>

      {error && (
        <FeedbackBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Live Workspace Overview Strip (only real counts, pastel accents) */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate(stat.page)}
              className={`group flex items-center justify-between rounded-2xl border p-4 text-left shadow-card transition-all duration-150 hover:shadow-card-hover ${stat.cardClass}`}
            >
              <div>
                <p className="text-[12px] font-medium text-ink-secondary">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-ink-primary">
                  {loading && stat.label !== 'Body Systems' ? '—' : stat.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-150 group-hover:scale-105 ${stat.iconClass}`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={1.85} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Ask MedEx Hero Entry */}
      <section>
        <Card
          padding="lg"
          className="border-[#C5E0DC] bg-gradient-to-br from-pastel-sage via-white to-pastel-blue/50 shadow-card"
        >
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Ask MedEx {aiConfigured ? '· Live Gemini Assistant' : ''}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
              Have a question about a report, prescription, or health term?
            </h2>
            <p className="text-sm text-slate-500">
              Ask in plain language for clear educational explanations—never a substitute for clinical advice.
            </p>
          </div>

          <form onSubmit={handleAskSubmit} className="mt-4">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <MessageSquareText
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Ask about a medical term, lab result, nutrient, or body system..."
                  aria-label="Ask MedEx question"
                  className="h-11 w-full rounded-xl border border-surface-border bg-surface-canvas/60 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Ask AI
              </Button>
            </div>
          </form>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-[11.5px] font-medium text-ink-secondary">
              Try asking:
            </span>
            {ASK_PROMPT_STARTERS.map((item, idx) => {
              const chipTone = [
                'bg-pastel-blue/75 border-[#C8DCF0] text-accent-blue hover:bg-pastel-blue',
                'bg-pastel-lavender/80 border-[#DDD2F0] text-accent-lavender hover:bg-pastel-lavender',
                'bg-pastel-yellow/85 border-[#E9DFBE] text-accent-yellow hover:bg-pastel-yellow',
                'bg-pastel-mint/85 border-[#C2DFD9] text-accent-mint hover:bg-pastel-mint',
              ][idx % 4];
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate('ask', item.prompt)}
                  className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${chipTone}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Card>
      </section>

      {/* Main Content Grid: Quick Access + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="quick-access-heading"
          className="lg:col-span-2 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2
              id="quick-access-heading"
              className="text-[15px] font-semibold tracking-tight text-slate-900"
            >
              Quick Access
            </h2>
            <span className="text-xs font-medium text-slate-400">
              {quickAccessItems.length} modules
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.id}
                  interactive
                  padding="sm"
                  onClick={() => onNavigate(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate(item.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group flex h-full flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-150 group-hover:scale-105 ${item.iconBg}`}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                      </div>
                      <ArrowRight className="h-4 w-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand-700" />
                    </div>
                    <h3 className="mt-3 text-[14px] font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-surface-border/60 pt-2.5">
                    <span className="text-[11.5px] font-medium text-slate-400">
                      {loading ? 'Loading...' : item.meta}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="recent-activity-heading" className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2
              id="recent-activity-heading"
              className="text-[15px] font-semibold tracking-tight text-slate-900"
            >
              Recent Activity
            </h2>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>

          {loading ? (
            <Card
              padding="md"
              className="flex items-center justify-center gap-2 text-sm text-slate-500"
            >
              <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
              Loading activity...
            </Card>
          ) : recentActivity.length === 0 ? (
            <EmptyState
              compact
              icon={Clock}
              title="No session activity yet"
              description="Reports, prescriptions, and medical history entries added during this session will appear here."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('reports')}
                >
                  Add Report
                </Button>
              }
            />
          ) : (
            <Card padding="none" className="divide-y divide-surface-border/70">
              {recentActivity.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50/80"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <Badge tone="neutral">{item.type}</Badge>
                </button>
              ))}
            </Card>
          )}
        </section>
      </div>

      {/* Platform Capabilities Strip */}
      <section aria-labelledby="capabilities-heading" className="space-y-3">
        <h2
          id="capabilities-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400"
        >
          Platform Capabilities
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <Card key={cap.title} padding="sm" className="flex flex-col gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${cap.tile}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-semibold text-slate-900">
                    {cap.title}
                  </h3>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">
                    {cap.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
