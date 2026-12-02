import React, { useState } from 'react';
import { Download, Sparkles, Sliders, Loader2, Link2, Check } from 'lucide-react';
import type { AiProviderConfig } from '../engine/types';

export interface BrandPreset {
  name: string;
  tagline: string;
  brief: string;
  referenceIds: string[];
}

export const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    name: 'Kestrel',
    tagline: 'Autonomous orbital logistics beyond the horizon.',
    brief: 'Autonomous nocturnal orbital logistics and precision aerospace telemetry built for austere arctic corridors.',
    referenceIds: ['linear', 'dieter-rams'],
  },
  {
    name: 'Soraia',
    tagline: 'Botanical formulations in tactile stoneware.',
    brief: 'Quiet Japanese botanical apothecary, ceramic incense vessels, and serene tactile skincare rituals.',
    referenceIds: ['aesop', 'muji'],
  },
  {
    name: 'Vektor',
    tagline: 'Zero-latency distributed storage in Rust.',
    brief: 'High-precision developer database engine and stark cloud infrastructure compiled for speed.',
    referenceIds: ['vercel', 'vignelli'],
  },
  {
    name: 'Sonora',
    tagline: 'Tactile modular instruments for resonant sound.',
    brief: 'Playful industrial audio synthesizer hardware with crisp modular grids and vibrant acoustic signal.',
    referenceIds: ['teenage-engineering', 'studio-dumbar'],
  },
  {
    name: 'Atelier Nori',
    tagline: 'Architectural objects & quiet exhibition craft.',
    brief: 'Contemporary architectural gallery, sculptural furniture, and monochrome editorial monographs.',
    referenceIds: ['a24', 'vitra'],
  },
];

interface HeaderProps {
  brandName: string;
  accentHex: string;
  aiConfig: AiProviderConfig;
  exporting: boolean;
  onSelectPreset: (preset: BrandPreset) => void;
  onOpenAiModal: () => void;
  onCopyShareLink: () => void;
  onExportZip: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandName,
  accentHex,
  aiConfig,
  exporting,
  onSelectPreset,
  onOpenAiModal,
  onCopyShareLink,
  onExportZip,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = () => {
    onCopyShareLink();
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1400);
  };
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 text-xs font-bold tracking-tight"
            style={{ backgroundColor: `${accentHex}22`, color: accentHex }}
          >
            C
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-[0.14em] text-zinc-100">CANON</span>
            <span className="hidden text-[11px] font-mono-tech text-zinc-500 sm:inline">
              COMPILED BRAND ENGINE
            </span>
          </div>
        </div>

        {/* Quick Studio Presets */}
        <div className="hidden items-center gap-1.5 xl:flex">
          <span className="mr-1 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
            Examples:
          </span>
          {BRAND_PRESETS.map((p) => {
            const active = p.name.toLowerCase() === brandName.trim().toLowerCase();
            return (
              <button
                key={p.name}
                onClick={() => onSelectPreset(p)}
                className={`rounded-full px-2.5 py-1 text-xs transition ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 font-medium'
                    : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.09] hover:text-zinc-100'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
            title="Copy deterministic share link for this Brand DNA"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Link2 className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span className="hidden md:inline">{copiedLink ? 'Link Copied' : 'Share DNA'}</span>
          </button>

          <button
            onClick={onOpenAiModal}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
            title="Inspect Semantic Engine & Optional Live AI Key"
          >
            {aiConfig.provider !== 'none' && aiConfig.apiKey ? (
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Sliders className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span className="hidden sm:inline">
              {aiConfig.provider !== 'none' && aiConfig.apiKey
                ? `AI: ${aiConfig.provider}`
                : 'DNA Engine'}
            </span>
          </button>

          <button
            onClick={onExportZip}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-zinc-950 transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: '#fafafa' }}
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{exporting ? 'Compiling ZIP...' : 'Export Brand Kit'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
