import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Apple,
  Droplets,
  Flame,
  Info,
  Leaf,
  Loader2,
  MessageSquareText,
  Pill,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FeedbackBanner, LoadingPanel } from '../components/ui/FeedbackBanner';
import { FormattedAiText } from '../components/ui/FormattedAiText';
import { ApiError } from '../services/apiClient';
import { medexApi } from '../services/medexApi';
import type {
  DeficiencyEntry,
  NutritionCategory,
  NutritionGuide,
} from '../types/api';
import type { PageId } from '../types/navigation';

interface NutritionPageProps {
  onNavigate: (page: PageId, draftQuery?: string) => void;
}

type ActiveTab = 'dashboard' | 'explorer' | 'deficiencies' | 'foods';

const CATEGORY_FILTERS: { id: NutritionCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'vitamins', label: 'Vitamins' },
  { id: 'minerals', label: 'Minerals' },
  { id: 'macronutrients', label: 'Macronutrients' },
  { id: 'deficiency_overview', label: 'Deficiency Overview' },
];

const DASHBOARD_PILLARS = [
  {
    key: 'vitamins',
    label: 'Vitamins',
    icon: Pill,
    tint: 'bg-pastel-yellow/65 border-[#E9DFBE]',
    iconTint: 'bg-white text-accent-yellow border-[#E9DFBE]',
    description: 'Essential fat- and water-soluble organic compounds supporting immunity, bone health, and metabolism.',
  },
  {
    key: 'minerals',
    label: 'Minerals',
    icon: Leaf,
    tint: 'bg-pastel-mint/70 border-[#C2DFD9]',
    iconTint: 'bg-white text-accent-mint border-[#C2DFD9]',
    description: 'Inorganic elements such as iron, calcium, and potassium required for oxygen transport and balance.',
  },
  {
    key: 'macronutrients',
    label: 'Macronutrients',
    icon: Flame,
    tint: 'bg-pastel-peach/70 border-[#EBD8CA]',
    iconTint: 'bg-white text-accent-peach border-[#EBD8CA]',
    description: 'Proteins, carbohydrates, and fats that supply primary energy and structural building blocks.',
  },
  {
    key: 'micronutrients',
    label: 'Micronutrients',
    icon: Apple,
    tint: 'bg-pastel-sage/85 border-[#C5E0DC]',
    iconTint: 'bg-white text-brand-700 border-[#C5E0DC]',
    description: 'Vitamins and trace minerals needed in small amounts to coordinate cellular processes.',
  },
  {
    key: 'water_fibre',
    label: 'Water & Dietary Fibre',
    icon: Droplets,
    tint: 'bg-pastel-blue/70 border-[#C8DCF0]',
    iconTint: 'bg-white text-accent-blue border-[#C8DCF0]',
    description: 'Hydration supports circulation and temperature, while fibre promotes digestive and metabolic health.',
  },
];

export const NutritionPage: React.FC<NutritionPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Backend data state
  const [guides, setGuides] = useState<NutritionGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<NutritionCategory | 'all'>('all');

  // Selected nutrient detail (fetched via GET /api/nutrition/:id)
  const [selectedGuide, setSelectedGuide] = useState<NutritionGuide | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Deficiencies state (GET /api/nutrition/deficiencies)
  const [deficiencies, setDeficiencies] = useState<DeficiencyEntry[]>([]);
  const [defLoading, setDefLoading] = useState(false);
  const [defUnavailable, setDefUnavailable] = useState<string | null>(null);
  const [defSearch, setDefSearch] = useState('');

  // Food visualisation filter
  const [foodFilterId, setFoodFilterId] = useState<string>('all');

  // Gemini AI guidance panel
  const [aiTopic, setAiTopic] = useState<string | null>(null);
  const [aiGuidance, setAiGuidance] = useState<string | null>(null);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadGuides = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await medexApi.listNutrition({
        category: category === 'all' ? undefined : category,
        search: query || undefined,
      });
      setGuides(data.guides);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load nutrition guide from the backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [category, query]);

  useEffect(() => {
    const timer = window.setTimeout(loadGuides, 180);
    return () => window.clearTimeout(timer);
  }, [loadGuides]);

  const loadDeficiencies = useCallback(async () => {
    setDefLoading(true);
    setDefUnavailable(null);
    try {
      const data = await medexApi.listDeficiencies();
      setDeficiencies(data.deficiencies ?? []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setDefUnavailable(
          'The backend endpoint GET /api/nutrition/deficiencies is not yet populated on this server. You can explore specific deficiencies using the AI guide options below.'
        );
      } else {
        setDefUnavailable(
          err instanceof Error
            ? err.message
            : 'Unable to reach /api/nutrition/deficiencies.'
        );
      }
      setDeficiencies([]);
    } finally {
      setDefLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'deficiencies') {
      loadDeficiencies();
    }
  }, [activeTab, loadDeficiencies]);

  const handleOpenDetail = async (guideId: string) => {
    setDetailLoading(true);
    setError(null);
    try {
      const { guide } = await medexApi.getNutritionById(guideId);
      setSelectedGuide(guide);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load nutrient details from /api/nutrition/:id.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const fetchAiGuidance = async (topic: string, question?: string) => {
    const clean = topic.trim();
    if (!clean) return;
    setAiTopic(clean);
    setAiGuidance(null);
    setAiDisclaimer(null);
    setAiLoading(true);
    setError(null);
    try {
      const res = await medexApi.getNutritionAi({ topic: clean, question });
      setAiGuidance(res.guidance);
      setAiDisclaimer(res.disclaimer);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load Gemini nutrition guidance.'
      );
      setAiTopic(null);
    } finally {
      setAiLoading(false);
    }
  };

  // Compute live counts directly from backend response (no mock counts)
  const categoryCounts = useMemo(() => {
    const counts = {
      vitamins: 0,
      minerals: 0,
      macronutrients: 0,
      deficiency_overview: 0,
    };
    for (const g of guides) {
      if (g.category in counts) counts[g.category] += 1;
    }
    return counts;
  }, [guides]);

  const maxBar = Math.max(
    1,
    categoryCounts.vitamins,
    categoryCounts.minerals,
    categoryCounts.macronutrients,
    categoryCounts.deficiency_overview
  );

  // Build real food-to-nutrient map solely from backend dietarySources
  const foodEntries = useMemo(() => {
    const sourceGuides =
      foodFilterId === 'all'
        ? guides
        : guides.filter((g) => g._id === foodFilterId);
    const map = new Map<string, { food: string; nutrients: NutritionGuide[] }>();
    for (const guide of sourceGuides) {
      for (const food of guide.dietarySources || []) {
        const key = food.toLowerCase();
        const existing = map.get(key);
        if (existing) {
          if (!existing.nutrients.some((n) => n._id === guide._id)) {
            existing.nutrients.push(guide);
          }
        } else {
          map.set(key, { food, nutrients: [guide] });
        }
      }
    }
    return Array.from(map.values());
  }, [guides, foodFilterId]);

  const filteredDeficiencies = useMemo(() => {
    const q = defSearch.trim().toLowerCase();
    if (!q) return deficiencies;
    return deficiencies.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q)
    );
  }, [deficiencies, defSearch]);

  const tabs: { id: ActiveTab; label: string }[] = [
    { id: 'dashboard', label: 'Nutrition Dashboard' },
    { id: 'explorer', label: 'Nutrient Explorer' },
    { id: 'deficiencies', label: 'Deficiency Guide' },
    { id: 'foods', label: 'Food Sources' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nutrition & Deficiency Guide"
        description="Explore essential nutrients, backend reference entries, food sources, and deficiency guidance—powered by MedEx APIs and Gemini educational support."
        badge={
          <Badge tone="brand">
            {loading ? 'Loading...' : `${guides.length} API Entries`}
          </Badge>
        }
      />

      {error && (
        <FeedbackBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Primary Navigation Tabs */}
      <div
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-surface-border bg-surface-secondary p-1.5"
        role="tablist"
        aria-label="Nutrition guide sections"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Shared Gemini AI Educational Panel */}
      {aiTopic && (
        <Card padding="md" className="border-brand-200 bg-brand-50/40">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-700" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Educational Nutrition Guide: {aiTopic}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setAiTopic(null);
                setAiGuidance(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700"
              aria-label="Close AI guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {aiLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
              Generating educational guide for "{aiTopic}"...
            </div>
          ) : (
            aiGuidance && (
              <>
                <FormattedAiText text={aiGuidance} />
                {aiDisclaimer && (
                  <p className="mt-3 border-t border-brand-200/60 pt-2 text-[11.5px] text-slate-500">
                    {aiDisclaimer}
                  </p>
                )}
              </>
            )
          )}
        </Card>
      )}

      {/* ── TAB 1: NUTRITION DASHBOARD ───────────────────────────────── */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DASHBOARD_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const count =
                pillar.key === 'vitamins'
                  ? categoryCounts.vitamins
                  : pillar.key === 'minerals'
                  ? categoryCounts.minerals
                  : pillar.key === 'macronutrients'
                  ? categoryCounts.macronutrients
                  : pillar.key === 'micronutrients'
                  ? categoryCounts.vitamins + categoryCounts.minerals
                  : null;

              return (
                <Card
                  key={pillar.key}
                  padding="sm"
                  interactive
                  onClick={() => {
                    if (
                      pillar.key === 'vitamins' ||
                      pillar.key === 'minerals' ||
                      pillar.key === 'macronutrients'
                    ) {
                      setCategory(pillar.key as NutritionCategory);
                      setActiveTab('explorer');
                    } else {
                      fetchAiGuidance(pillar.label);
                    }
                  }}
                  className={`flex flex-col justify-between gap-3 ${pillar.tint}`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border ${pillar.iconTint}`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                    </div>
                    {count !== null && (
                      <Badge tone="neutral">{count} in API</Badge>
                    )}
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold text-slate-900">
                      {pillar.label}
                    </h2>
                    <p className="mt-1 text-[12px] leading-relaxed text-slate-500">
                      {pillar.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Live API Distribution Chart (SVG bars, zero mock data) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card padding="lg" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Backend Reference Coverage
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live distribution of entries returned by GET /api/nutrition
                  </p>
                </div>
                <Badge tone="info">Live API</Badge>
              </div>

              {loading ? (
                <LoadingPanel label="Loading live counts..." />
              ) : (
                <div className="space-y-3.5 pt-1">
                  {[
                    { label: 'Vitamins', value: categoryCounts.vitamins, color: 'bg-brand-700' },
                    { label: 'Minerals', value: categoryCounts.minerals, color: 'bg-teal-500' },
                    { label: 'Macronutrients', value: categoryCounts.macronutrients, color: 'bg-sky-600' },
                    { label: 'Deficiency Overview', value: categoryCounts.deficiency_overview, color: 'bg-slate-400' },
                  ].map((row) => {
                    const widthPct = row.value === 0 ? 0 : Math.max(8, (row.value / maxBar) * 100);
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{row.label}</span>
                          <span className="font-semibold text-slate-900">{row.value}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card padding="lg" className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Evidence-First Notice
                </h2>
                <p className="text-[13px] leading-relaxed text-slate-500">
                  MedEx displays only verified entries returned by the backend API
                  and never fabricates intake numbers or diagnoses deficiencies
                  from symptoms alone.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveTab('explorer')}
                >
                  Explore Nutrients
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('foods')}
                >
                  Food Sources
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── TAB 2: NUTRIENT EXPLORER ─────────────────────────────────── */}
      {activeTab === 'explorer' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full gap-2 sm:max-w-lg">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Search nutrients (e.g., Iron, Vitamin D, B12)..."
                className="flex-1"
              />
              <Button
                variant="secondary"
                size="md"
                disabled={!query.trim() || aiLoading}
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={() => fetchAiGuidance(query)}
              >
                AI Guide
              </Button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {CATEGORY_FILTERS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategory(opt.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    category === opt.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-surface-border bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Detail panel loaded from GET /api/nutrition/:id */}
          {detailLoading && <LoadingPanel label="Loading nutrient details..." />}
          {selectedGuide && !detailLoading && (
            <Card padding="lg" className="border-brand-200 bg-white space-y-4">
              <div className="flex items-start justify-between gap-4 border-b border-surface-border/80 pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <Badge tone="brand">
                      {selectedGuide.category.replace('_', ' ')}
                    </Badge>
                    <span className="text-[11px] text-slate-400">
                      GET /api/nutrition/{selectedGuide.slug}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    {selectedGuide.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedGuide.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGuide(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close nutrient details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Biological Functions
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] text-slate-700">
                    {selectedGuide.keyRoles.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Food Sources
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
                    {selectedGuide.dietarySources.length > 0
                      ? selectedGuide.dietarySources.join(', ')
                      : 'Not provided by the API entry.'}
                  </p>
                </div>

                <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Deficiency Context
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
                    {selectedGuide.deficiencyContext ||
                      'Not specified in this backend entry.'}
                  </p>
                </div>

                <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Intake & Safety Notes
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
                    {selectedGuide.recommendedIntake
                      ? `Recommended intake: ${selectedGuide.recommendedIntake}. `
                      : ''}
                    {selectedGuide.excessIntakeEffects
                      ? `Excess intake: ${selectedGuide.excessIntakeEffects}. `
                      : ''}
                    {selectedGuide.clinicalNotes ||
                      'Consult a healthcare professional for personalized intake guidance.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <span className="text-xs text-slate-400">
                  {selectedGuide.relatedLabMarkers.length > 0
                    ? `Related lab markers: ${selectedGuide.relatedLabMarkers.join(', ')}`
                    : ''}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                  onClick={() =>
                    fetchAiGuidance(
                      selectedGuide.name,
                      `Explain recommended general intake considerations, deficiency effects, and excess intake risks for ${selectedGuide.name} in plain language without prescribing supplements.`
                    )
                  }
                >
                  Ask AI About Intake & Risks
                </Button>
              </div>
            </Card>
          )}

          {loading ? (
            <LoadingPanel label="Loading nutrients..." />
          ) : guides.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {guides.map((guide) => (
                <Card
                  key={guide._id}
                  padding="md"
                  className="flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <Apple className="h-[19px] w-[19px]" strokeWidth={1.8} />
                      </div>
                      <Badge tone="neutral">
                        {guide.category.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-slate-900">
                        {guide.name}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                        {guide.summary}
                      </p>
                    </div>
                    {guide.keyRoles.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {guide.keyRoles.map((role) => (
                          <span
                            key={role}
                            className="rounded-md border border-surface-border bg-surface-canvas px-2 py-0.5 text-[11.5px] text-slate-700"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border/70 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDetail(guide.slug || guide._id)}
                    >
                      View Details
                    </Button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          'ask',
                          `What should I know about ${guide.name}?`
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-800"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Ask MedEx
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              compact
              icon={Apple}
              title="No matching backend entries"
              description={
                query.trim()
                  ? `No API record matched "${query.trim()}". Use Gemini AI for general educational context.`
                  : 'No nutrition entries matched this category.'
              }
              action={
                query.trim() ? (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => fetchAiGuidance(query)}
                  >
                    Explore "{query.trim()}" with AI
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery('');
                      setCategory('all');
                    }}
                  >
                    Reset Filters
                  </Button>
                )
              }
            />
          )}
        </div>
      )}

      {/* ── TAB 3: DEFICIENCY GUIDE (GET /api/nutrition/deficiencies) ── */}
      {activeTab === 'deficiencies' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={defSearch}
              onChange={setDefSearch}
              placeholder="Search deficiency topics (e.g., Iron, Vitamin B12, Vitamin D)..."
              className="w-full sm:max-w-md"
            />
            <Button
              variant="secondary"
              size="md"
              disabled={!defSearch.trim() || aiLoading}
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() =>
                fetchAiGuidance(
                  defSearch,
                  `Provide a structured educational overview of ${defSearch} deficiency: description, biological causes, common symptoms, effects on the body, food sources, prevention, and when to seek medical evaluation. Do not diagnose or prescribe supplements.`
                )
              }
            >
              Explain Deficiency with AI
            </Button>
          </div>

          {defLoading ? (
            <LoadingPanel label="Loading deficiency guide from API..." />
          ) : defUnavailable ? (
            <Card padding="lg" className="space-y-4 border-amber-200 bg-amber-50/40">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Deficiency Endpoint Not Yet Populated
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                    {defUnavailable}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['Iron deficiency', 'Vitamin D deficiency', 'Vitamin B12 deficiency'].map(
                  (topic) => (
                    <Button
                      key={topic}
                      variant="outline"
                      size="sm"
                      leftIcon={<Sparkles className="h-3.5 w-3.5 text-brand-700" />}
                      onClick={() =>
                        fetchAiGuidance(
                          topic,
                          `Provide a structured educational overview of ${topic}: description, biological causes, common symptoms, effects on the body, food sources, prevention, and when to seek medical evaluation. Do not diagnose or prescribe supplements.`
                        )
                      }
                    >
                      {topic}
                    </Button>
                  )
                )}
              </div>
            </Card>
          ) : filteredDeficiencies.length === 0 ? (
            <EmptyState
              icon={AlertTriangle}
              title="No deficiency records returned"
              description="The backend returned an empty list from GET /api/nutrition/deficiencies."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredDeficiencies.map((d) => (
                <Card key={d._id} padding="md" className="space-y-2.5">
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    {d.name}
                  </h3>
                  {d.description && (
                    <p className="text-[13px] text-slate-600">{d.description}</p>
                  )}
                  {d.whenToSeekCare && (
                    <p className="text-[12px] text-slate-500">
                      <span className="font-semibold">Medical evaluation:</span>{' '}
                      {d.whenToSeekCare}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: FOOD SOURCE VISUALISATION ─────────────────────────── */}
      {activeTab === 'foods' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">
                Nutrient-to-Food Mapping
              </h2>
              <p className="text-xs text-slate-500">
                Built directly from dietary sources returned by GET /api/nutrition
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFoodFilterId('all')}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  foodFilterId === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'border border-surface-border bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                All Nutrients
              </button>
              {guides.map((g) => (
                <button
                  key={g._id}
                  type="button"
                  onClick={() => setFoodFilterId(g._id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    foodFilterId === g._id
                      ? 'bg-brand-700 text-white'
                      : 'border border-surface-border bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingPanel label="Loading food sources..." />
          ) : foodEntries.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="No food sources available"
              description="No dietary source data was returned from the backend for this selection."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {foodEntries.map((entry) => (
                <Card
                  key={entry.food}
                  padding="md"
                  className="flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface-canvas text-brand-700">
                      <Utensils className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </div>
                    <h3 className="text-[14.5px] font-semibold text-slate-900 pt-1">
                      {entry.food}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.nutrients.map((n) => (
                      <button
                        key={n._id}
                        type="button"
                        onClick={() => {
                          setActiveTab('explorer');
                          handleOpenDetail(n.slug || n._id);
                        }}
                        className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-800 hover:bg-brand-100"
                      >
                        {n.name}
                      </button>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
