import React from 'react';
import { X, Cpu, Sparkles, ShieldCheck } from 'lucide-react';
import type { AiProviderConfig, BrandDNA } from '../engine/types';

interface AiSettingsModalProps {
  open: boolean;
  config: AiProviderConfig;
  dna: BrandDNA;
  onChange: (cfg: AiProviderConfig) => void;
  onClose: () => void;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  open,
  config,
  dna,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  const defaultModelFor = (p: AiProviderConfig['provider']) =>
    p === 'openai'
      ? 'gpt-4o-mini'
      : p === 'anthropic'
        ? 'claude-3-5-haiku-latest'
        : p === 'gemini'
          ? 'gemini-2.0-flash'
          : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#111114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-zinc-300" />
            <h2 className="text-sm font-semibold text-white">Hybrid Brand DNA Engine</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Layer 1 & 2 Transparency */}
          <div className="rounded-xl border border-white/[0.07] bg-zinc-950/70 p-3.5 text-xs text-zinc-400 space-y-2">
            <div className="flex items-center justify-between text-zinc-200 font-medium">
              <span>Local Semantic Vector Engine</span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono-tech text-emerald-400">
                ACTIVE · ZERO LATENCY
              </span>
            </div>
            <p className="leading-relaxed">
              Projects your brief into 8 continuous perceptual DNA axes and 10 parametric metaphor prototypes via cosine similarity. Works 100% locally with zero API key.
            </p>
            {dna.semanticMatches.length > 0 && (
              <div className="pt-1 space-y-1">
                <div className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
                  Top Matched Concept Embeddings
                </div>
                {dna.semanticMatches.map((m) => (
                  <div key={m.concept} className="flex items-center justify-between font-mono-tech text-[11px]">
                    <span className="text-zinc-300">{m.concept}</span>
                    <span className="text-zinc-500">
                      sim {(m.similarity * 100).toFixed(0)}% · {m.metaphor}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional Live LLM Override */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Optional: Connect Live LLM for Brief-to-DNA Extraction
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(['none', 'openai', 'anthropic', 'gemini'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() =>
                    onChange({
                      ...config,
                      provider: p,
                      model: defaultModelFor(p),
                    })
                  }
                  className={`rounded-lg border px-2 py-1.5 text-xs capitalize transition ${
                    config.provider === p
                      ? 'border-white/40 bg-white/12 text-white font-medium'
                      : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {p === 'none' ? 'Local Only' : p}
                </button>
              ))}
            </div>

            {config.provider !== 'none' && (
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">API Key</label>
                  <input
                    type="password"
                    value={config.apiKey}
                    onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
                    placeholder={`Paste ${config.provider} API key...`}
                    className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-white/30 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">Model</label>
                  <input
                    type="text"
                    value={config.model}
                    onChange={(e) => onChange({ ...config, model: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 font-mono-tech text-xs text-zinc-200 focus:border-white/30 focus:outline-none"
                  />
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
                  Stored only in your browser localStorage and sent directly to your chosen provider.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-100 px-4 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
