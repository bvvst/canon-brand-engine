import React, { useRef, useState } from 'react';
import {
  Sparkles,
  Upload,
  RotateCcw,
  Wand2,
  Loader2,
  Palette,
  Layers,
  Check,
} from 'lucide-react';
import type { AiProviderConfig, BrandDNA, BrandDNAAxes, DNAAxisKey } from '../engine/types';
import { DNA_AXES_META } from '../engine/dna/axes';
import { REFERENCE_BRANDS } from '../engine/dna/references';
import { extractDNAFromImageFile } from '../engine/dna/imageExtractor';

interface IntakePanelProps {
  dna: BrandDNA;
  accentHex: string;
  aiConfig: AiProviderConfig;
  llmLoading: boolean;
  llmError: string | null;
  onChangeName: (name: string) => void;
  onChangeTagline: (tagline: string) => void;
  onChangeBrief: (brief: string) => void;
  onToggleReference: (refId: string) => void;
  onChangeAxis: (key: DNAAxisKey, value: number) => void;
  onChangeHueOverride: (hue: number | null) => void;
  onApplyMoodboard: (axesPatch: Partial<BrandDNAAxes>, primaryHue: number, summary: string) => void;
  onRunLiveLLM: () => void;
  onReprojectFromBrief: () => void;
}

const DNARadar: React.FC<{ axes: BrandDNAAxes; accentHex: string }> = ({ axes, accentHex }) => {
  const cx = 64;
  const cy = 64;
  const maxR = 46;
  const keys = DNA_AXES_META.map((m) => m.key);
  const n = keys.length;

  const polyPts = keys
    .map((k, idx) => {
      const angle = (idx * Math.PI * 2) / n - Math.PI / 2;
      const r = 12 + ((axes[k] + 1) * 0.5) * (maxR - 12);
      return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 128 128" className="h-28 w-28 shrink-0">
      {[0.35, 0.68, 1].map((ring) => (
        <circle
          key={ring}
          cx={cx}
          cy={cy}
          r={maxR * ring}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="0.75"
        />
      ))}
      {keys.map((k, idx) => {
        const angle = (idx * Math.PI * 2) / n - Math.PI / 2;
        return (
          <line
            key={k}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(angle) * maxR}
            y2={cy + Math.sin(angle) * maxR}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="0.75"
          />
        );
      })}
      <polygon
        points={polyPts}
        fill={`${accentHex}33`}
        stroke={accentHex}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {keys.map((k, idx) => {
        const angle = (idx * Math.PI * 2) / n - Math.PI / 2;
        const r = 12 + ((axes[k] + 1) * 0.5) * (maxR - 12);
        return (
          <circle
            key={k}
            cx={cx + Math.cos(angle) * r}
            cy={cy + Math.sin(angle) * r}
            r="2.2"
            fill="#fafafa"
          />
        );
      })}
    </svg>
  );
};

export const IntakePanel: React.FC<IntakePanelProps> = ({
  dna,
  accentHex,
  aiConfig,
  llmLoading,
  llmError,
  onChangeName,
  onChangeTagline,
  onChangeBrief,
  onToggleReference,
  onChangeAxis,
  onChangeHueOverride,
  onApplyMoodboard,
  onRunLiveLLM,
  onReprojectFromBrief,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [moodboardMsg, setMoodboardMsg] = useState<string | null>(null);
  const [moodPalette, setMoodPalette] = useState<string[]>([]);
  const [showAllRefs, setShowAllRefs] = useState(false);

  const visibleRefs = showAllRefs ? REFERENCE_BRANDS : REFERENCE_BRANDS.slice(0, 10);
  const activeHue = dna.hueOverride ?? dna.derivedHue;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await extractDNAFromImageFile(file);
      setMoodboardMsg(res.summary);
      setMoodPalette(res.paletteHex);
      onApplyMoodboard(res.axesPatch, res.primaryHue, res.summary);
    } catch (err) {
      setMoodboardMsg(err instanceof Error ? err.message : 'Failed to parse moodboard');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <aside className="flex w-full flex-col gap-5 border-b border-white/[0.08] bg-[#0b0b0e] p-4 lg:w-[340px] lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5">
      {/* Brand Identity Inputs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono-tech uppercase tracking-[0.16em] text-zinc-500">
            01 / Brand Brief
          </span>
          <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-mono-tech text-zinc-400">
            {dna.source}
          </span>
        </div>

        <div className="space-y-2">
          <input
            type="text"
            value={dna.name}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="Brand name (e.g. Kestrel)"
            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm font-medium text-white placeholder-zinc-600 focus:border-white/30 focus:outline-none"
          />
          <input
            type="text"
            value={dna.tagline}
            onChange={(e) => onChangeTagline(e.target.value)}
            placeholder="Tagline / positioning"
            className="w-full rounded-lg border border-white/[0.08] bg-zinc-950/70 px-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:border-white/25 focus:outline-none"
          />
          <textarea
            rows={3}
            value={dna.brief}
            onChange={(e) => onChangeBrief(e.target.value)}
            placeholder="Describe positioning, audience, materials, or mood (e.g. 'nocturnal orbital logistics, precision titanium hardware')..."
            className="w-full resize-none rounded-lg border border-white/[0.08] bg-zinc-950/70 px-3 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 focus:border-white/25 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReprojectFromBrief}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-white/[0.1]"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Extract Semantic DNA
          </button>

          {aiConfig.provider !== 'none' && aiConfig.apiKey && (
            <button
              onClick={onRunLiveLLM}
              disabled={llmLoading}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
            >
              {llmLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Live LLM
            </button>
          )}
        </div>

        {llmError && <p className="text-[11px] text-rose-400">{llmError}</p>}

        {/* Semantic Matches Readout */}
        {dna.semanticMatches.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {dna.semanticMatches.slice(0, 3).map((m) => (
              <span
                key={m.concept}
                className="inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-mono-tech text-zinc-400"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
                {m.concept} {(m.similarity * 100).toFixed(0)}%
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Reference-Driven DNA Blender */}
      <section className="space-y-2.5 border-t border-white/[0.07] pt-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-[0.16em] text-zinc-500">
            <Layers className="h-3 w-3" />
            02 / Reference Blend
          </span>
          <button
            onClick={() => setShowAllRefs((s) => !s)}
            className="text-[10px] font-mono-tech text-zinc-400 hover:text-zinc-200"
          >
            {showAllRefs ? 'Show less' : `All ${REFERENCE_BRANDS.length}`}
          </button>
        </div>
        <p className="text-[11px] text-zinc-500">
          Pick 1–3 iconic design systems to interpolate their Brand DNA.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {visibleRefs.map((ref) => {
            const active = dna.referenceIds.includes(ref.id);
            return (
              <button
                key={ref.id}
                onClick={() => onToggleReference(ref.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition ${
                  active
                    ? 'border-white/40 bg-white/12 text-white font-medium'
                    : 'border-white/[0.07] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }`}
                title={ref.tagline}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: ref.swatchHex }}
                />
                <span>{ref.name.split(' / ')[0]}</span>
                {active && <Check className="h-2.5 w-2.5 text-white" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Moodboard Image Extractor */}
      <section className="space-y-2 border-t border-white/[0.07] pt-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-[0.16em] text-zinc-500">
            <Palette className="h-3 w-3" />
            03 / Moodboard &amp; Hue
          </span>
          {dna.hueOverride !== null && (
            <button
              onClick={() => onChangeHueOverride(null)}
              className="flex items-center gap-1 text-[10px] font-mono-tech text-zinc-400 hover:text-white"
            >
              <RotateCcw className="h-2.5 w-2.5" /> Auto Hue
            </button>
          )}
        </div>

        {/* Continuous OKLCH Hue Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">OKLCH Seed Hue</span>
            <span className="font-mono-tech text-zinc-300">{Math.round(activeHue)}°</span>
          </div>
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={359}
              value={Math.round(activeHue)}
              onChange={(e) => onChangeHueOverride(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background:
                  'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
              }}
            />
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/15 bg-white/[0.02] px-3 py-2 text-[11px] text-zinc-400 transition hover:border-white/30 hover:bg-white/[0.05] hover:text-zinc-200"
        >
          <Upload className="h-3.5 w-3.5" />
          Extract DNA from Moodboard Image
        </button>

        {moodPalette.length > 0 && (
          <div className="space-y-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
            <div className="flex gap-1">
              {moodPalette.map((hex, i) => (
                <div
                  key={`${hex}-${i}`}
                  className="h-4 flex-1 rounded"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
            {moodboardMsg && (
              <p className="text-[10px] font-mono-tech text-zinc-500">{moodboardMsg}</p>
            )}
          </div>
        )}
      </section>

      {/* 8 Continuous Brand DNA Axes */}
      <section className="space-y-3 border-t border-white/[0.07] pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono-tech uppercase tracking-[0.16em] text-zinc-500">
              04 / Perceptual DNA
            </span>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Drives mark, type, color &amp; motion at 60fps.
            </p>
          </div>
          <DNARadar axes={dna.axes} accentHex={accentHex} />
        </div>

        <div className="space-y-3">
          {DNA_AXES_META.map((axis) => {
            const val = dna.axes[axis.key];
            return (
              <div key={axis.key} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-500">{axis.lowLabel}</span>
                  <span className="font-mono-tech text-[10px] text-zinc-300">
                    {axis.label}{' '}
                    <span className="text-zinc-500">
                      {val >= 0 ? '+' : ''}
                      {val.toFixed(2)}
                    </span>
                  </span>
                  <span className="text-zinc-500">{axis.highLabel}</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={val}
                  onChange={(e) => onChangeAxis(axis.key, Number(e.target.value))}
                  className="dna-slider w-full"
                />
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
};
