import api from '../api/client';

export type AiProviderId =
  | 'auto'
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'mistral'
  | 'cloudflare';

export interface AiProviderConfig {
  activeProvider: AiProviderId;
  selectedModels: Partial<Record<Exclude<AiProviderId, 'auto'>, string>>;
  geminiKey: string;
  groqKey: string;
  openrouterKey: string;
  mistralKey: string;
  cloudflareToken: string;
  cloudflareAccountId: string;
  elevenLabsKey: string;
  elevenVoiceId: string;
  sarvamKey: string;
  deepgramKey: string;
}

export interface ProviderMetadata {
  id: Exclude<AiProviderId, 'auto'>;
  label: string;
  shortLabel: string;
  badge: string;
  placeholder: string;
  helpUrl: string;
  helpHint: string;
  models: Array<{ id: string; label: string }>;
}

export const AI_PROVIDERS: ProviderMetadata[] = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    shortLabel: 'Gemini',
    badge: 'Audio + Vision',
    placeholder: 'AIzaSy...',
    helpUrl: 'https://aistudio.google.com/apikey',
    helpHint: 'Free key at Google AI Studio · Supports direct spoken audio listening',
    models: [
      { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite' },
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq (+ Whisper Voice)',
    shortLabel: 'Groq',
    badge: 'Sub-300ms + STT',
    placeholder: 'gsk_...',
    helpUrl: 'https://console.groq.com/keys',
    helpHint: 'Free key at console.groq.com · Includes fast Whisper voice recognition',
    models: [
      { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (Free Production)' },
      { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Ultra Fast)' },
      { id: 'meta-llama/llama-4-scout-17b-16e-instruct', label: 'Llama 4 Scout 17B' },
    ],
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (Free Only)',
    shortLabel: 'OpenRouter Free',
    badge: ':free models only',
    placeholder: 'sk-or-v1-...',
    helpUrl: 'https://openrouter.ai/keys',
    helpHint: 'Uses strictly :free models automatically (zero credit spend)',
    models: [
      { id: 'openrouter/free', label: 'OpenRouter Free Auto-Router (:free)' },
      { id: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning (:free)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B (:free)' },
      { id: 'mistralai/mistral-small-3.1-24b-instruct:free', label: 'Mistral Small 3.1 24B (:free)' },
    ],
  },
  {
    id: 'mistral',
    label: 'Mistral AI (Free Tier)',
    shortLabel: 'Mistral',
    badge: 'Experiment Tier',
    placeholder: 'mstrl_...',
    helpUrl: 'https://console.mistral.ai/api-keys',
    helpHint: 'Requires Free Experiment plan active under Billing at console.mistral.ai',
    models: [
      { id: 'mistral-small-latest', label: 'Mistral Small Latest' },
      { id: 'open-mistral-nemo', label: 'Open Mistral Nemo' },
      { id: 'codestral-latest', label: 'Codestral Latest' },
    ],
  },
  {
    id: 'cloudflare',
    label: 'Cloudflare Workers AI',
    shortLabel: 'Cloudflare',
    badge: '10k Neurons/day Free',
    placeholder: 'Workers AI Token (or AccountID:Token)',
    helpUrl: 'https://dash.cloudflare.com/',
    helpHint: 'Paste Account ID + API Token (or accountId:token)',
    models: [
      { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', label: 'Llama 3.3 70B FP8 Fast' },
      { id: '@cf/meta/llama-3.1-8b-instruct-fast', label: 'Llama 3.1 8B Fast' },
      { id: '@cf/qwen/qwen2.5-coder-32b-instruct', label: 'Qwen 2.5 Coder 32B' },
    ],
  },
];

const CONFIG_STORAGE_KEY = 'skillportal_ai_provider_config';

export function detectProviderFromKey(rawKey: string): Exclude<AiProviderId, 'auto'> | null {
  const k = rawKey.trim();
  if (!k) return null;
  if (/^AIza[A-Za-z0-9_-]{8,}/.test(k)) return 'gemini';
  if (/^gsk_[A-Za-z0-9_-]{8,}/.test(k)) return 'groq';
  if (/^sk-or-/i.test(k)) return 'openrouter';
  if (/^mstrl_/i.test(k)) return 'mistral';
  if (/^[a-f0-9]{32}[:\s]+\S{15,}/i.test(k)) return 'cloudflare';
  if (/^[A-Za-z0-9]{32}$/.test(k)) return 'mistral';
  if (/^[A-Za-z0-9_-]{38,44}$/.test(k)) return 'cloudflare';
  return null;
}

export function getActiveKeyForConfig(cfg: AiProviderConfig): string {
  if (cfg.activeProvider === 'gemini') return cfg.geminiKey;
  if (cfg.activeProvider === 'groq') return cfg.groqKey;
  if (cfg.activeProvider === 'openrouter') return cfg.openrouterKey;
  if (cfg.activeProvider === 'mistral') return cfg.mistralKey;
  if (cfg.activeProvider === 'cloudflare') return cfg.cloudflareToken;
  return (
    cfg.geminiKey ||
    cfg.groqKey ||
    cfg.openrouterKey ||
    cfg.mistralKey ||
    cfg.cloudflareToken ||
    ''
  );
}

export function buildConfigFromSingleKey(
  rawInput: string,
  prev: AiProviderConfig,
  overrideProvider?: Exclude<AiProviderId, 'auto'> | null,
  cfAccountIdInput?: string
): { provider: Exclude<AiProviderId, 'auto'> | null; config: AiProviderConfig } {
  const trimmed = rawInput.trim();
  const next: AiProviderConfig = {
    ...prev,
    selectedModels: { ...prev.selectedModels },
  };

  if (!trimmed) {
    return { provider: null, config: next };
  }

  let parsedToken = trimmed;
  let parsedCfAccount = (cfAccountIdInput || prev.cloudflareAccountId || '').trim();

  // Support pasting "accountId:token" or "accountId token" cleanly in 1 box
  const cfPair = trimmed.match(/^([a-f0-9]{32})[:\s]+(\S+)$/i);
  if (cfPair) {
    parsedCfAccount = cfPair[1];
    parsedToken = cfPair[2];
  }

  const detected = overrideProvider || detectProviderFromKey(trimmed) || 'gemini';
  next.activeProvider = detected;
  if (detected === 'gemini') next.geminiKey = parsedToken;
  if (detected === 'groq') next.groqKey = parsedToken;
  if (detected === 'openrouter') next.openrouterKey = parsedToken;
  if (detected === 'mistral') next.mistralKey = parsedToken;
  if (detected === 'cloudflare') {
    next.cloudflareToken = parsedToken;
    next.cloudflareAccountId = parsedCfAccount;
  }
  return { provider: detected, config: next };
}

export function loadAiProviderConfig(): AiProviderConfig {
  let saved: Partial<AiProviderConfig> = {};
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {}

  const envGemini = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  let legacyGemini = '';
  let legacyEleven = '';
  let legacyVoice = '';
  try {
    legacyGemini =
      localStorage.getItem('skillportal_gemini_api_key') ||
      localStorage.getItem('sp_gemini_api_key') ||
      '';
    legacyEleven = localStorage.getItem('skillportal_elevenlabs_api_key') || '';
    legacyVoice = localStorage.getItem('skillportal_elevenlabs_voice_id') || '';
  } catch {}

  return {
    activeProvider: saved.activeProvider || 'auto',
    selectedModels: saved.selectedModels || {},
    geminiKey: saved.geminiKey || legacyGemini || envGemini || '',
    groqKey: saved.groqKey || '',
    openrouterKey: saved.openrouterKey || '',
    mistralKey: saved.mistralKey || '',
    cloudflareToken: saved.cloudflareToken || '',
    cloudflareAccountId: saved.cloudflareAccountId || '',
    elevenLabsKey: saved.elevenLabsKey || legacyEleven || '',
    elevenVoiceId: saved.elevenVoiceId || legacyVoice || '',
    sarvamKey: saved.sarvamKey || '',
    deepgramKey: saved.deepgramKey || '',
  };
}

export function saveAiProviderConfig(cfg: AiProviderConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
    localStorage.setItem('skillportal_gemini_api_key', cfg.geminiKey.trim());
    if (cfg.geminiKey.trim()) {
      localStorage.setItem('sp_gemini_api_key', cfg.geminiKey.trim());
    }
    localStorage.setItem('skillportal_elevenlabs_api_key', cfg.elevenLabsKey.trim());
    localStorage.setItem('skillportal_elevenlabs_voice_id', cfg.elevenVoiceId.trim());
    window.dispatchEvent(new Event('skillex-gemini-key-updated'));
  } catch {}
}

export function countConfiguredProviders(cfg: AiProviderConfig): number {
  let n = 0;
  if (cfg.geminiKey.trim()) n++;
  if (cfg.groqKey.trim()) n++;
  if (cfg.openrouterKey.trim()) n++;
  if (cfg.mistralKey.trim()) n++;
  if (cfg.cloudflareToken.trim() && cfg.cloudflareAccountId.trim()) n++;
  return n;
}

export function hasAnyKeyConfigured(
  cfg: AiProviderConfig,
  serverProviders?: Record<string, boolean>
): boolean {
  if (countConfiguredProviders(cfg) > 0) return true;
  if (!serverProviders) return false;
  return Object.entries(serverProviders).some(([k, v]) => k !== 'elevenlabs' && Boolean(v));
}

/**
 * Formats response text ONLY for TTS playback so Indian English voices (Bunty / Gemini / Google / OS)
 * pronounce Java, SQL, JDBC, Spring Boot, Hibernate, acronyms and pauses calmly and naturally,
 * while on-screen captions remain clean standard technical English.
 */
export function disconnectProviderKey(
  prev: AiProviderConfig,
  provider: Exclude<AiProviderId, 'auto'> | 'all'
): AiProviderConfig {
  const next: AiProviderConfig = {
    ...prev,
    selectedModels: { ...prev.selectedModels },
  };
  if (provider === 'all' || provider === 'gemini') next.geminiKey = '';
  if (provider === 'all' || provider === 'groq') next.groqKey = '';
  if (provider === 'all' || provider === 'openrouter') next.openrouterKey = '';
  if (provider === 'all' || provider === 'mistral') next.mistralKey = '';
  if (provider === 'all' || provider === 'cloudflare') {
    next.cloudflareToken = '';
    next.cloudflareAccountId = '';
  }
  if (provider === 'all') {
    next.activeProvider = 'auto';
  } else if (next.activeProvider === provider) {
    next.activeProvider = 'auto';
  }
  return next;
}

export function formatSpeechForNaturalIndianVoice(
  text: string,
  style: 'neural' | 'plain' = 'neural'
): string {
  const base = text
    .replace(/[*_`#]/g, '')
    .replace(/\s*\/\s*/g, ' or ')
    .replace(/\bO\(n log n\)/gi, 'Big O of n log n')
    .replace(/\bO\(log n\)/gi, 'Big O of log n')
    .replace(/\bO\(n\^2\)/gi, 'Big O of n squared')
    .replace(/\bO\(n\)/gi, 'Big O of n')
    .replace(/\bO\(1\)/gi, 'Big O of 1')
    .replace(/\bJSON\b/g, 'Jason')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (style === 'plain') {
    // Smooth punctuation for browser/Google voices (no choppy "..." or hyphen spelling)
    return base
      .replace(/\bOOPs\b/g, 'OOP')
      .replace(/\.\.\./g, ', ')
      .trim();
  }

  return base
    .replace(/\bMySQL\b/g, 'My SQL')
    .replace(/\bNoSQL\b/g, 'No SQL')
    .replace(/\bOOPs\b/g, 'OOP')
    .replace(/^(Alright|I see|That's interesting|Right|Okay|Got it|Sure|Fair enough|Actually|Good|Nice|Great)[,!.]?\s+/i, '$1, ')
    .trim();
}

export interface UnifiedAiRequest {
  prompt: string;
  config: AiProviderConfig;
  jsonMode?: boolean;
  audio?: { base64: string; mimeType: string } | null;
  timeoutMs?: number;
}

export interface UnifiedAiResult {
  text: string;
  provider: string;
  model: string;
  heardTranscript?: string;
}

function resolveClientOrder(cfg: AiProviderConfig): Array<Exclude<AiProviderId, 'auto'>> {
  if (cfg.activeProvider !== 'auto') return [cfg.activeProvider];
  const order: Array<Exclude<AiProviderId, 'auto'>> = [];
  if (cfg.geminiKey.trim()) order.push('gemini');
  if (cfg.groqKey.trim()) order.push('groq');
  if (cfg.openrouterKey.trim()) order.push('openrouter');
  if (cfg.mistralKey.trim()) order.push('mistral');
  if (cfg.cloudflareToken.trim() && cfg.cloudflareAccountId.trim()) order.push('cloudflare');
  return order;
}

function formatReadableProviderError(provider: string, status: number, rawMsg: string): string {
  const lower = rawMsg.toLowerCase();
  if (
    provider === 'mistral' &&
    (status === 402 || lower.includes('subscription') || lower.includes('budget'))
  ) {
    return 'Mistral key is valid, but Billing/Free Experiment plan is not enabled on this Mistral workspace (console.mistral.ai -> Billing -> Free Experiment). Or paste a free Gemini / Groq / OpenRouter key.';
  }
  if (status === 401 || status === 403 || lower.includes('invalid api key') || lower.includes('api_key_invalid')) {
    return `${provider.toUpperCase()} rejected this API key (${status}). Double-check the pasted key.`;
  }
  if (status === 429 || lower.includes('rate limit') || lower.includes('quota')) {
    return `${provider.toUpperCase()} free-tier rate limit reached (${status}). Try again in a moment or paste another key.`;
  }
  return rawMsg ? `${provider.toUpperCase()}: ${rawMsg}` : `${provider.toUpperCase()} returned HTTP ${status}.`;
}

async function directGroqWhisper(
  audioBase64: string,
  mimeType: string,
  groqKey: string
): Promise<string> {
  try {
    const bin = atob(audioBase64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('ogg') ? 'ogg' : 'webm';
    const form = new FormData();
    form.append('file', new Blob([arr], { type: mimeType }), `speech.${ext}`);
    form.append('model', 'whisper-large-v3-turbo');
    // Omit fixed language so mixed English, Hinglish, and regional Indian speech auto-detects cleanly
    form.append(
      'prompt',
      'Java, Spring Boot, Hibernate, JDBC, SQL, MySQL, JVM, JRE, JDK, HashMap, ArrayList, REST API, OOP'
    );
    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}` },
      body: form,
    });
    if (!res.ok) return '';
    const data = await res.json();
    return String(data?.text || '').trim();
  } catch {
    return '';
  }
}

export async function callUnifiedAi(req: UnifiedAiRequest): Promise<UnifiedAiResult> {
  const { prompt, config, jsonMode = false, audio = null, timeoutMs = 13000 } = req;
  const activeModel =
    config.activeProvider !== 'auto'
      ? config.selectedModels[config.activeProvider] || ''
      : '';

  let lastErrorMsg = '';

  // 1. Primary path: Spring Boot backend /ai/chat (supports ALL 5 providers including Cloudflare + Groq Whisper)
  try {
    const res = await api.post(
      '/ai/chat',
      {
        provider: config.activeProvider,
        model: activeModel,
        prompt,
        jsonMode,
        geminiKey: config.geminiKey.trim(),
        groqKey: config.groqKey.trim(),
        openrouterKey: config.openrouterKey.trim(),
        mistralKey: config.mistralKey.trim(),
        cloudflareToken: config.cloudflareToken.trim(),
        cloudflareAccountId: config.cloudflareAccountId.trim(),
        ...(audio?.base64
          ? { audioBase64: audio.base64, audioMimeType: audio.mimeType }
          : {}),
      },
      { timeout: timeoutMs }
    );
    const d = res.data?.data;
    if (d?.text) {
      return {
        text: String(d.text),
        provider: String(d.provider || config.activeProvider),
        model: String(d.model || activeModel || 'server'),
        heardTranscript: d.heardTranscript ? String(d.heardTranscript) : undefined,
      };
    }
  } catch (err: any) {
    const serverMsg = String(err?.response?.data?.message || '').trim();
    const status = Number(err?.response?.status || 0);
    if (serverMsg) {
      lastErrorMsg = formatReadableProviderError(
        config.activeProvider === 'auto' ? 'ai' : config.activeProvider,
        status,
        serverMsg
      );
    }
  }

  // 2. Direct browser fallback for CORS-compatible providers (Gemini, Groq, OpenRouter Free, Mistral)
  const order = resolveClientOrder(config);
  let whisperTranscript = '';
  if (audio?.base64 && config.groqKey.trim()) {
    whisperTranscript = await directGroqWhisper(
      audio.base64,
      audio.mimeType,
      config.groqKey.trim()
    );
  }
  const enrichedPrompt = whisperTranscript
    ? `${prompt}\n\n[Groq Whisper Audio Transcript]: "${whisperTranscript}"`
    : prompt;

  for (const p of order) {
    if (p === 'gemini' && config.geminiKey.trim()) {
      const models = [
        config.selectedModels.gemini || '',
        'gemini-2.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-3-flash-preview',
        'gemini-2.0-flash',
      ].filter((m, idx, a) => Boolean(m) && a.indexOf(m) === idx);
      for (const model of models) {
        try {
          const genCfg: Record<string, any> = jsonMode
            ? {
                responseMimeType: 'application/json',
                temperature: 0.55,
                maxOutputTokens: audio?.base64 ? 600 : 520,
              }
            : { temperature: 0.55, maxOutputTokens: 520 };
          if (model.includes('2.5')) genCfg.thinkingConfig = { thinkingBudget: 0 };
          const parts: any[] = [{ text: enrichedPrompt }];
          if (audio?.base64) {
            parts.push({ inlineData: { mimeType: audio.mimeType, data: audio.base64 } });
          }
          const r = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiKey.trim()}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts }], generationConfig: genCfg }),
            }
          );
          const j = await r.json().catch(() => ({}));
          if (r.ok) {
            const text = j?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              return { text, provider: 'gemini', model, heardTranscript: whisperTranscript || undefined };
            }
          } else {
            lastErrorMsg = formatReadableProviderError('gemini', r.status, j?.error?.message || '');
            if (r.status === 400 || r.status === 401 || r.status === 403) break;
          }
        } catch (ex: any) {
          lastErrorMsg = ex?.message || lastErrorMsg;
        }
      }
    }

    if (p === 'groq' && config.groqKey.trim()) {
      const models = [
        config.selectedModels.groq || '',
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'meta-llama/llama-4-scout-17b-16e-instruct',
      ].filter((m, idx, a) => Boolean(m) && a.indexOf(m) === idx);
      for (const model of models) {
        try {
          const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${config.groqKey.trim()}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: 'You are a warm, experienced Indian IT interviewer. Respond strictly as requested.' },
                { role: 'user', content: enrichedPrompt },
              ],
              temperature: 0.55,
              max_tokens: 560,
              ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
            }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.ok) {
            const text = j?.choices?.[0]?.message?.content;
            if (text) {
              return { text, provider: 'groq', model, heardTranscript: whisperTranscript || undefined };
            }
          } else {
            lastErrorMsg = formatReadableProviderError('groq', r.status, j?.error?.message || '');
            if (r.status === 401 || r.status === 403) break;
          }
        } catch (ex: any) {
          lastErrorMsg = ex?.message || lastErrorMsg;
        }
      }
    }

    if (p === 'openrouter' && config.openrouterKey.trim()) {
      const freeModels = [
        config.selectedModels.openrouter &&
        (config.selectedModels.openrouter.endsWith(':free') ||
          config.selectedModels.openrouter === 'openrouter/free')
          ? config.selectedModels.openrouter
          : '',
        'openrouter/free',
        'nvidia/nemotron-3.5-lightning:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'mistralai/mistral-small-3.1-24b-instruct:free',
      ].filter((m, idx, a) => Boolean(m) && a.indexOf(m) === idx);
      for (const safeFreeModel of freeModels) {
        try {
          const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${config.openrouterKey.trim()}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://skill-portal-three.vercel.app',
              'X-Title': 'Skillex Learning',
            },
            body: JSON.stringify({
              model: safeFreeModel,
              messages: [
                { role: 'system', content: 'You are a warm, experienced Indian IT interviewer. Respond strictly as requested.' },
                { role: 'user', content: enrichedPrompt },
              ],
              temperature: 0.55,
              max_tokens: 560,
            }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.ok) {
            const text = j?.choices?.[0]?.message?.content;
            if (text) {
              return { text, provider: 'openrouter', model: safeFreeModel, heardTranscript: whisperTranscript || undefined };
            }
          } else {
            lastErrorMsg = formatReadableProviderError('openrouter', r.status, j?.error?.message || '');
            if (r.status === 401 || r.status === 403) break;
          }
        } catch (ex: any) {
          lastErrorMsg = ex?.message || lastErrorMsg;
        }
      }
    }

    if (p === 'mistral' && config.mistralKey.trim()) {
      const models = [
        config.selectedModels.mistral || '',
        'mistral-small-latest',
        'open-mistral-nemo',
        'codestral-latest',
      ].filter((m, idx, a) => Boolean(m) && a.indexOf(m) === idx);
      for (const model of models) {
        try {
          const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${config.mistralKey.trim()}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: 'You are a warm, experienced Indian IT interviewer. Respond strictly as requested.' },
                { role: 'user', content: enrichedPrompt },
              ],
              temperature: 0.55,
              max_tokens: 560,
              ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
            }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.ok) {
            const text = j?.choices?.[0]?.message?.content;
            if (text) {
              return { text, provider: 'mistral', model, heardTranscript: whisperTranscript || undefined };
            }
          } else {
            lastErrorMsg = formatReadableProviderError('mistral', r.status, j?.message || j?.error?.message || '');
            if (r.status === 401 || r.status === 402 || r.status === 403) break;
          }
        } catch (ex: any) {
          lastErrorMsg = ex?.message || lastErrorMsg;
        }
      }
    }

    if (p === 'cloudflare') {
      if (!config.cloudflareAccountId.trim() || !config.cloudflareToken.trim()) {
        lastErrorMsg = 'Cloudflare Workers AI requires both your Account ID and API Token.';
      } else if (!lastErrorMsg) {
        lastErrorMsg = 'Cloudflare Workers AI could not be reached via backend proxy.';
      }
    }
  }

  throw new Error(lastErrorMsg || 'No configured AI provider succeeded.');
}

/**
 * Standalone audio-to-text transcription helper (Groq Whisper Turbo -> Gemini 2.5 Flash Lite -> Backend).
 * Fires when browser Web SpeechRecognition is blocked ('network' / Brave / Edge) or stalled on mic contention.
 */
async function directDeepgramStt(
  audioBase64: string,
  mimeType: string,
  deepgramKey: string
): Promise<string> {
  try {
    const bin = atob(audioBase64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const res = await fetch(
      'https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&punctuate=true',
      {
        method: 'POST',
        headers: {
          Authorization: `Token ${deepgramKey}`,
          'Content-Type': mimeType || 'audio/webm',
        },
        body: new Blob([arr], { type: mimeType || 'audio/webm' }),
      }
    );
    if (!res.ok) return '';
    const data = await res.json();
    return String(data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '').trim();
  } catch {
    return '';
  }
}

export async function transcribeAudioChunk(
  audioBase64: string,
  mimeType: string,
  config: AiProviderConfig
): Promise<string> {
  if (!audioBase64) return '';

  // 1. Direct Deepgram Nova-3 Indian English STT ($200 free without card)
  if (config.deepgramKey?.trim()) {
    const dgText = await directDeepgramStt(audioBase64, mimeType, config.deepgramKey.trim());
    if (dgText) return dgText;
  }

  // 2. Direct fast Groq Whisper first if user provided a Groq key
  if (config.groqKey.trim()) {
    const direct = await directGroqWhisper(audioBase64, mimeType, config.groqKey.trim());
    if (direct) return direct;
  }

  // Direct fast Gemini multimodal audio transcription if user provided a Gemini key
  if (config.geminiKey.trim()) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${config.geminiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: 'Transcribe the speaker speech verbatim in the exact language or Hinglish mix spoken. Keep Java, SQL, MySQL, JDBC, JVM, Spring Boot, Hibernate, OOP exact. Output ONLY spoken words.',
                  },
                  { inlineData: { mimeType, data: audioBase64 } },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 220,
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
        }
      );
      if (r.ok) {
        const j = await r.json();
        const t = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
        if (t) return t;
      }
    } catch {}
  }

  // Backend proxy fallback (supports Sarvam Saaras v4, Deepgram Nova-3, Groq Whisper, Gemini server keys cleanly)
  try {
    const res = await api.post(
      '/ai/transcribe',
      {
        audioBase64,
        audioMimeType: mimeType,
        sarvamKey: config.sarvamKey.trim(),
        deepgramKey: config.deepgramKey?.trim() || '',
        groqKey: config.groqKey.trim(),
        geminiKey: config.geminiKey.trim(),
      },
      { timeout: 11000 }
    );
    const t = String(res.data?.data?.text || '').trim();
    if (t) return t;
  } catch {}

  return '';
}
