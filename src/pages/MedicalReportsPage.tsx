import React, { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  FileText,
  Filter,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SearchInput } from '../components/ui/SearchInput';
import { EmptyState } from '../components/ui/EmptyState';
import { FeedbackBanner, LoadingPanel } from '../components/ui/FeedbackBanner';
import { FormattedAiText } from '../components/ui/FormattedAiText';
import { DocumentWorkspace } from '../components/documents/DocumentWorkspace';
import { medexApi } from '../services/medexApi';
import type { MedicalReport, ReportCategory } from '../types/api';

const REPORT_FILTERS: { id: ReportCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'lab_panel', label: 'Lab Panels' },
  { id: 'imaging', label: 'Imaging' },
  { id: 'discharge_summary', label: 'Discharge Summaries' },
  { id: 'pathology', label: 'Pathology' },
  { id: 'other', label: 'Other' },
];

const categoryLabel = (cat: ReportCategory) =>
  REPORT_FILTERS.find((f) => f.id === cat)?.label ?? cat;

function detectExplicitFlags(text: string): { high: string[]; low: string[] } {
  const high: string[] = [];
  const low: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/\b(high|elevated)\b/i.test(trimmed)) high.push(trimmed);
    else if (/\b(low|decreased)\b/i.test(trimmed)) low.push(trimmed);
  }
  return { high: high.slice(0, 6), low: low.slice(0, 6) };
}

export const MedicalReportsPage: React.FC = () => {
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ReportCategory | 'all'>('all');
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(null);
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);

  // Add / Upload report form state
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory>('lab_panel');
  const [reportDate, setReportDate] = useState('');
  const [providerName, setProviderName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileExtractNote, setFileExtractNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await medexApi.listReports({
        category: activeFilter === 'all' ? undefined : activeFilter,
        search: searchQuery || undefined,
      });
      setReports(data.reports);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load medical reports.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(loadReports, 180);
    return () => window.clearTimeout(timer);
  }, [loadReports]);

  const resetForm = () => {
    setTitle('');
    setCategory('lab_panel');
    setReportDate('');
    setProviderName('');
    setNotes('');
    setSelectedFile(null);
    setFileExtractNote(null);
    setFormOpen(false);
  };

  const handleFileChange = async (file: File | null) => {
    setSelectedFile(file);
    setFileExtractNote(null);
    if (!file) return;

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }

    const isTextLike =
      file.type.startsWith('text/') ||
      /\.(txt|csv|md|json)$/i.test(file.name);

    if (isTextLike) {
      try {
        const text = await file.text();
        setNotes(text.slice(0, 12000));
        setFileExtractNote(
          `Extracted readable text from "${file.name}". Review before explaining.`
        );
      } catch {
        setFileExtractNote(
          'Could not read text from this file. Please paste the report text below.'
        );
      }
    } else {
      setFileExtractNote(
        `Attached metadata for "${file.name}". Browser-side OCR/PDF parsing is not enabled—please paste the readable report text below for Gemini AI explanation.`
      );
    }
  };

  const handleExplainReport = async (report: MedicalReport) => {
    const reportText = report.notes?.trim();
    if (!reportText) {
      setError(
        'This report has no readable text to analyze. Add or paste report text first.'
      );
      return;
    }

    setExplainingId(report._id);
    setError(null);
    setSuccess(null);

    try {
      const result = await medexApi.explainReportAi({
        reportText,
        title: report.title,
        category: categoryLabel(report.category),
      });

      const updated = await medexApi.updateReport(report._id, {
        aiAnalysis: {
          status: 'completed',
          summaryText: result.explanation,
          model: result.model,
          generatedAt: new Date().toISOString(),
        },
      });

      setSelectedReport(updated.report);
      setAiDisclaimer(result.disclaimer);
      setReports((prev) =>
        prev.map((r) => (r._id === updated.report._id ? updated.report : r))
      );
      setSuccess('Gemini AI explanation generated and saved for this session.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate report explanation.'
      );
    } finally {
      setExplainingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent, explainNow = false) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Report title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const created = await medexApi.createReport({
        title: title.trim(),
        category,
        reportDate: reportDate || null,
        providerName: providerName.trim(),
        notes: notes.trim(),
        documentMeta: selectedFile
          ? {
              fileName: selectedFile.name,
              mimeType: selectedFile.type || 'application/octet-stream',
              sizeBytes: selectedFile.size,
            }
          : {},
      });

      resetForm();
      setSelectedReport(created.report);
      await loadReports();

      if (explainNow && created.report.notes?.trim()) {
        await handleExplainReport(created.report);
      } else {
        setSuccess('Report saved to temporary session storage.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save report.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    try {
      await medexApi.deleteReport(id);
      if (selectedReport?._id === id) setSelectedReport(null);
      setSuccess('Medical report deleted.');
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete report.');
    }
  };

  const selectedFlags = selectedReport?.notes
    ? detectExplicitFlags(selectedReport.notes)
    : { high: [], low: [] };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medical Reports"
        description="Upload or paste medical report text to receive a plain-language Gemini AI breakdown of terminology, reported values, and explicit High/Low flags."
        badge={
          <Badge tone="neutral">
            {reports.length} {reports.length === 1 ? 'Report' : 'Reports'}
          </Badge>
        }
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Upload className="h-4 w-4" />}
            onClick={() => setFormOpen((v) => !v)}
          >
            Add Report
          </Button>
        }
      />

      <DocumentWorkspace category="report" />

      <div className="border-t border-surface-border pt-6">
        <h2 className="mb-4 text-[15px] font-semibold text-ink-primary">
          Text-Based Report Entries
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
              Upload or Enter Report Text
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close report form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={(e) => handleCreate(e, false)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Report Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Routine CBC Lab Panel"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                >
                  {REPORT_FILTERS.filter((f) => f.id !== 'all').map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Report Date (optional)
                </label>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Provider / Lab (optional)
                </label>
                <input
                  type="text"
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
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
                  accept=".txt,.csv,.md,.json,.pdf,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="block w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-brand-800 hover:file:bg-brand-100"
                />
                {fileExtractNote && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    {fileExtractNote}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Readable Report Text (do not include sensitive personal identifiers)
                </label>
                <textarea
                  rows={5}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste lab test names, reported values, reference ranges, and any High/Low flags..."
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
                disabled={saving || !notes.trim() || !title.trim()}
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={(e) => handleCreate(e, true)}
              >
                {saving ? 'Processing...' : 'Save & Explain with AI'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search reports by title..."
          className="w-full sm:max-w-sm"
        />
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="mr-1 h-4 w-4 shrink-0 text-slate-400" />
          {REPORT_FILTERS.map((filter) => {
            const selected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-surface-border hover:bg-slate-50'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Report Detail & AI Breakdown */}
      {selectedReport && (
        <Card padding="lg" className="border-brand-200 bg-white space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-surface-border/80 pb-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">
                  {selectedReport.title}
                </h2>
                <Badge tone="neutral">
                  {categoryLabel(selectedReport.category)}
                </Badge>
                {selectedReport.aiAnalysis?.status === 'completed' ? (
                  <Badge tone="brand">AI Explained</Badge>
                ) : (
                  <Badge tone="amber">Not Yet Explained</Badge>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {selectedReport.providerName
                  ? `Provider: ${selectedReport.providerName} · `
                  : ''}
                {selectedReport.documentMeta?.fileName
                  ? `File: ${selectedReport.documentMeta.fileName} · `
                  : ''}
                Saved {new Date(selectedReport.createdAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedReport(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close report details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Explicit High / Low Highlights found directly in supplied text */}
          {(selectedFlags.high.length > 0 || selectedFlags.low.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {selectedFlags.high.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                    Lines Marked High / Elevated
                  </p>
                  <ul className="space-y-1 text-[12.5px] text-amber-950">
                    {selectedFlags.high.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedFlags.low.length > 0 && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-800">
                    Lines Marked Low / Decreased
                  </p>
                  <ul className="space-y-1 text-[12.5px] text-sky-950">
                    {selectedFlags.low.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {selectedReport.notes && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Supplied Report Text
              </h3>
              <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-surface-border bg-surface-canvas p-3.5 font-sans text-[12.5px] leading-relaxed text-slate-700">
                {selectedReport.notes}
              </pre>
            </div>
          )}

          {/* AI Explanation section */}
          {selectedReport.aiAnalysis?.summaryText ? (
            <div className="rounded-xl border border-brand-200/80 bg-brand-50/40 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Gemini AI Educational Explanation</span>
                </div>
                {selectedReport.aiAnalysis.model && (
                  <span className="text-[11px] text-slate-500">
                    {selectedReport.aiAnalysis.model}
                  </span>
                )}
              </div>
              <FormattedAiText
                text={selectedReport.aiAnalysis.summaryText}
                highlightFlags
              />
              <p className="mt-4 border-t border-brand-200/60 pt-2.5 text-[11.5px] text-slate-500">
                {aiDisclaimer ??
                  'This explanation is for general educational understanding only and is not a diagnosis or medical advice. Review your report with a qualified clinician.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-surface-canvas/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] text-slate-600">
                Ready to generate a plain-language summary of this report using
                Gemini AI.
              </p>
              <Button
                variant="primary"
                size="sm"
                disabled={
                  explainingId === selectedReport._id ||
                  !selectedReport.notes?.trim()
                }
                leftIcon={
                  explainingId === selectedReport._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => handleExplainReport(selectedReport)}
              >
                {explainingId === selectedReport._id
                  ? 'Analyzing...'
                  : 'Explain with Gemini AI'}
              </Button>
            </div>
          )}
        </Card>
      )}

      {loading ? (
        <LoadingPanel label="Loading medical reports..." />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No medical reports yet"
          description={
            searchQuery || activeFilter !== 'all'
              ? 'No reports match your current filter criteria.'
              : 'Upload a text report or paste readable lab results to receive a structured Gemini AI explanation.'
          }
          action={
            <Button
              variant="primary"
              size="md"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => setFormOpen(true)}
            >
              Add Your First Report
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report._id} padding="md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-slate-900">
                      {report.title}
                    </h3>
                    <Badge tone="neutral">
                      {categoryLabel(report.category)}
                    </Badge>
                    {report.aiAnalysis?.status === 'completed' && (
                      <Badge tone="brand">AI Explained</Badge>
                    )}
                  </div>
                  <p className="text-[12.5px] text-slate-500">
                    {report.reportDate
                      ? `Report date: ${new Date(report.reportDate).toLocaleDateString()}`
                      : `Added: ${new Date(report.createdAt).toLocaleString()}`}
                    {report.providerName ? ` · ${report.providerName}` : ''}
                    {report.documentMeta?.fileName
                      ? ` · ${report.documentMeta.fileName}`
                      : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setSelectedReport(report)}
                  >
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                    onClick={() => handleDelete(report._id)}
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
