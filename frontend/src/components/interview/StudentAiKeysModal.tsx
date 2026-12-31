import React, { useMemo, useState } from 'react';
import { Key, X, CheckCircle2, AlertCircle, Loader2, ChevronDown, ChevronUp, Unplug, FlaskConical } from 'lucide-react';
import {
  AI_PROVIDERS,
  AiProviderConfig,
  AiProviderId,
  buildConfigFromSingleKey,
  callUnifiedAi,
  detectProviderFromKey,
  disconnectProviderKey,
  getActiveKeyForConfig,
} from '../../utils/aiProviderHub';

interface StudentAiKeysModalProps {
  config: AiProviderConfig;
  serverProviders: Record<string, boolean>;
  onSave: (next: AiProviderConfig) => void;
  onClose: () => void;
}

export const StudentAiKeysModal: React.FC<StudentAiKeysModalProps> = ({
  config,
  onSave,
  onClose,
}) => {
  const [singleKey, setSingleKey] = useState<string>(() => getActiveKeyForConfig(config));
  const [manualProvider, setManualProvider] = useState<Exclude<AiProviderId, 'auto'> | null>(
    config.activeProvider !== 'auto' ? config.activeProvider : null
  );
  const [cfAccountId, setCfAccountId] = useState<string>(config.cloudflareAccountId || '');
  const [showVoiceExtra, setShowVoiceExtra] = useState<boolean>(
    Boolean(config.elevenLabsKey || config.sarvamKey || config.deepgramKey)
  );
  const [elevenKey, setElevenKey] = useState<string>(config.elevenLabsKey || '');
  const [elevenVoiceId, setElevenVoiceId] = useState<string>(config.elevenVoiceId || '');
  const [sarvamKey, setSarvamKey] = useState<string>(config.sarvamKey || '');
  const [deepgramKey, setDeepgramKey] = useState<string>(config.deepgramKey || '');
  const [selectedModel, setSelectedModel] = useState<string>(
    () => config.selectedModels[config.activeProvider !== 'auto' ? config.activeProvider : 'gemini'] || ''
  );

  const [checking, setChecking] = useState(false);
  const [testingOnly, setTestingOnly] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const detectedProvider = useMemo(
    () => detectProviderFromKey(singleKey) || manualProvider || 'gemini',
    [singleKey, manualProvider]
  );

  const activeMeta = useMemo(
    () => AI_PROVIDERS.find((p) => p.id === detectedProvider) || AI_PROVIDERS[0],
    [detectedProvider]
  );

  const needsCfAccountInput =
    detectedProvider === 'cloudflare' && !/^[a-f0-9]{32}[:\s]+\S+/i.test(singleKey.trim());

  const isProviderConnected = (pid: Exclude<AiProviderId, 'auto'>) => {
    if (pid === 'gemini') return Boolean(config.geminiKey.trim());
    if (pid === 'groq') return Boolean(config.groqKey.trim());
    if (pid === 'openrouter') return Boolean(config.openrouterKey.trim());
    if (pid === 'mistral') return Boolean(config.mistralKey.trim());
    if (pid === 'cloudflare') return Boolean(config.cloudflareToken.trim() && config.cloudflareAccountId.trim());
    return false;
  };

  const buildMergedConfig = (): AiProviderConfig => {
    const built = buildConfigFromSingleKey(
      singleKey,
      {
        ...config,
        selectedModels: {
          ...config.selectedModels,
          ...(selectedModel ? { [detectedProvider]: selectedModel } : {}),
        },
        elevenLabsKey: elevenKey.trim(),
        elevenVoiceId: elevenVoiceId.trim(),
        sarvamKey: sarvamKey.trim(),
        deepgramKey: deepgramKey.trim(),
      },
      manualProvider || undefined,
      cfAccountId
    );
    return built.config;
  };

  const verifyLive = async (cfgToTest: AiProviderConfig, closeOnOk: boolean) => {
    if (closeOnOk) setChecking(true);
    else setTestingOnly(true);
    setStatusMsg(null);
    const t0 = performance.now();
    try {
      const res = await callUnifiedAi({
        prompt: 'Reply strictly with JSON: {"ok":true}',
        config: cfgToTest,
        jsonMode: true,
        timeoutMs: 11000,
      });
      const ms = Math.round(performance.now() - t0);
      setStatusMsg({
        ok: true,
        text: `Verified live (${res.provider} · ${res.model} · ${ms}ms)`,
      });
      if (closeOnOk) {
        window.setTimeout(() => onClose(), 650);
      }
    } catch (err: any) {
      setStatusMsg({
        ok: false,
        text: err?.message || `Could not verify ${activeMeta.shortLabel} key.`,
      });
    } finally {
      setChecking(false);
      setTestingOnly(false);
    }
  };

  const handleSaveAndVerify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const nextCfg = buildMergedConfig();
    onSave(nextCfg);

    if (!singleKey.trim()) {
      onClose();
      return;
    }
    await verifyLive(nextCfg, true);
  };

  const handleDisconnectProvider = () => {
    const nextCfg = disconnectProviderKey(config, detectedProvider);
    onSave(nextCfg);
    setSingleKey('');
    setCfAccountId('');
    setStatusMsg({ ok: true, text: `Disconnected ${activeMeta.shortLabel} key.` });
  };

  return (
    <form
      onSubmit={handleSaveAndVerify}
      className="p-4 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#2a2a30] shadow-xl space-y-3 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Key className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="font-semibold text-zinc-900 dark:text-white">
            Add Your Free AI Key (Auto-Detects Provider)
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Single Smart Input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <input
            type="password"
            value={singleKey}
            onChange={(e) => {
              const val = e.target.value;
              setSingleKey(val);
              const autoDet = detectProviderFromKey(val);
              if (autoDet) setManualProvider(autoDet);
              setStatusMsg(null);
            }}
            placeholder="Paste Gemini (AIza...), Groq (gsk_...), OpenRouter (sk-or-...), Mistral (mstrl_...), or Cloudflare key"
            className="w-full pl-3 pr-28 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none focus:border-emerald-500"
          />
          {singleKey.trim() && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 pointer-events-none">
              {activeMeta.shortLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={checking || testingOnly || !singleKey.trim()}
          onClick={() => verifyLive(buildMergedConfig(), false)}
          className="px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2e2e36] text-zinc-700 dark:text-zinc-200 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
          title="Test key live without closing"
        >
          {testingOnly ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />}
          <span>{testingOnly ? 'Testing...' : 'Test'}</span>
        </button>

        <button
          type="submit"
          disabled={checking || testingOnly}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
        >
          {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{checking ? 'Saving...' : 'Save & Connect'}</span>
        </button>

        {isProviderConnected(detectedProvider) && (
          <button
            type="button"
            disabled={checking || testingOnly}
            onClick={handleDisconnectProvider}
            className="px-2.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2e2e36] text-zinc-500 hover:text-red-500 dark:text-zinc-400 inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
            title={`Disconnect saved ${activeMeta.shortLabel} key`}
          >
            <Unplug className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Free-tier model selector for the chosen provider */}
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="text-zinc-500 dark:text-zinc-400 font-medium">Free Model ({activeMeta.shortLabel}):</span>
        <select
          value={selectedModel || activeMeta.models[0]?.id || ''}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2e2e36] text-zinc-800 dark:text-zinc-200 outline-none text-[11px]"
        >
          {activeMeta.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Cloudflare Account ID appears ONLY if Cloudflare token is pasted/chosen */}
      {needsCfAccountInput && (
        <input
          type="text"
          value={cfAccountId}
          onChange={(e) => setCfAccountId(e.target.value)}
          placeholder="Cloudflare Account ID (32-char hex from Cloudflare dashboard)"
          className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none font-mono text-[11px]"
        />
      )}

      {/* Subtle supported provider pills (just click if pasted key has no prefix) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1">
          {AI_PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setManualProvider(p.id);
                setSelectedModel(config.selectedModels[p.id] || p.models[0]?.id || '');
                if (p.id === 'gemini') setSingleKey(config.geminiKey || '');
                else if (p.id === 'groq') setSingleKey(config.groqKey || '');
                else if (p.id === 'openrouter') setSingleKey(config.openrouterKey || '');
                else if (p.id === 'mistral') setSingleKey(config.mistralKey || '');
                else if (p.id === 'cloudflare') setSingleKey(config.cloudflareToken || '');
                setStatusMsg(null);
              }}
              className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                detectedProvider === p.id
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                  : 'bg-zinc-50 dark:bg-[#1b1b1e] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2a2a30]'
              }`}
            >
              {isProviderConnected(p.id) && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              )}
              <span>{p.shortLabel}</span>
            </button>
          ))}
        </div>

        <a
          href={activeMeta.helpUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
        >
          {activeMeta.helpHint}
        </a>
      </div>

      {statusMsg && (
        <div
          className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${
            statusMsg.ok
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {statusMsg.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Optional collapsed ElevenLabs voice toggle */}
      <div className="pt-1 border-t border-zinc-100 dark:border-[#222228]">
        <button
          type="button"
          onClick={() => setShowVoiceExtra((v) => !v)}
          className="inline-flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
        >
          {showVoiceExtra ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>Best Free Studio Voice &amp; Mobile STT (Sarvam ₹1000 Free · Deepgram $200 Free No Card · ElevenLabs)</span>
        </button>

        {showVoiceExtra && (
          <div className="space-y-2 mt-2">
            <div className="flex flex-wrap gap-3 text-[10px] text-zinc-500 dark:text-zinc-400">
              <a href="https://dashboard.sarvam.ai/" target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">
                Get Sarvam AI Key (₹1000 Free · Best Indian En-IN)
              </a>
              <a href="https://console.deepgram.com/" target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">
                Get Deepgram Key ($200 Free · No Credit Card)
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="password"
                value={sarvamKey}
                onChange={(e) => setSarvamKey(e.target.value)}
                placeholder="Sarvam AI Key (en-IN Kavya/Shubh + Saaras v4 STT)"
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none text-[11px]"
              />
              <input
                type="password"
                value={deepgramKey}
                onChange={(e) => setDeepgramKey(e.target.value)}
                placeholder="Deepgram Key ($200 Free · Aura-2 Voice + Nova-3 En-IN STT)"
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none text-[11px]"
              />
              <input
                type="password"
                value={elevenKey}
                onChange={(e) => setElevenKey(e.target.value)}
                placeholder="ElevenLabs Key (optional Bunty/Monika)"
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none text-[11px]"
              />
              <input
                type="text"
                value={elevenVoiceId}
                onChange={(e) => setElevenVoiceId(e.target.value)}
                placeholder="ElevenLabs Voice ID (optional)"
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none font-mono text-[11px]"
              />
            </div>
            {(sarvamKey || deepgramKey || elevenKey || elevenVoiceId) && (
              <button
                type="button"
                onClick={() => {
                  setSarvamKey('');
                  setDeepgramKey('');
                  setElevenKey('');
                  setElevenVoiceId('');
                  onSave({ ...config, sarvamKey: '', deepgramKey: '', elevenLabsKey: '', elevenVoiceId: '' });
                }}
                className="text-[10px] text-zinc-500 hover:text-red-500 cursor-pointer"
              >
                Clear custom voice keys
              </button>
            )}
          </div>
        )}
      </div>
    </form>
  );
};
