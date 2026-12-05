import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';

const GROQ_MODELS = [
  process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
];
const XAI_MODEL = process.env.GROK_MODEL || 'grok-3-mini';

function resolveProvider() {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const grokKey = process.env.GROK_API_KEY?.trim() || process.env.XAI_API_KEY?.trim();

  // Prefer explicit GROQ_API_KEY if present; auto-detect xai- vs gsk_ keys
  const rawKey = groqKey || grokKey || '';
  if (!rawKey) return null;

  if (rawKey.startsWith('xai-') || (!groqKey && grokKey && !rawKey.startsWith('gsk_'))) {
    return {
      provider: 'xai',
      apiKey: rawKey,
      url: XAI_API_URL,
      models: [XAI_MODEL],
    };
  }

  return {
    provider: 'groq',
    apiKey: rawKey,
    url: GROQ_API_URL,
    models: GROQ_MODELS,
  };
}

export function hasAIConfigured() {
  return Boolean(resolveProvider());
}

/**
 * Calls Groq (free tier Llama models) or xAI Grok using an OpenAI-compatible chat completions API.
 * Automatically tries fallback model if the primary model fails or hits a model limit.
 */
export async function callAI({
  messages,
  temperature = 0.7,
  maxTokens = 1024,
  jsonMode = false,
  timeout = 18000,
}) {
  const config = resolveProvider();
  if (!config) {
    throw new Error('No GROQ_API_KEY or GROK_API_KEY configured');
  }

  let lastError = null;
  for (const model of config.models) {
    try {
      const payload = {
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
      };
      if (jsonMode) {
        payload.response_format = { type: 'json_object' };
      }

      const response = await axios.post(config.url, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        timeout,
      });

      const content = response.data?.choices?.[0]?.message?.content;
      if (content && content.trim()) {
        return content.trim();
      }
    } catch (err) {
      lastError = err;
      console.warn(
        `[${config.provider.toUpperCase()} AI] Model ${model} failed:`,
        err.response?.data?.error?.message || err.message
      );
    }
  }

  throw lastError || new Error('AI request failed');
}

/**
 * Calls the configured AI model and parses a JSON object from the response.
 */
export async function callAIJson(options) {
  const raw = await callAI({ ...options, jsonMode: true });
  // Strip optional markdown code fences if returned
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI did not return valid JSON');
  }
}
