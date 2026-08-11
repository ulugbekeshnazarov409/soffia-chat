import { secureGet, secureSet } from '@/services/secure';
import type { AIChatMessage, AIConfig, ModelKey } from '@/types';
import { SYSTEM_PROMPTS } from '@/constants/models';

export const DEFAULT_BASE_URL = 'https://api.openai.com/v1';
export const DEFAULT_MODELS: AIConfig['models'] = {
  standard: 'gpt-4o-mini',
  academic: 'gpt-4o-mini',
  pro: 'gpt-4o',
};

export async function loadAIConfig(): Promise<AIConfig> {
  const [apiKey, baseUrl, modelsRaw] = await Promise.all([
    secureGet('aiApiKey'),
    secureGet('aiBaseUrl'),
    secureGet('aiModels'),
  ]);
  let models = DEFAULT_MODELS;
  if (modelsRaw) {
    try {
      models = { ...DEFAULT_MODELS, ...(JSON.parse(modelsRaw) as Partial<AIConfig['models']>) };
    } catch {
      // keep defaults
    }
  }
  return {
    apiKey: apiKey ?? '',
    baseUrl: baseUrl?.trim() ? baseUrl.trim().replace(/\/$/, '') : DEFAULT_BASE_URL,
    models,
  };
}

export async function saveAIConfig(config: AIConfig): Promise<void> {
  await Promise.all([
    secureSet('aiApiKey', config.apiKey.trim()),
    secureSet('aiBaseUrl', config.baseUrl.trim() || DEFAULT_BASE_URL),
    secureSet('aiModels', JSON.stringify(config.models)),
  ]);
}

export function isConfigured(config: AIConfig): boolean {
  return config.apiKey.trim().length > 0;
}

export function resolveModel(config: AIConfig, key: ModelKey): string {
  const value = config.models[key]?.trim();
  if (value) return value;
  return config.models.standard?.trim() || DEFAULT_MODELS.standard;
}

export interface StreamOptions {
  config: AIConfig;
  model: ModelKey;
  history: AIChatMessage[];
  onDelta: (fullText: string) => void;
  signal?: AbortSignal;
}

export class AIServiceError extends Error {
  constructor(
    message: string,
    readonly kind: 'network' | 'auth' | 'timeout' | 'api' = 'api',
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

function parseSSEChunk(raw: string): { text: string; done: boolean } {
  let text = '';
  let done = false;
  const lines = raw.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const payload = trimmed.slice(5).trim();
    if (payload === '[DONE]') {
      done = true;
      continue;
    }
    try {
      const json = JSON.parse(payload) as {
        choices?: { delta?: { content?: string } }[];
      };
      const delta = json.choices?.[0]?.delta?.content;
      if (delta) text += delta;
    } catch {
      // partial JSON line — ignore, next chunk will include more data
    }
  }
  return { text, done };
}

export function streamChatCompletion(options: StreamOptions): Promise<string> {
  const { config, model, history, signal } = options;
  const url = `${config.baseUrl}/chat/completions`;
  const body = JSON.stringify({
    model: resolveModel(config, model),
    stream: true,
    messages: [{ role: 'system', content: SYSTEM_PROMPTS[model] }, ...history],
  });

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('Accept', 'text/event-stream');
    xhr.setRequestHeader('Authorization', `Bearer ${config.apiKey.trim()}`);

    let processedIndex = 0;
    let accumulated = '';
    let settled = false;

    const settle = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };

    const abortHandler = () => {
      xhr.abort();
      settle(() => reject(new AIServiceError('aborted', 'network')));
    };
    if (signal) {
      if (signal.aborted) {
        abortHandler();
        return;
      }
      signal.addEventListener('abort', abortHandler);
    }

    xhr.onprogress = () => {
      const fresh = xhr.responseText.slice(processedIndex);
      processedIndex = xhr.responseText.length;
      if (!fresh) return;
      const { text } = parseSSEChunk(fresh);
      if (text) {
        accumulated += text;
        options.onDelta(accumulated);
      }
    };

    xhr.onload = () => {
      if (signal) signal.removeEventListener('abort', abortHandler);
      if (xhr.status >= 200 && xhr.status < 300) {
        const fresh = xhr.responseText.slice(processedIndex);
        if (fresh) {
          const { text } = parseSSEChunk(fresh);
          if (text) {
            accumulated += text;
            options.onDelta(accumulated);
          }
        }
        settle(() => resolve(accumulated));
        return;
      }
      let message = `HTTP ${xhr.status}`;
      try {
        const parsed = JSON.parse(xhr.responseText) as { error?: { message?: string } };
        if (parsed.error?.message) message = parsed.error.message;
      } catch {
        // keep default message
      }
      const kind = xhr.status === 401 || xhr.status === 403 ? 'auth' : 'api';
      settle(() => reject(new AIServiceError(message, kind)));
    };

    xhr.onerror = () => {
      if (signal) signal.removeEventListener('abort', abortHandler);
      settle(() => reject(new AIServiceError('network', 'network')));
    };

    xhr.ontimeout = () => {
      if (signal) signal.removeEventListener('abort', abortHandler);
      settle(() => reject(new AIServiceError('timeout', 'timeout')));
    };

    xhr.send(body);
  });
}
