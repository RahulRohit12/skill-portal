import React, { useState } from 'react';
import { Key, X, CheckCircle2, AlertCircle, ExternalLink, Sparkles, Loader2, Volume2 } from 'lucide-react';
import {
  AI_PROVIDERS,
  AiProviderConfig,
  AiProviderId,
  callUnifiedAi,
  countConfiguredProviders,
} from '../../utils/aiProviderHub';

interface StudentAiKeysModalProps {
  config: AiProviderConfig;
  serverProviders: Record<string, boolean>;
  onSave: (next: AiProviderConfig) => void;
  onClose: () => void;
}

export const StudentAiKeysModal: React.FC<StudentAiKeysModalProps> = ({
  config,
  serverProviders,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<AiProviderConfig>({ ...config, selectedModels: { ...config.selectedModels } });
  const [selectedTab, setSelectedTab] = useState<Exclude<AiProviderId, 'auto'>>(
    draft.activeProvider !== 'auto' ? draft.activeProvider : 'gemini'
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const currentMeta = AI_PROVIDERS.find((p) => p.id === selectedTab) || AI_PROVIDERS[0];

  const getKeyValue = (id: Exclude<AiProviderId, 'auto'>): string => {
    switch (id) {
      case 'gemini':
        return draft.geminiKey;
      case 'groq':
        return draft.groqKey;
      case 'openrouter':
        return draft.openrouterKey;
      case 'mistral':
        return draft.mistralKey;
      case 'cloudflare':
        return draft.cloudflareToken;
    }
  };

  const setKeyValue = (id: Exclude<AiProviderId, 'auto'>, val: string) => {
    setDraft((prev) => {
      const next = { ...prev };
      if (id === 'gemini') next.geminiKey = val;
      if (id === 'groq') next.groqKey = val;
      if (id === 'openrouter') next.openrouterKey = val;
      if (id === 'mistral') next.mistralKey = val;
      if (id === 'cloudflare') next.cloudflareToken = val;
      return next;
    });
  };

  const runTest = async () => {
    setTesting(true);
    setTestResult(null);
    const t0 = performance.now();
    try {
      const testCfg: AiProviderConfig = {
        ...draft,
        activeProvider: selectedTab,
      };
      const res = await callUnifiedAi({
        prompt: 'Reply strictly with JSON: {"ok":true,"greeting":"Namaste"}',
        config: testCfg,
        jsonMode: true,
        timeoutMs: 12000,
      });
      const ms = Math.round(performance.now() - t0);
      setTestResult({
        ok: Boolean(res.text),
        msg: `Connected cleanly via ${res.provider} (${res.model}) in ${ms}ms`,
      });
    } catch (err: any) {
      setTestResult({
        ok: false,
        msg: err?.message || `Could not reach ${currentMeta.shortLabel}. Check your key or try again.`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#2a2a30] shadow-xl space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-200 dark:border-[#242429]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Key className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
              AI Engine &amp; Student API Keys
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Stored locally in your browser · {countConfiguredProviders(draft)} provider key(s) saved
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Preferred Routing Selector */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 block">
          Active Interview Engine
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, activeProvider: 'auto' }))}
            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
              draft.activeProvider === 'auto'
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Auto Smart Route</span>
          </button>

          {AI_PROVIDERS.map((p) => {
            const hasKey =
              p.id === 'cloudflare'
                ? Boolean(draft.cloudflareToken.trim() && draft.cloudflareAccountId.trim())
                : Boolean(getKeyValue(p.id).trim());
            const hasServer = Boolean(serverProviders[p.id]);
            const isSelected = draft.activeProvider === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedTab(p.id);
                  setDraft((prev) => ({ ...prev, activeProvider: p.id }));
                }}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-white border-zinc-900 dark:border-white text-white dark:text-zinc-950'
                    : 'bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    hasKey || hasServer ? 'bg-emerald-400' : 'bg-zinc-400'
                  }`}
                />
                <span>{p.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Configure Keys Tabs */}
      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#19191d] border border-zinc-200 dark:border-[#28282f] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {AI_PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedTab(p.id);
                  setTestResult(null);
                }}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  selectedTab === p.id
                    ? 'bg-white dark:bg-[#26262c] text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {p.shortLabel}
              </button>
            ))}
          </div>

          <a
            href={currentMeta.helpUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Get free key</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-zinc-900 dark:text-white">{currentMeta.label}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
            {currentMeta.badge}
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{currentMeta.helpHint}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {selectedTab === 'cloudflare' && (
            <input
              type="text"
              value={draft.cloudflareAccountId}
              onChange={(e) => setDraft((prev) => ({ ...prev, cloudflareAccountId: e.target.value }))}
              placeholder="Cloudflare Account ID (32-char hex)"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121215] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none font-mono text-[11px]"
            />
          )}

          <input
            type="password"
            value={getKeyValue(selectedTab)}
            onChange={(e) => setKeyValue(selectedTab, e.target.value)}
            placeholder={currentMeta.placeholder}
            className={`w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121215] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none ${
              selectedTab === 'cloudflare' ? '' : ''
            }`}
          />

          <select
            value={draft.selectedModels[selectedTab] || currentMeta.models[0].id}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                selectedModels: { ...prev.selectedModels, [selectedTab]: e.target.value },
              }))
            }
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121215] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none text-[11px]"
          >
            {currentMeta.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={testing}
            onClick={runTest}
            className="px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-[#26262e] hover:bg-zinc-300 dark:hover:bg-[#31313b] text-zinc-800 dark:text-zinc-200 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
            <span>Test {currentMeta.shortLabel} Key</span>
          </button>

          {testResult && (
            <span
              className={`text-[11px] font-medium inline-flex items-center gap-1 ${
                testResult.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {testResult.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
              <span>{testResult.msg}</span>
            </span>
          )}
        </div>
      </div>

      {/* Optional Studio Indian Voice Key (ElevenLabs Bunty / Monika) */}
      <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#19191d] border border-zinc-200 dark:border-[#28282f] space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-rose-500" />
            Optional ElevenLabs Indian Voice Key (Bunty / Monika HD)
          </span>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
            Free fallback uses Gemini / Neural Indian EN
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="password"
            value={draft.elevenLabsKey}
            onChange={(e) => setDraft((prev) => ({ ...prev, elevenLabsKey: e.target.value }))}
            placeholder="ElevenLabs API Key (sk_...) — optional studio Bunty"
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121215] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none"
          />
          <input
            type="text"
            value={draft.elevenVoiceId}
            onChange={(e) => setDraft((prev) => ({ ...prev, elevenVoiceId: e.target.value }))}
            placeholder="Voice ID (blank = Bunty 2I56yvR6ubAyIbBlNfn7 / Monika)"
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121215] border border-zinc-300 dark:border-[#2e2e36] text-zinc-900 dark:text-white outline-none font-mono text-[11px]"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 font-semibold cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onClose();
          }}
          className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold cursor-pointer"
        >
          Save All Keys
        </button>
      </div>
    </div>
  );
};
