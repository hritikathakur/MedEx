import React, { useEffect, useState } from 'react';
import { Bell, Globe, Shield, User } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FeedbackBanner, LoadingPanel } from '../components/ui/FeedbackBanner';
import { medexApi } from '../services/medexApi';

export const SettingsPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [language, setLanguage] = useState('en');
  const [reportAlerts, setReportAlerts] = useState(false);
  const [reminderAlerts, setReminderAlerts] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const { user } = await medexApi.getProfile();
        if (!active) return;
        setFullName(user.fullName || '');
        setEmail(user.email || '');
        setPhone(user.profile?.phone || '');
        setUnitSystem(user.profile?.preferredUnits || 'metric');
        setLanguage(user.profile?.preferredLanguage || 'en');
        setReportAlerts(Boolean(user.profile?.notifications?.reportAlerts));
        setReminderAlerts(Boolean(user.profile?.notifications?.reminderAlerts));
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load demo profile from the backend.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const { user } = await medexApi.updateProfile({
        fullName: fullName.trim(),
        profile: {
          phone: phone.trim(),
          preferredUnits: unitSystem,
          preferredLanguage: language,
          notifications: {
            reportAlerts,
            reminderAlerts,
          },
        },
      });
      setFullName(user.fullName);
      setPhone(user.profile?.phone || '');
      setUnitSystem(user.profile?.preferredUnits || 'metric');
      setSuccess(
        'Profile saved to the MedEx backend (temporary in-memory session storage).'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Settings"
        description="Manage the demo user profile and preferences connected to the MedEx Express backend."
        badge={<Badge tone="brand">Connected · Demo Profile</Badge>}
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

      {loading ? (
        <LoadingPanel label="Loading demo profile..." />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Profile Card */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center gap-3 border-b border-surface-border/80 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-slate-600">
                <User className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Demo Profile Information
                </h2>
                <p className="text-xs text-slate-500">
                  Changes persist for the current server session and reset when the backend restarts.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="full-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Demo User"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Email Address (read-only demo account)
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  disabled
                  className="h-10 w-full rounded-xl border border-surface-border bg-surface-canvas px-3.5 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2 sm:max-w-sm">
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Phone (optional demo field)
                </label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Optional"
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
            </div>
          </Card>

          {/* Regional & Measurement Preferences */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center gap-3 border-b border-surface-border/80 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-slate-600">
                <Globe className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Units & Language
                </h2>
                <p className="text-xs text-slate-500">
                  Preferred format for lab reference units and explanations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <span className="mb-2 block text-xs font-medium text-slate-700">
                  Measurement System
                </span>
                <div className="inline-flex w-full rounded-xl border border-surface-border bg-surface-canvas p-1">
                  {(['metric', 'imperial'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setUnitSystem(unit)}
                      className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-colors ${
                        unitSystem === unit
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {unit === 'metric' ? 'Metric (SI)' : 'Imperial (US)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="language-select"
                  className="mb-2 block text-xs font-medium text-slate-700"
                >
                  Preferred Language
                </label>
                <select
                  id="language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                >
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Notifications */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-3 border-b border-surface-border/80 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-slate-600">
                <Bell className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Notifications
                </h2>
                <p className="text-xs text-slate-500">
                  Saved to the demo user profile in the backend.
                </p>
              </div>
            </div>

            <div className="divide-y divide-surface-border/70">
              {[
                {
                  id: 'report-alerts',
                  title: 'Report Summary Ready',
                  description:
                    'Preference for notifications when uploaded documents finish processing.',
                  checked: reportAlerts,
                  onChange: () => setReportAlerts((v) => !v),
                },
                {
                  id: 'reminder-alerts',
                  title: 'Prescription Reminders',
                  description:
                    'Optional preference for scheduled prescription follow-ups.',
                  checked: reminderAlerts,
                  onChange: () => setReminderAlerts((v) => !v),
                },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
                >
                  <div>
                    <p className="text-[13.5px] font-medium text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.checked}
                    aria-label={item.title}
                    onClick={item.onChange}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      item.checked ? 'bg-brand-700' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                        item.checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {/* Privacy Notice */}
          <Card padding="md" className="bg-surface-canvas/80">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
              <div>
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Temporary Prototype Storage
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">
                  This hackathon prototype uses temporary in-memory storage on the
                  Express backend. Data resets whenever the server restarts. Do not
                  enter real sensitive medical information.
                </p>
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
