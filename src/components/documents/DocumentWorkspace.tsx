import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  FileImage,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { FeedbackBanner } from '../ui/FeedbackBanner';
import { FormattedAiText } from '../ui/FormattedAiText';
import { medexApi } from '../../services/medexApi';
import type {
  DocumentCategory,
  ExtractedPrescriptionData,
  ExtractedReportData,
  UploadedDocument,
} from '../../types/api';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const ALLOWED_EXT = /\.(pdf|jpg|jpeg|png)$/i;

interface DocumentWorkspaceProps {
  category: DocumentCategory;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function flagTone(flag?: string) {
  if (flag === 'high' || flag === 'abnormal') return 'amber' as const;
  if (flag === 'low') return 'info' as const;
  if (flag === 'normal') return 'brand' as const;
  return 'neutral' as const;
}

export const DocumentWorkspace: React.FC<DocumentWorkspaceProps> = ({
  category,
}) => {
  const isReport = category === 'report';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Drag & upload state
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [replaceTarget, setReplaceTarget] = useState<UploadedDocument | null>(null);

  // Active selected document & private preview blob URL
  const [activeDoc, setActiveDoc] = useState<UploadedDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Rename state
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Consent & AI state
  const [aiConsent, setAiConsent] = useState(false);
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);

  const loadDocuments = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await medexApi.listDocuments(category);
      setDocuments(data.documents);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load uploaded documents.'
      );
    } finally {
      setLoadingList(false);
    }
  }, [category]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Clean up object URL when preview closes or unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const openPreview = async (doc: UploadedDocument) => {
    setActiveDoc(doc);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPreviewLoading(true);
    setError(null);
    try {
      const blob = await medexApi.fetchDocumentBlob(doc._id);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load document preview.'
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setActiveDoc(null);
  };

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type) || !ALLOWED_EXT.test(file.name)) {
      return 'Unsupported file format. Please upload a PDF (.pdf), JPEG (.jpg, .jpeg), or PNG (.png) file.';
    }
    if (file.size > MAX_BYTES) {
      return `File is too large (${formatSize(file.size)}). Maximum allowed size is 10 MB.`;
    }
    if (file.size === 0) {
      return 'The selected file is empty.';
    }
    return null;
  };

  const handleUploadFile = async (file: File, replacing?: UploadedDocument | null) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);
    setSuccess(null);

    try {
      const displayName = replacing
        ? replacing.displayName
        : file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

      const { document: uploaded } = await medexApi.uploadDocument(
        file,
        category,
        displayName,
        (pct) => setUploadProgress(pct)
      );

      if (replacing) {
        await medexApi.deleteDocument(replacing._id).catch(() => {});
        setReplaceTarget(null);
      }

      await loadDocuments();
      setSuccess(
        `"${uploaded.displayName}" uploaded privately to session memory.`
      );
      await openPreview(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUploadFile(file);
  };

  const handleRenameSubmit = async (id: string) => {
    if (!renameValue.trim()) return;
    setError(null);
    try {
      const { document: updated } = await medexApi.renameDocument(
        id,
        renameValue.trim()
      );
      setDocuments((prev) => prev.map((d) => (d._id === id ? updated : d)));
      if (activeDoc?._id === id) setActiveDoc(updated);
      setRenamingId(null);
      setSuccess('Document renamed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rename failed.');
    }
  };

  const handleDelete = async (doc: UploadedDocument) => {
    setError(null);
    setSuccess(null);
    try {
      await medexApi.deleteDocument(doc._id);
      setDocuments((prev) => prev.filter((d) => d._id !== doc._id));
      if (activeDoc?._id === doc._id) closePreview();
      setSuccess(`"${doc.displayName}" permanently deleted from this session.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExtract = async (doc: UploadedDocument) => {
    if (!aiConsent) {
      setError(
        'Please confirm consent below before sending this document to Gemini AI for text extraction.'
      );
      return;
    }

    setExtractingId(doc._id);
    setError(null);
    setSuccess(null);
    try {
      const { document: updated } = await medexApi.extractDocument(doc._id, true);
      setDocuments((prev) => prev.map((d) => (d._id === doc._id ? updated : d)));
      setActiveDoc(updated);
      setSuccess('Document contents extracted into a structured view.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to extract document text.'
      );
    } finally {
      setExtractingId(null);
    }
  };

  const handleExplain = async (doc: UploadedDocument) => {
    if (!aiConsent) {
      setError(
        'Please confirm consent below before requesting an AI explanation.'
      );
      return;
    }

    setExplainingId(doc._id);
    setError(null);
    setSuccess(null);
    try {
      const res = await medexApi.explainDocument(doc._id, true);
      setDocuments((prev) =>
        prev.map((d) => (d._id === doc._id ? res.document : d))
      );
      setActiveDoc(res.document);
      setDisclaimer(res.disclaimer);
      setSuccess('Plain-language Gemini AI explanation generated.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate AI explanation.'
      );
    } finally {
      setExplainingId(null);
    }
  };

  const reportData =
    isReport && activeDoc?.extractedData
      ? (activeDoc.extractedData as ExtractedReportData)
      : null;

  const rxData =
    !isReport && activeDoc?.extractedData
      ? (activeDoc.extractedData as ExtractedPrescriptionData)
      : null;

  return (
    <div className="space-y-5">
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

      {/* Drag-and-Drop Upload Area */}
      <Card
        padding="md"
        className={`border-2 border-dashed transition-colors ${
          dragging
            ? 'border-brand-700 bg-surface-mint/60'
            : 'border-surface-border bg-white hover:border-brand-300'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center py-5 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-mint text-brand-700">
            <UploadCloud className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <h3 className="text-[15px] font-semibold text-ink-primary">
            Upload {isReport ? 'Medical Report' : 'Prescription'} (PDF, JPG, PNG)
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-secondary">
            Drag and drop a file here or browse from your device. Maximum file size: 10 MB.
            Files are served privately via the backend (never stored in LocalStorage or public URLs).
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUploadFile(file);
            }}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && replaceTarget) handleUploadFile(file, replaceTarget);
            }}
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? 'Uploading...' : 'Browse Files'}
            </Button>
          </div>

          {uploading && (
            <div className="mt-4 w-full max-w-xs">
              <div className="mb-1 flex justify-between text-[11px] font-medium text-ink-secondary">
                <span>Uploading securely...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
                <div
                  className="h-full rounded-full bg-brand-700 transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Privacy & External AI Consent Bar */}
      <div className="flex items-start gap-3 rounded-xl border border-surface-border bg-surface-secondary/75 px-4 py-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
        <div className="flex-1 text-[12.5px] leading-relaxed text-ink-secondary">
          <p className="font-medium text-ink-primary">
            Prototype Privacy Notice & AI Consent
          </p>
          <p className="mt-0.5">
            Documents are stored temporarily in server memory and deleted when the server restarts.
            Extraction and explanation send the selected file or text to Google Gemini through the MedEx backend.
          </p>
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 font-medium text-ink-primary">
            <input
              type="checkbox"
              checked={aiConsent}
              onChange={(e) => setAiConsent(e.target.checked)}
              className="h-4 w-4 rounded border-surface-border text-brand-700 focus:ring-brand-500"
            />
            <span>
              I consent to sending uploaded documents to Gemini AI for educational extraction and explanation.
            </span>
          </label>
        </div>
      </div>

      {/* Uploaded Documents List */}
      {!loadingList && documents.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Uploaded {isReport ? 'Reports' : 'Prescriptions'} ({documents.length})
          </h3>
          {documents.map((doc) => {
            const isPdf = doc.mimeType === 'application/pdf';
            const isSelected = activeDoc?._id === doc._id;

            return (
              <Card
                key={doc._id}
                padding="sm"
                className={`transition-colors ${
                  isSelected ? 'border-brand-500 ring-1 ring-brand-500/20' : ''
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-bluegrey text-brand-700">
                      {isPdf ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <FileImage className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      {renamingId === doc._id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            className="h-8 rounded-lg border border-brand-300 px-2.5 text-sm text-ink-primary"
                          />
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Check className="h-3.5 w-3.5" />}
                            onClick={() => handleRenameSubmit(doc._id)}
                          >
                            Save
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setRenamingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <p className="truncate text-[14px] font-semibold text-ink-primary">
                          {doc.displayName}
                        </p>
                      )}
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-secondary">
                        <span>{formatSize(doc.sizeBytes)}</span>
                        <span>·</span>
                        <span>{new Date(doc.uploadedAt).toLocaleString()}</span>
                        <Badge
                          tone={
                            doc.status === 'extracted'
                              ? 'brand'
                              : doc.status === 'failed'
                              ? 'amber'
                              : 'neutral'
                          }
                        >
                          {doc.aiExplanation ? 'Explained' : doc.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => openPreview(doc)}
                    >
                      Open
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Rename document"
                      onClick={() => {
                        setRenamingId(doc._id);
                        setRenameValue(doc.displayName);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Replace file"
                      onClick={() => {
                        setReplaceTarget(doc);
                        replaceInputRef.current?.click();
                      }}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Delete document"
                      onClick={() => handleDelete(doc)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Active Document Preview + Structured Extraction + AI Explanation */}
      {activeDoc && (
        <Card padding="lg" className="border-brand-200 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-surface-border pb-4">
            <div>
              <h3 className="text-lg font-semibold text-ink-primary">
                {activeDoc.displayName}
              </h3>
              <p className="text-xs text-ink-secondary">
                {activeDoc.fileName} · {formatSize(activeDoc.sizeBytes)} · Uploaded{' '}
                {new Date(activeDoc.uploadedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={extractingId === activeDoc._id || !aiConsent}
                leftIcon={
                  extractingId === activeDoc._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => handleExtract(activeDoc)}
              >
                {extractingId === activeDoc._id
                  ? 'Extracting...'
                  : activeDoc.extractedData
                  ? 'Re-extract Text'
                  : 'Extract Contents'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={
                  explainingId === activeDoc._id ||
                  !activeDoc.extractedData ||
                  !aiConsent
                }
                leftIcon={
                  explainingId === activeDoc._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => handleExplain(activeDoc)}
              >
                {explainingId === activeDoc._id
                  ? 'Explaining...'
                  : isReport
                  ? 'Explain My Report'
                  : 'Explain Prescription'}
              </Button>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-secondary"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Private File Preview */}
            <div className="lg:col-span-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                Private Document Preview
              </p>
              <div className="overflow-hidden rounded-xl border border-surface-border bg-surface-bluegrey/60">
                {previewLoading ? (
                  <div className="flex h-72 items-center justify-center gap-2 text-sm text-ink-secondary">
                    <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
                    Loading preview...
                  </div>
                ) : previewUrl ? (
                  activeDoc.mimeType === 'application/pdf' ? (
                    <iframe
                      src={previewUrl}
                      title={activeDoc.displayName}
                      className="h-[420px] w-full bg-white"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt={activeDoc.displayName}
                      className="max-h-[420px] w-full object-contain bg-white"
                    />
                  )
                ) : (
                  <div className="flex h-48 items-center justify-center text-xs text-ink-secondary">
                    Preview unavailable
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Facts */}
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                Extracted Facts (Verify Against Original Document)
              </p>

              {!activeDoc.extractedData ? (
                <div className="rounded-xl border border-dashed border-surface-border bg-surface-secondary/50 p-6 text-center text-[13px] text-ink-secondary">
                  Consent to AI processing above, then click{' '}
                  <strong className="text-ink-primary">Extract Contents</strong>{' '}
                  to read text from this PDF or image (including scanned documents).
                </div>
              ) : reportData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                    <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                      <p className="text-ink-secondary">Patient</p>
                      <p className="mt-0.5 font-semibold text-ink-primary">
                        {reportData.patientDetails?.name || 'Not listed'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                      <p className="text-ink-secondary">Report Date</p>
                      <p className="mt-0.5 font-semibold text-ink-primary">
                        {reportData.reportDate || 'Not listed'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                      <p className="text-ink-secondary">Laboratory</p>
                      <p className="mt-0.5 font-semibold text-ink-primary">
                        {reportData.laboratoryName || 'Not listed'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                      <p className="text-ink-secondary">Type</p>
                      <p className="mt-0.5 font-semibold text-ink-primary">
                        {(reportData.documentType || 'document').replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  {reportData.tests && reportData.tests.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-surface-border">
                      <table className="min-w-full divide-y divide-surface-border text-left text-[12.5px]">
                        <thead className="bg-surface-secondary text-ink-secondary">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Test</th>
                            <th className="px-3 py-2 font-semibold">Value</th>
                            <th className="px-3 py-2 font-semibold">Ref Range</th>
                            <th className="px-3 py-2 font-semibold">Flag</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-border bg-white">
                          {reportData.tests.map((t, i) => (
                            <tr key={i}>
                              <td className="px-3 py-2 font-medium text-ink-primary">
                                {t.name}
                              </td>
                              <td className="px-3 py-2 text-ink-primary">
                                {[t.value, t.unit].filter(Boolean).join(' ') || '—'}
                              </td>
                              <td className="px-3 py-2 text-ink-secondary">
                                {t.referenceRange || '—'}
                              </td>
                              <td className="px-3 py-2">
                                <Badge tone={flagTone(t.flag)}>
                                  {t.flag || 'unspecified'}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {reportData.observations && reportData.observations.length > 0 && (
                    <div className="rounded-xl border border-surface-border bg-surface-canvas p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        Lab Observations
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[12.5px] text-ink-primary">
                        {reportData.observations.map((obs, i) => (
                          <li key={i}>{obs}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {reportData.unclearItems && reportData.unclearItems.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="h-4 w-4" />
                        Unclear or Unreadable Sections
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {reportData.unclearItems.map((u, i) => (
                          <li key={i}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                rxData && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                        <p className="text-ink-secondary">Prescription Date</p>
                        <p className="mt-0.5 font-semibold text-ink-primary">
                          {rxData.prescriptionDate || 'Not listed'}
                        </p>
                      </div>
                      <div className="rounded-lg border border-surface-border bg-surface-canvas p-2.5">
                        <p className="text-ink-secondary">Prescriber</p>
                        <p className="mt-0.5 font-semibold text-ink-primary">
                          {rxData.doctorName || 'Not listed'}
                        </p>
                      </div>
                    </div>

                    {rxData.medications && rxData.medications.length > 0 && (
                      <div className="space-y-2">
                        {rxData.medications.map((med, i) => (
                          <div
                            key={i}
                            className={`rounded-xl border p-3 ${
                              med.uncertain
                                ? 'border-amber-300 bg-amber-50/70'
                                : 'border-surface-border bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[13.5px] font-semibold text-ink-primary">
                                {med.name}
                              </p>
                              {med.uncertain && (
                                <Badge tone="amber">Uncertain — Verify</Badge>
                              )}
                            </div>
                            <p className="mt-1 text-[12.5px] text-ink-secondary">
                              {[
                                med.dosage && `Dosage: ${med.dosage}`,
                                med.frequency && `Frequency: ${med.frequency}`,
                                med.duration && `Duration: ${med.duration}`,
                                med.administration && `Use: ${med.administration}`,
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'Instructions not clearly specified'}
                            </p>
                            {med.uncertaintyNote && (
                              <p className="mt-1 text-[11.5px] text-amber-800">
                                {med.uncertaintyNote}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {rxData.doctorInstructions &&
                      rxData.doctorInstructions.length > 0 && (
                        <div className="rounded-xl border border-surface-border bg-surface-canvas p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                            Doctor&apos;s Instructions
                          </p>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-[12.5px] text-ink-primary">
                            {rxData.doctorInstructions.map((inst, i) => (
                              <li key={i}>{inst}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {rxData.unclearItems && rxData.unclearItems.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                        <p className="flex items-center gap-1.5 font-semibold">
                          <AlertTriangle className="h-4 w-4" />
                          Unclear Handwriting / Text — Verify with Pharmacist
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4">
                          {rxData.unclearItems.map((u, i) => (
                            <li key={i}>{u}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Separate AI Explanation Panel */}
          {activeDoc.aiExplanation && (
            <div className="rounded-xl border border-brand-200 bg-surface-mint/35 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                  <Sparkles className="h-4 w-4" />
                  <span>
                    AI-Generated Educational Explanation (Separate from Extracted Facts)
                  </span>
                </div>
                {activeDoc.aiModel && (
                  <span className="text-[11px] text-ink-secondary">
                    {activeDoc.aiModel}
                  </span>
                )}
              </div>
              <FormattedAiText
                text={activeDoc.aiExplanation}
                highlightFlags={isReport}
              />
              <p className="mt-4 border-t border-brand-200/70 pt-2.5 text-[11.5px] text-ink-secondary">
                {disclaimer ||
                  'General educational information only — not a diagnosis, treatment plan, or substitute for consulting a qualified doctor or pharmacist.'}
              </p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
