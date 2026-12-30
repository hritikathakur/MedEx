import React, { useCallback, useEffect, useState } from 'react';
import {
  ClipboardList,
  Edit3,
  Plus,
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
import { medexApi } from '../services/medexApi';
import type {
  HistoryEntryType,
  HistoryStatus,
  MedicalHistoryEntry,
} from '../types/api';

const TYPE_OPTIONS: { value: HistoryEntryType; label: string }[] = [
  { value: 'condition', label: 'Condition' },
  { value: 'allergy', label: 'Allergy' },
  { value: 'procedure', label: 'Procedure' },
  { value: 'immunization', label: 'Immunization' },
  { value: 'family_history', label: 'Family History' },
  { value: 'note', label: 'General Note' },
];

const STATUS_OPTIONS: { value: HistoryStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'monitoring', label: 'Monitoring' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'historical', label: 'Historical' },
];

const typeLabel = (value: HistoryEntryType) =>
  TYPE_OPTIONS.find((t) => t.value === value)?.label ?? value;

const statusTone = (status: HistoryStatus) => {
  if (status === 'active') return 'brand' as const;
  if (status === 'monitoring') return 'amber' as const;
  return 'neutral' as const;
};

export const MedicalHistoryPage: React.FC = () => {
  const [entries, setEntries] = useState<MedicalHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<HistoryEntryType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [entryType, setEntryType] = useState<HistoryEntryType>('note');
  const [status, setStatus] = useState<HistoryStatus>('active');
  const [recordedDate, setRecordedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await medexApi.listHistory({
        entryType: typeFilter === 'all' ? undefined : typeFilter,
        search: searchQuery || undefined,
      });
      setEntries(data.entries);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load medical history.'
      );
    } finally {
      setLoading(false);
    }
  }, [typeFilter, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(loadHistory, 180);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setEntryType('note');
    setStatus('active');
    setRecordedDate('');
    setNotes('');
    setFormOpen(false);
  };

  const openCreateForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (entry: MedicalHistoryEntry) => {
    setEditingId(entry._id);
    setTitle(entry.title);
    setEntryType(entry.entryType);
    setStatus(entry.status);
    setRecordedDate(entry.recordedDate ? entry.recordedDate.slice(0, 10) : '');
    setNotes(entry.notes || '');
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Entry title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        title: title.trim(),
        entryType,
        status,
        recordedDate: recordedDate || null,
        notes: notes.trim(),
      };

      if (editingId) {
        await medexApi.updateHistory(editingId, payload);
        setSuccess('Medical history entry updated.');
      } else {
        await medexApi.createHistory(payload);
        setSuccess('Medical history entry added (temporary session storage).');
      }

      resetForm();
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    try {
      await medexApi.deleteHistory(id);
      setSuccess('Medical history entry deleted.');
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete entry.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medical History"
        description="Track demo health history notes, conditions, allergies, procedures, and immunizations in temporary session storage."
        badge={
          <Badge tone="neutral">
            {entries.length} {entries.length === 1 ? 'Entry' : 'Entries'}
          </Badge>
        }
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreateForm}
          >
            Add Entry
          </Button>
        }
      />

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
              {editingId ? 'Edit History Entry' : 'New Medical History Entry'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="e.g., Demo follow-up note"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Type
                </label>
                <select
                  value={entryType}
                  onChange={(e) =>
                    setEntryType(e.target.value as HistoryEntryType)
                  }
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as HistoryStatus)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Date (optional)
                </label>
                <input
                  type="date"
                  value={recordedDate}
                  onChange={(e) => setRecordedDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Notes (demo only — avoid sensitive personal data)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional context..."
                  className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                  ? 'Update Entry'
                  : 'Save Entry'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search history entries..."
          className="w-full sm:max-w-xs"
        />
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              typeFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-surface-border bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            All
          </button>
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                typeFilter === opt.value
                  ? 'bg-slate-900 text-white'
                  : 'border border-surface-border bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingPanel label="Loading medical history..." />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No medical history entries yet"
          description="Add a non-sensitive demo entry to test full create, edit, and delete integration with the backend API."
          action={
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openCreateForm}
            >
              Add First Entry
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Card key={entry._id} padding="md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-slate-900">
                      {entry.title}
                    </h3>
                    <Badge tone="neutral">{typeLabel(entry.entryType)}</Badge>
                    <Badge tone={statusTone(entry.status)}>{entry.status}</Badge>
                  </div>
                  {entry.notes && (
                    <p className="text-[13px] leading-relaxed text-slate-600">
                      {entry.notes}
                    </p>
                  )}
                  <p className="text-[12px] text-slate-400">
                    {entry.recordedDate
                      ? `Recorded: ${new Date(entry.recordedDate).toLocaleDateString()}`
                      : `Added: ${new Date(entry.createdAt).toLocaleString()}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    onClick={() => openEditForm(entry)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                    onClick={() => handleDelete(entry._id)}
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
