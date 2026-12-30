import React, { useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FeedbackBanner } from '../components/ui/FeedbackBanner';
import { BodyDiagram } from '../components/body/BodyDiagram';
import { DETAILED_BODY_SYSTEMS } from '../data/bodySystems';
import { medexApi } from '../services/medexApi';
import type { AiBiologyStructured } from '../types/api';
import type { PageId } from '../types/navigation';

interface ExploreBodyPageProps {
  onNavigate: (page: PageId, draftQuery?: string) => void;
}

export const ExploreBodyPage: React.FC<ExploreBodyPageProps> = ({
  onNavigate,
}) => {
  const [selectedSystemId, setSelectedSystemId] = useState(
    DETAILED_BODY_SYSTEMS[0].id
  );
  const [selectedOrganId, setSelectedOrganId] = useState(
    DETAILED_BODY_SYSTEMS[0].organs[0].id
  );
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const [aiResult, setAiResult] = useState<AiBiologyStructured | null>(null);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const system =
    DETAILED_BODY_SYSTEMS.find((s) => s.id === selectedSystemId) ??
    DETAILED_BODY_SYSTEMS[0];

  const organ =
    system.organs.find((o) => o.id === selectedOrganId) ?? system.organs[0];

  const currentStep = system.steps[activeStepIndex] ?? system.steps[0];

  const handleSelectSystem = (id: string) => {
    const next = DETAILED_BODY_SYSTEMS.find((s) => s.id === id);
    if (!next) return;
    setSelectedSystemId(next.id);
    setSelectedOrganId(next.organs[0].id);
    setActiveStepIndex(0);
    setAiResult(null);
    setError(null);
  };

  const handleSelectStep = (idx: number) => {
    setActiveStepIndex(idx);
    const stepOrgan = system.steps[idx]?.organId;
    if (stepOrgan) setSelectedOrganId(stepOrgan);
  };

  const handleDeepDiveAi = async () => {
    setAiLoading(true);
    setError(null);
    try {
      const res = await medexApi.explainBiologyAi({
        system: system.name,
        topic: organ.name,
        depth: 'standard',
      });
      setAiResult(res.explanation);
      setAiDisclaimer(res.disclaimer);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Gemini biology explanation.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore Your Body"
        description="Interactive human biology explorer covering 9 major organ systems. Select organs directly on the diagram or step through biological processes."
        badge={<Badge tone="info">9 Body Systems</Badge>}
      />

      {error && (
        <FeedbackBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Horizontal system selector tabs */}
      <div
        className="flex gap-2 overflow-x-auto pb-2"
        role="tablist"
        aria-label="Body systems"
      >
        {DETAILED_BODY_SYSTEMS.map((sys) => {
          const active = sys.id === system.id;
          return (
            <button
              key={sys.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectSystem(sys.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? 'border-brand-300 bg-brand-700 text-white shadow-sm'
                  : 'border-surface-border bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Activity className="h-3.5 w-3.5" strokeWidth={1.9} />
              {sys.name.replace(' System', '')}
            </button>
          );
        })}
      </div>

      {/* Main interactive workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive SVG diagram panel */}
        <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-slate-900">
                {system.name}
              </h2>
              <Badge tone="brand">{system.organs.length} Structures</Badge>
            </div>
            <BodyDiagram
              organs={system.organs}
              selectedOrganId={organ.id}
              onSelectOrgan={setSelectedOrganId}
              systemName={system.name}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-1.5 border-t border-surface-border/70 pt-3">
            {system.organs.map((o) => {
              const active = o.id === organ.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedOrganId(o.id)}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    active
                      ? 'bg-brand-700 text-white'
                      : 'border border-surface-border bg-surface-canvas text-slate-600 hover:border-brand-300 hover:text-brand-800'
                  }`}
                >
                  {o.name}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Organ Detail + Process Stepper */}
        <div className="lg:col-span-7 space-y-5">
          {/* Selected Organ Card */}
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-surface-border/80 pb-4">
              <div>
                <Badge tone="brand" className="mb-2">
                  Selected Structure
                </Badge>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                  {organ.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {system.summary}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={aiLoading}
                leftIcon={
                  aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )
                }
                onClick={handleDeepDiveAi}
              >
                {aiLoading ? 'Loading...' : 'AI Deep Dive'}
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Main Function
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                  {organ.role}
                </p>
              </div>
              <div className="rounded-xl border border-surface-border bg-surface-canvas/70 p-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  How It Interacts
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                  {organ.interactions}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-800">
                Biological Process:{' '}
              </span>
              <span className="text-[13px] text-slate-700">{organ.process}</span>
            </div>
          </Card>

          {/* Interactive Step-by-Step Process Card */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-slate-900">
                {system.processTitle}
              </h3>
              <span className="text-xs font-medium text-slate-400">
                Step {activeStepIndex + 1} of {system.steps.length}
              </span>
            </div>

            {/* Step pills */}
            <div className="flex flex-wrap gap-1.5">
              {system.steps.map((step, idx) => {
                const isActive = idx === activeStepIndex;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-brand-300 bg-brand-50 text-brand-800'
                        : 'border-surface-border bg-white text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {idx + 1}. {step.title}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-surface-border bg-surface-canvas p-4">
              <p className="text-[13.5px] font-semibold text-slate-900">
                {activeStepIndex + 1}. {currentStep.title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                {currentStep.description}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={activeStepIndex === 0}
                leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                onClick={() => handleSelectStep(Math.max(0, activeStepIndex - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={activeStepIndex === system.steps.length - 1}
                rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                onClick={() =>
                  handleSelectStep(
                    Math.min(system.steps.length - 1, activeStepIndex + 1)
                  )
                }
              >
                Next Step
              </Button>
            </div>
          </Card>

          {/* Optional Gemini Structured Deep Dive */}
          {aiResult && (
            <Card padding="md" className="border-brand-200 bg-brand-50/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Gemini Structured Explanation: {aiResult.title}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-slate-700">
                {aiResult.overview}
              </p>
              {aiResult.howItWorks?.length > 0 && (
                <div>
                  <h4 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    How It Works
                  </h4>
                  <ol className="list-decimal space-y-1 pl-5 text-[12.5px] text-slate-700">
                    {aiResult.howItWorks.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                </div>
              )}
              {aiResult.funFactOrNote && (
                <p className="text-[12.5px] italic text-slate-600">
                  {aiResult.funFactOrNote}
                </p>
              )}
              {aiDisclaimer && (
                <p className="border-t border-brand-200/60 pt-2 text-[11px] text-slate-500">
                  {aiDisclaimer}
                </p>
              )}
            </Card>
          )}

          {/* Related reports + Ask MedEx */}
          <div className="flex flex-col gap-3 rounded-xl border border-surface-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11.5px] font-medium text-slate-400">
                Common reports:
              </span>
              {system.relatedReports.map((rep) => (
                <Badge key={rep} tone="neutral">
                  {rep}
                </Badge>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<MessageSquareText className="h-3.5 w-3.5" />}
              onClick={() =>
                onNavigate(
                  'ask',
                  `How does the ${organ.name} work inside the ${system.name.toLowerCase()}?`
                )
              }
            >
              Ask MedEx
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
