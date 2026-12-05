import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';

const GROQ_MODELS = [
  process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
];
const XAI_MODEL = process.env.GROK_MODEL || 'grok-3-mini';

function resolveProvider() {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const grokKey = process.env.GROK_API_KEY?.trim() || process.env.XAI_API_KEY?.trim();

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
 * Calls Groq (free tier models) or xAI Grok using an OpenAI-compatible chat completions API.
 * Automatically tries fallback models if a model is unavailable or rejects json_object mode.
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
    const useJsonFormat = jsonMode && !model.includes('gpt-oss');
    try {
      const payload = {
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
      };
      if (useJsonFormat) {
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
        return content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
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
