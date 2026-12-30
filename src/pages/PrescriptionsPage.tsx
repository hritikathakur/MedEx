import React, { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  Loader2,
  Pill,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { SearchInput } from '../components/ui/SearchInput';
import { EmptyState } from '../components/ui/EmptyState';
import { FeedbackBanner, LoadingPanel } from '../components/ui/FeedbackBanner';
import { FormattedAiText } from '../components/ui/FormattedAiText';
import { DocumentWorkspace } from '../components/documents/DocumentWorkspace';
import { medexApi } from '../services/medexApi';
import type { Prescription, PrescriptionStatus } from '../types/api';

type PrescriptionTab = 'all' | PrescriptionStatus;

const TABS: { id: PrescriptionTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'archived', label: 'Archived' },
];

export const PrescriptionsPage: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<PrescriptionTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);

  // Add form state
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<PrescriptionStatus>('active');
  const [prescribedBy, setPrescribedBy] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFrequency, setMedFrequency] = useState('');
  const [notes, setNotes] = useState('');
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPrescriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await medexApi.listPrescriptions({
        status: activeTab === 'all' ? undefined : activeTab,
        search: searchQuery || undefined,
      });
      setPrescriptions(data.prescriptions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load prescriptions.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(loadPrescriptions, 180);
    return () => window.clearTimeout(timer);
  }, [loadPrescriptions]);

  const resetForm = () => {
    setTitle('');
    setStatus('active');
    setPrescribedBy('');
    setIssuedDate('');
    setMedName('');
    setMedDosage('');
    setMedFrequency('');
    setNotes('');
    setFileNote(null);
    setFormOpen(false);
  };

  const handleFileUpload = async (file: File | null) => {
    setFileNote(null);
    if (!file) return;
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
    if (file.type.startsWith('text/') || /\.(txt|csv|md)$/i.test(file.name)) {
      const text = await file.text();
      setNotes(text.slice(0, 8000));
      setFileNote(`Extracted readable text from "${file.name}".`);
    } else {
      setFileNote(
        `Selected "${file.name}". Browser OCR is not enabled—please type or paste the readable prescription text below.`
      );
    }
  };

  const handleExplainPrescription = async (rx: Prescription) => {
    const hasText = Boolean(rx.notes?.trim());
    const hasMeds = rx.medications && rx.medications.length > 0;
    if (!hasText && !hasMeds) {
      setError('Add prescription text or at least one medication entry first.');
      return;
    }

    setExplainingId(rx._id);
    setError(null);
    setSuccess(null);

    try {
      const result = await medexApi.explainPrescriptionAi({
        prescriptionText: rx.notes || '',
        medications: rx.medications,
      });

      const updated = await medexApi.updatePrescription(rx._id, {
        aiExplanation: {
          status: 'completed',
          explanationText: result.explanation,
          model: result.model,
          generatedAt: new Date().toISOString(),
        },
      });

      setSelectedRx(updated.prescription);
      setAiDisclaimer(result.disclaimer);
      setPrescriptions((prev) =>
        prev.map((p) =>
          p._id === updated.prescription._id ? updated.prescription : p
        )
      );
      setSuccess('Gemini AI prescription explanation generated for this session.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to explain prescription.'
      );
    } finally {
      setExplainingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent, explainNow = false) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Prescription title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const medications = medName.trim()
        ? [
            {
              name: medName.trim(),
              dosage: medDosage.trim(),
              frequency: medFrequency.trim(),
            },
          ]
        : [];

      const created = await medexApi.createPrescription({
        title: title.trim(),
        status,
        prescribedBy: prescribedBy.trim(),
        issuedDate: issuedDate || null,
        medications,
        notes: notes.trim(),
      });

      resetForm();
      setSelectedRx(created.prescription);
      await loadPrescriptions();

      if (explainNow && (notes.trim() || medications.length > 0)) {
        await handleExplainPrescription(created.prescription);
      } else {
        setSuccess('Prescription saved to temporary session storage.');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save prescription.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    try {
      await medexApi.deletePrescription(id);
      if (selectedRx?._id === id) setSelectedRx(null);
      setSuccess('Prescription deleted.');
      await loadPrescriptions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete prescription.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        description="Upload or enter prescription text to clarify written medicine names, stated instructions, and clinical abbreviations with Gemini AI."
        badge={
          <Badge tone="neutral">
            {prescriptions.length}{' '}
            {prescriptions.length === 1 ? 'Entry' : 'Entries'}
          </Badge>
        }
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setFormOpen((v) => !v)}
          >
            Add Prescription
          </Button>
        }
      />

      <DocumentWorkspace category="prescription" />

      <div className="border-t border-surface-border pt-6">
        <h2 className="mb-4 text-[15px] font-semibold text-ink-primary">
          Structured Prescription Entries
        </h2>
      </div>

      {error && (
        <FeedbackBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}
      {success && (
        <FeedbackBanner
          tone="success"
          message={success}
          onDismiss={() => setSuccess(null)}
        />
      )}

      {formOpen && (
        <Card padding="md" className="border-brand-200">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">
              Add Prescription Entry
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close prescription form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={(e) => handleCreate(e, false)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Outpatient Prescription"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as PrescriptionStatus)
                  }
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Issued Date (optional)
                </label>
                <input
                  type="date"
                  value={issuedDate}
                  onChange={(e) => setIssuedDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Prescribed By (optional)
                </label>
                <input
                  type="text"
                  value={prescribedBy}
                  onChange={(e) => setPrescribedBy(e.target.value)}
                  placeholder="Optional"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Upload File (.txt, .csv, .md auto-extracted)
                </label>
                <input
                  type="file"
                  accept=".txt,.csv,.md,.pdf,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null)}
                  className="block w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-brand-800 hover:file:bg-brand-100"
                />
                {fileNote && (
                  <p className="mt-1 text-[11px] text-slate-500">{fileNote}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Medicine Name (optional)
                </label>
                <input
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="Exactly as written"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Dosage
                  </label>
                  <input
                    type="text"
                    value={medDosage}
                    onChange={(e) => setMedDosage(e.target.value)}
                    placeholder="As written"
                    className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Frequency
                  </label>
                  <input
                    type="text"
                    value={medFrequency}
                    onChange={(e) => setMedFrequency(e.target.value)}
                    placeholder="As written"
                    className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Prescription Text (as written — avoid sensitive personal identifiers)
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste written instructions, abbreviations (e.g., PO, BID, PRN), or unclear text to flag..."
                  className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={saving}
              >
                Save Only
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={
                  saving || !title.trim() || (!notes.trim() && !medName.trim())
                }
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={(e) => handleCreate(e, true)}
              >
                {saving ? 'Processing...' : 'Save & Explain with AI'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex rounded-xl border border-surface-border bg-white p-1 overflow-x-auto"
          role="tablist"
          aria-label="Prescription status filter"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search prescriptions..."
          className="w-full sm:max-w-xs"
        />
      </div>

      {/* Selected Prescription Detail + AI Explanation */}
      {selectedRx && (
        <Card padding="lg" className="border-brand-200 bg-white space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-surface-border/80 pb-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">
                  {selectedRx.title}
                </h2>
                <Badge tone="neutral">{selectedRx.status}</Badge>
                {selectedRx.aiExplanation?.status === 'completed' ? (
                  <Badge tone="brand">AI Explained</Badge>
                ) : (
                  <Badge tone="amber">Not Yet Explained</Badge>
                )}
              </div>
              {selectedRx.prescribedBy && (
                <p className="text-xs text-slate-500">
                  Prescribed by: {selectedRx.prescribedBy}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedRx(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close prescription details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedRx.medications.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recorded Items
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {selectedRx.medications.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-surface-border bg-surface-canvas p-3 text-[13px]"
                  >
                    <p className="font-semibold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-600">
                      {[m.dosage, m.frequency].filter(Boolean).join(' · ') ||
                        'Dosage/frequency not specified'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedRx.notes && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Supplied Prescription Text
              </h3>
              <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl border border-surface-border bg-surface-canvas p-3.5 font-sans text-[12.5px] leading-relaxed text-slate-700">
                {selectedRx.notes}
              </pre>
            </div>
          )}

          {selectedRx.aiExplanation?.explanationText ? (
            <div className="rounded-xl border border-brand-200/80 bg-brand-50/40 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Gemini AI Prescription Breakdown</span>
                </div>
                {selectedRx.aiExplanation.model && (
                  <span className="text-[11px] text-slate-500">
                    {selectedRx.aiExplanation.model}
                  </span>
                )}
              </div>
              <FormattedAiText text={selectedRx.aiExplanation.explanationText} />
              <p className="mt-4 border-t border-brand-200/60 pt-2.5 text-[11.5px] text-slate-500">
                {aiDisclaimer ??
                  'Educational explanation only. Never start, stop, or alter a prescribed medication without consulting your doctor or pharmacist.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-surface-canvas/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] text-slate-600">
                Generate a plain-language explanation of this prescription as written.
              </p>
              <Button
                variant="primary"
                size="sm"
                disabled={explainingId === selectedRx._id}
                leftIcon={
                  explainingId === selectedRx._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => handleExplainPrescription(selectedRx)}
              >
                {explainingId === selectedRx._id
                  ? 'Analyzing...'
                  : 'Explain with Gemini AI'}
              </Button>
            </div>
          )}
        </Card>
      )}

      {loading ? (
        <LoadingPanel label="Loading prescriptions..." />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No prescriptions yet"
          description="Upload or paste readable prescription text to get a clear Gemini AI breakdown of written instructions and abbreviations."
          action={
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setFormOpen(true)}
            >
              Add Prescription
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {prescriptions.map((rx) => (
            <Card key={rx._id} padding="md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-slate-900">
                      {rx.title}
                    </h3>
                    <Badge
                      tone={rx.status === 'active' ? 'brand' : 'neutral'}
                    >
                      {rx.status}
                    </Badge>
                    {rx.aiExplanation?.status === 'completed' && (
                      <Badge tone="brand">AI Explained</Badge>
                    )}
                  </div>
                  <p className="text-[12.5px] text-slate-500">
                    {rx.medications.length}{' '}
                    {rx.medications.length === 1 ? 'item' : 'items'}
                    {rx.prescribedBy ? ` · ${rx.prescribedBy}` : ''}
                    {rx.issuedDate
                      ? ` · Issued ${new Date(rx.issuedDate).toLocaleDateString()}`
                      : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setSelectedRx(rx)}
                  >
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                    onClick={() => handleDelete(rx._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
