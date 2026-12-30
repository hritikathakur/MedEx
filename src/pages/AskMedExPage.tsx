import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquareText,
  Paperclip,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FormattedAiText } from '../components/ui/FormattedAiText';
import { ASK_PROMPT_STARTERS } from '../data/sections';
import { medexApi } from '../services/medexApi';
import type { AiChatMessage } from '../types/api';

interface AskMedExPageProps {
  initialDraft?: string;
  onDraftConsumed?: () => void;
}

interface DisplayMessage extends AiChatMessage {
  id: string;
  disclaimer?: string;
  model?: string;
}

export const AskMedExPage: React.FC<AskMedExPageProps> = ({
  initialDraft,
  onDraftConsumed,
}) => {
  const [message, setMessage] = useState(initialDraft ?? '');
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{
    configured: boolean;
    model: string;
  } | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  const endOfChatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    medexApi
      .getAiStatus()
      .then((res) => {
        if (!active) return;
        setAiStatus({
          configured: res.ai.configured,
          model: res.ai.model,
        });
      })
      .catch(() => {
        if (!active) return;
        setAiStatus({ configured: false, model: '' });
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialDraft) {
      setMessage(initialDraft);
      setError(null);
      onDraftConsumed?.();
    }
  }, [initialDraft, onDraftConsumed]);

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || sending) return;

    const userMsg: DisplayMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const historyPayload: AiChatMessage[] = messages
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setMessage('');
    setError(null);
    setSending(true);

    try {
      const response = await medexApi.askAiChat({
        message: trimmed,
        history: historyPayload,
      });

      const assistantMsg: DisplayMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        disclaimer: response.disclaimer,
        model: response.model,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini AI. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ask MedEx"
        description="Ask plain-language questions about medical terminology, reports, prescriptions, nutrition, and general health concepts."
        badge={
          statusLoading ? (
            <Badge tone="neutral">Checking AI...</Badge>
          ) : aiStatus?.configured ? (
            <Badge tone="brand">Gemini AI Connected</Badge>
          ) : (
            <Badge tone="amber">AI Unavailable</Badge>
          )
        }
      />

      {/* Conversation shell */}
      <Card
        padding="none"
        className="flex min-h-[500px] flex-col overflow-hidden"
      >
        {/* Top bar inside workspace */}
        <div className="flex items-center justify-between border-b border-surface-border bg-surface-secondary/75 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-brand-700" />
            <span>
              {messages.length > 0 ? 'Active conversation' : 'New conversation'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {aiStatus?.configured && aiStatus.model && (
              <span className="hidden sm:inline text-[11.5px] text-slate-400">
                {aiStatus.model}
              </span>
            )}
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-slate-500 hover:bg-white hover:text-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                New chat
              </button>
            )}
          </div>
        </div>

        {/* Conversation body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C8DCF0] bg-pastel-blue text-accent-blue shadow-sm">
                <MessageSquareText className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <h2 className="text-lg font-semibold text-ink-primary">
                How can MedEx help you understand your health?
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-secondary">
                Choose a starting prompt below or ask your own question. Powered
                by Google Gemini for general educational explanations.
              </p>

              <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ASK_PROMPT_STARTERS.map((starter, idx) => {
                  const tint = [
                    'bg-pastel-blue/55 border-[#C8DCF0] hover:bg-pastel-blue/85',
                    'bg-pastel-lavender/60 border-[#DDD2F0] hover:bg-pastel-lavender/90',
                    'bg-pastel-yellow/65 border-[#E9DFBE] hover:bg-pastel-yellow/95',
                    'bg-pastel-mint/65 border-[#C2DFD9] hover:bg-pastel-mint/95',
                  ][idx % 4];
                  return (
                    <button
                      key={starter.label}
                      type="button"
                      onClick={() => {
                        setMessage(starter.prompt);
                        setError(null);
                      }}
                      className={`rounded-xl border p-3.5 text-left transition-all duration-150 hover:shadow-sm ${tint}`}
                    >
                      <p className="text-[13px] font-semibold text-ink-primary">
                        {starter.label}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-ink-secondary">
                        {starter.prompt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'border border-surface-border bg-surface-bluegrey/65 text-ink-primary'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <FormattedAiText text={msg.content} />
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                    {msg.disclaimer && (
                      <p className="mt-2.5 border-t border-surface-border/70 pt-2 text-[11px] leading-relaxed text-slate-500">
                        {msg.disclaimer}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-surface-border bg-surface-canvas/70 px-4 py-3 text-[13px] text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={endOfChatRef} />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mx-auto mt-4 flex max-w-3xl items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-[12.5px] text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-surface-border bg-white p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 rounded-xl border border-surface-border bg-surface-canvas/50 p-2.5 focus-within:border-brand-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500/15 transition-all">
            <textarea
              rows={2}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={handleKeyDown}
              disabled={sending}
              placeholder="Ask a question about a medical concept, report, prescription, or nutrient..."
              aria-label="Message input"
              className="w-full resize-none bg-transparent px-1.5 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled
                title="Report attachments are planned for a future update"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 cursor-not-allowed"
              >
                <Paperclip className="h-3.5 w-3.5" />
                Attach report (soon)
              </button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!message.trim() || sending}
                rightIcon={
                  sending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )
                }
              >
                {sending ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </div>
          <p className="mt-2.5 text-center text-[11.5px] text-slate-400">
            MedEx is designed to support understanding, not diagnosis or emergency care.
          </p>
        </form>
      </Card>
    </div>
  );
};
