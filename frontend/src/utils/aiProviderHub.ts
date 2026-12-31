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
    helpHint: 'Free tier at Google AI Studio · Supports direct spoken audio listening & neural TTS',
    models: [
      { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite (Fastest)' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq (Ultra-Fast + Whisper)',
    shortLabel: 'Groq',
    badge: 'Sub-300ms + STT',
    placeholder: 'gsk_...',
    helpUrl: 'https://console.groq.com/keys',
    helpHint: 'Free developer tier · Adds Whisper Large v3 Turbo speech-to-text automatically',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant (Ultra Fast)' },
      { id: 'meta-llama/llama-4-scout-17b-16e-instruct', label: 'Llama 4 Scout 17B' },
    ],
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (Free Models Only)',
    shortLabel: 'OpenRouter Free',
    badge: '100% Free :free',
    placeholder: 'sk-or-v1-...',
    helpUrl: 'https://openrouter.ai/keys',
    helpHint: 'Restricted strictly to :free models so paid balance is never touched',
    models: [
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B Instruct (:free)' },
      { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash Exp (:free)' },
      { id: 'qwen/qwen-2.5-72b-instruct:free', label: 'Qwen 2.5 72B Instruct (:free)' },
      { id: 'mistralai/mistral-small-3.1-24b-instruct:free', label: 'Mistral Small 3.1 24B (:free)' },
    ],
  },
  {
    id: 'mistral',
    label: 'Mistral AI (Free Tier)',
    shortLabel: 'Mistral',
    badge: 'Free Eligible',
    placeholder: 'Mistral API key...',
    helpUrl: 'https://console.mistral.ai/api-keys',
    helpHint: 'La Plateforme free Experiment tier with strong structured evaluation',
    models: [
      { id: 'mistral-small-latest', label: 'Mistral Small Latest (Free tier)' },
      { id: 'open-mistral-nemo', label: 'Open Mistral Nemo' },
      { id: 'codestral-latest', label: 'Codestral Latest (Code focus)' },
    ],
  },
  {
    id: 'cloudflare',
    label: 'Cloudflare Workers AI',
    shortLabel: 'Cloudflare AI',
    badge: '10k Neurons/day Free',
    placeholder: 'Workers AI API Token...',
    helpUrl: 'https://dash.cloudflare.com/',
    helpHint: 'Requires Account ID + Workers AI Token · Routed via secure backend proxy',
    models: [
      { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', label: 'Llama 3.3 70B FP8 Fast' },
      { id: '@cf/meta/llama-3.1-8b-instruct-fast', label: 'Llama 3.1 8B Instruct Fast' },
      { id: '@cf/qwen/qwen2.5-coder-32b-instruct', label: 'Qwen 2.5 Coder 32B' },
    ],
  },
];

const CONFIG_STORAGE_KEY = 'skillportal_ai_provider_config';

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
export function formatSpeechForNaturalIndianVoice(text: string): string {
  return text
    .replace(/\s*\/\s*/g, ' or ')
    .replace(/\bO\(n log n\)/gi, 'Big O of n log n')
    .replace(/\bO\(log n\)/gi, 'Big O of log n')
    .replace(/\bO\(n\^2\)/gi, 'Big O of n squared')
    .replace(/\bO\(n\)/gi, 'Big O of n')
    .replace(/\bO\(1\)/gi, 'Big O of 1')
    .replace(/\bMySQL\b/g, 'My S-Q-L')
    .replace(/\bNoSQL\b/gi, 'No S-Q-L')
    .replace(/\bSQL\b/g, 'S-Q-L')
    .replace(/\bJDBC\b/g, 'J-D-B-C')
    .replace(/\bJVM\b/g, 'J-V-M')
    .replace(/\bJRE\b/g, 'J-R-E')
    .replace(/\bJDK\b/g, 'J-D-K')
    .replace(/\bOOPs\b/g, 'O-O-P')
    .replace(/\bOOP\b/g, 'O-O-P')
    .replace(/\bREST APIs?\b/g, (m) => (m.endsWith('s') ? 'Rest A-P-Is' : 'Rest A-P-I'))
    .replace(/\bAPIs?\b/g, (m) => (m.endsWith('s') ? 'A-P-Is' : 'A-P-I'))
    .replace(/\bRDBMS\b/g, 'R-D-B-M-S')
    .replace(/\bDBMS\b/g, 'D-B-M-S')
    .replace(/\bHTML5?\b/g, 'H-T-M-L')
    .replace(/\bCSS3?\b/g, 'C-S-S')
    .replace(/\bDSA\b/g, 'D-S-A')
    .replace(/\bMVC\b/g, 'M-V-C')
    .replace(/\bDAO\b/g, 'D-A-O')
    .replace(/\bORM\b/g, 'O-R-M')
    .replace(/\bIoC\b/g, 'I-o-C')
    .replace(/\bJSON\b/g, 'Jason')
    .replace(/\bJWT\b/g, 'J-W-T')
    .replace(/\bHTTP\b/g, 'H-T-T-P')
    .replace(/^(Right|Okay|Got it|Sure|Fair enough|Actually|Good|Nice|Great)[,!.]?\s+/i, '$1... ')
    .replace(/\s*—\s*/g, '... ')
    .replace(/\s+/g, ' ')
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
    form.append('language', 'en');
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
  } catch {
    // Continue cleanly to low-latency direct CORS-enabled browser fallback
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
        'gemini-2.0-flash',
        'gemini-2.5-flash',
      ].filter((m, idx, a) => Boolean(m) && a.indexOf(m) === idx);
      for (const model of models) {
        try {
          const genCfg: Record<string, any> = jsonMode
            ? {
                responseMimeType: 'application/json',
                temperature: 0.55,
                maxOutputTokens: audio?.base64 ? 420 : 280,
              }
            : { temperature: 0.55, maxOutputTokens: 380 };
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
          if (r.ok) {
            const j = await r.json();
            const text = j?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              return { text, provider: 'gemini', model, heardTranscript: whisperTranscript || undefined };
            }
          }
        } catch {}
      }
    }

    if (p === 'groq' && config.groqKey.trim()) {
      const model = config.selectedModels.groq || 'llama-3.3-70b-versatile';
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
            max_tokens: 380,
            ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const text = j?.choices?.[0]?.message?.content;
          if (text) {
            return { text, provider: 'groq', model, heardTranscript: whisperTranscript || undefined };
          }
        }
      } catch {}
    }

    if (p === 'openrouter' && config.openrouterKey.trim()) {
      const chosen = config.selectedModels.openrouter || 'meta-llama/llama-3.3-70b-instruct:free';
      const safeFreeModel = chosen.endsWith(':free') ? chosen : 'meta-llama/llama-3.3-70b-instruct:free';
      try {
        const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.openrouterKey.trim()}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://skill-portal-three.vercel.app',
            'X-Title': 'SkillX Portal',
          },
          body: JSON.stringify({
            model: safeFreeModel,
            messages: [
              { role: 'system', content: 'You are a warm, experienced Indian IT interviewer. Respond strictly as requested.' },
              { role: 'user', content: enrichedPrompt },
            ],
            temperature: 0.55,
            max_tokens: 380,
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const text = j?.choices?.[0]?.message?.content;
          if (text) {
            return { text, provider: 'openrouter', model: safeFreeModel, heardTranscript: whisperTranscript || undefined };
          }
        }
      } catch {}
    }

    if (p === 'mistral' && config.mistralKey.trim()) {
      const model = config.selectedModels.mistral || 'mistral-small-latest';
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
            max_tokens: 380,
            ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const text = j?.choices?.[0]?.message?.content;
          if (text) {
            return { text, provider: 'mistral', model, heardTranscript: whisperTranscript || undefined };
          }
        }
      } catch {}
    }
  }

  throw new Error('No configured AI provider succeeded.');
}
