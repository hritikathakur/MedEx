import { env } from '../../config/env.js';
import { AppError } from '../../utils/apiResponse.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 30000;

export function getGeminiClientStatus() {
  return {
    configured: env.gemini.enabled,
    model: env.gemini.model,
    stage: env.gemini.enabled ? 'ready' : 'api_key_missing',
  };
}

/**
 * Server-side Google Gemini REST client.
 * Never logs or exposes GEMINI_API_KEY in URLs, responses, or error messages.
 */
export async function generateGeminiText({
  systemInstruction,
  contents,
  temperature = 0.3,
  maxOutputTokens = 1024,
  responseMimeType,
}) {
  if (!env.gemini.enabled) {
    throw new AppError(
      'Gemini AI is not configured on the server. Set GEMINI_API_KEY in server/.env to enable AI features.',
      503
    );
  }

  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(
    env.gemini.model
  )}:generateContent`;

  const generationConfig = {
    temperature,
    maxOutputTokens,
  };
  if (responseMimeType) {
    generationConfig.responseMimeType = responseMimeType;
  }

  const body = {
    contents,
    generationConfig,
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.gemini.apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new AppError('Gemini AI request timed out. Please try again.', 504);
    }
    throw new AppError(
      'Unable to connect to the Gemini AI service right now.',
      503
    );
  } finally {
    clearTimeout(timeout);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new AppError(
        'Gemini AI rate limit exceeded. Please wait a moment and try again.',
        429
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        'Gemini AI authentication failed. Check server API key configuration.',
        502
      );
    }
    throw new AppError(
      data?.error?.message
        ? `Gemini AI request failed: ${data.error.message}`
        : `Gemini AI request failed with status ${response.status}`,
      502
    );
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!text) {
    throw new AppError(
      'Gemini AI returned an empty response. Please refine your input and try again.',
      502
    );
  }

  return {
    text,
    model: env.gemini.model,
    usage: data?.usageMetadata
      ? {
          promptTokens: data.usageMetadata.promptTokenCount ?? null,
          outputTokens: data.usageMetadata.candidatesTokenCount ?? null,
          totalTokens: data.usageMetadata.totalTokenCount ?? null,
        }
      : null,
  };
}
