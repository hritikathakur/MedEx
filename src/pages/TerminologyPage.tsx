import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Loader2, MessageSquareText, Sparkles, X } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FeedbackBanner, LoadingPanel } from '../components/ui/FeedbackBanner';
import { FormattedAiText } from '../components/ui/FormattedAiText';
import { medexApi } from '../services/medexApi';
import type { MedicalTerm, TerminologyCategory } from '../types/api';
import type { PageId } from '../types/navigation';

interface TerminologyPageProps {
  onNavigate: (page: PageId, draftQuery?: string) => void;
}

const CATEGORY_FILTERS: { id: TerminologyCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hematology', label: 'Hematology' },
  { id: 'cardiology', label: 'Cardiology' },
  { id: 'metabolic', label: 'Metabolic' },
  { id: 'imaging', label: 'Imaging' },
  { id: 'endocrine', label: 'Endocrine' },
  { id: 'abbreviations', label: 'Abbreviations' },
  { id: 'general', label: 'General' },
];

export const TerminologyPage: React.FC<TerminologyPageProps> = ({
  onNavigate,
}) => {
  const [terms, setTerms] = useState<MedicalTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TerminologyCategory | 'all'>('all');

  // Gemini AI explanation panel state
  const [aiTerm, setAiTerm] = useState<string | null>(null);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadTerms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await medexApi.listTerms({
        category: category === 'all' ? undefined : category,
        search: query || undefined,
      });
      setTerms(data.terms);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load medical terminology from the backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [category, query]);

  useEffect(() => {
    const timer = window.setTimeout(loadTerms, 180);
    return () => window.clearTimeout(timer);
  }, [loadTerms]);

  const explainTermWithAi = async (termName: string) => {
    const target = termName.trim();
    if (!target) return;
    setAiTerm(target);
    setAiText(null);
    setAiDisclaimer(null);
    setAiLoading(true);
    setError(null);
    try {
      const res = await medexApi.askAiChat({
        message: `Explain the medical term "${target}" in simple everyday language for a non-medical reader. Include: (1) Short plain-language definition, (2) Where it commonly appears, (3) A simple example, and (4) Related terms to explore. Do not diagnose or give medical advice.`,
      });
      setAiText(res.reply);
      setAiDisclaimer(res.disclaimer);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch AI explanation.'
      );
      setAiTerm(null);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medical Terminology"
        description="Search backend definitions or ask Gemini AI to explain any medical term, test name, or clinical abbreviation in everyday language."
        badge={
          <Badge tone="info">
            {terms.length} {terms.length === 1 ? 'Term' : 'Terms'}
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full gap-2 sm:max-w-lg">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search any medical term (e.g., CBC, Ferritin, MRI)..."
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="md"
            disabled={!query.trim() || aiLoading}
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
            onClick={() => explainTermWithAi(query)}
          >
            Explain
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

      {/* Gemini AI Term Explanation Card */}
      {aiTerm && (
        <Card padding="md" className="border-brand-200 bg-brand-50/40">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-700" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Plain-Language Explanation: {aiTerm}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setAiTerm(null);
                setAiText(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700"
              aria-label="Close explanation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {aiLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
              Explaining "{aiTerm}" with Gemini AI...
            </div>
          ) : (
            aiText && (
              <>
                <FormattedAiText text={aiText} />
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

      {loading ? (
        <LoadingPanel label="Searching medical terminology..." />
      ) : terms.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {terms.map((item) => (
            <Card key={item._id} padding="md" className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <BookOpen className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </div>
                  <Badge tone="neutral">{item.category}</Badge>
                </div>
                <h2 className="mt-3 text-[16px] font-semibold text-slate-900">
                  {item.term}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                  {item.shortDefinition}
                </p>
                {item.detailedExplanation && (
                  <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">
                    {item.detailedExplanation}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.abbreviations.map((abbr) => (
                    <span
                      key={abbr}
                      className="rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11.5px] font-medium text-brand-800"
                    >
                      {abbr}
                    </span>
                  ))}
                  {item.relatedTerms.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => explainTermWithAi(rel)}
                      className="rounded-md border border-surface-border bg-surface-canvas px-2 py-0.5 text-[11.5px] text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                    >
                      {rel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border/70 pt-3">
                <span className="text-[11.5px] text-slate-400">
                  {item.bodySystem || 'General reference'}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => explainTermWithAi(item.term)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-800"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Breakdown
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        'ask',
                        `Can you explain "${item.term}" in plain language?`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Ask MedEx
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          compact
          icon={BookOpen}
          title="Term not in starter catalog"
          description={
            query.trim()
              ? `Ask Gemini AI for a plain-language educational explanation of "${query.trim()}".`
              : 'Try a different keyword or reset the category filter.'
          }
          action={
            query.trim() ? (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={() => explainTermWithAi(query)}
              >
                Explain "{query.trim()}" with AI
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
                Reset Search
              </Button>
            )
          }
        />
      )}
    </div>
  );
};
