import React, { useState } from 'react';
import {
  Dna,
  GitBranch,
  RefreshCw,
  RotateCcw,
  Sun,
  Moon,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { ColorSystem, CompiledMark } from '../engine/types';
import { EVOLUTION_INTENTS, type EvolutionIntent } from '../engine/optics/evolution';

interface DirectionExplorerProps {
  directions: CompiledMark[];
  selectedId: string;
  color: ColorSystem;
  isEvolved: boolean;
  generation: number;
  onSelect: (mark: CompiledMark) => void;
  onEvolve: (intent: EvolutionIntent) => void;
  onBreed: (a: CompiledMark, b: CompiledMark) => void;
  onNextPass: () => void;
  onResetTerritories: () => void;
}

export const DirectionExplorer: React.FC<DirectionExplorerProps> = ({
  directions,
  selectedId,
  color,
  isEvolved,
  generation,
  onSelect,
  onEvolve,
  onBreed,
  onNextPass,
  onResetTerritories,
}) => {
  const [surface, setSurface] = useState<'dark' | 'light'>('dark');
  const [breedMode, setBreedMode] = useState(false);
  const [breedPair, setBreedPair] = useState<string[]>([]);

  const handleCardClick = (mark: CompiledMark) => {
    if (!breedMode) {
      onSelect(mark);
      return;
    }
    const next = breedPair.includes(mark.genome.id)
      ? breedPair.filter((id) => id !== mark.genome.id)
      : [...breedPair, mark.genome.id].slice(-2);
    setBreedPair(next);

    if (next.length === 2) {
      const a = directions.find((d) => d.genome.id === next[0]);
      const b = directions.find((d) => d.genome.id === next[1]);
      if (a && b) {
        onBreed(a, b);
        setBreedMode(false);
        setBreedPair([]);
      }
    }
  };

  return (
    <section className="space-y-3">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono-tech uppercase tracking-[0.14em] text-zinc-400">
            {isEvolved ? `Evolved Directions · Gen ${generation}` : '6 Distinct Visual Territories'}
          </span>
          {breedMode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
              <GitBranch className="h-3 w-3" />
              Select 2 directions to breed ({breedPair.length}/2)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSurface((s) => (s === 'dark' ? 'light' : 'dark'))}
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-200"
            title="Toggle preview polarity"
          >
            {surface === 'dark' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
            {surface === 'dark' ? 'Light' : 'Dark'}
          </button>

          <button
            onClick={() => {
              setBreedMode((b) => !b);
              setBreedPair([]);
            }}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] transition ${
              breedMode
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-200 font-medium'
                : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            <GitBranch className="h-3 w-3" />
            Breed A × B
          </button>

          <button
            onClick={onNextPass}
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.08]"
            title="Cycle to next critic-vetted structural recipe per territory"
          >
            <RefreshCw className="h-3 w-3" />
            Next Pass
          </button>

          {isEvolved && (
            <button
              onClick={onResetTerritories}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/12"
            >
              <RotateCcw className="h-3 w-3" />
              All 6 Territories
            </button>
          )}
        </div>
      </div>

      {/* 6 Direction Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        {directions.map((mark) => {
          const isSelected = mark.genome.id === selectedId;
          const isBreedPicked = breedPair.includes(mark.genome.id);
          const isWide = mark.variants.standard.width > 120;
          const cardBg = surface === 'dark' ? color.dark.surface.hex : color.light.bg.hex;
          const cardInk = surface === 'dark' ? color.dark.ink.hex : color.light.ink.hex;

          return (
            <button
              key={mark.genome.id}
              onClick={() => handleCardClick(mark)}
              className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition ${
                isBreedPicked
                  ? 'border-amber-400 ring-1 ring-amber-400/60'
                  : isSelected
                    ? 'border-white/50 ring-1 ring-white/30'
                    : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              {/* Mark Stage */}
              <div
                className="relative flex h-28 items-center justify-center p-4 transition"
                style={{ backgroundColor: cardBg, color: cardInk }}
              >
                <div
                  className={isWide ? 'w-32 max-w-full' : 'h-16 w-16'}
                  style={{
                    transform: `translate(${mark.variants.standard.opticalOffset.x * 0.25}px, ${mark.variants.standard.opticalOffset.y * 0.25}px)`,
                  }}
                  dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
                />

                {/* Top-left Territory tag */}
                <span
                  className="absolute left-2 top-2 rounded px-1.5 py-0.5 text-[9px] font-mono-tech uppercase tracking-wider"
                  style={{
                    backgroundColor: surface === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
                    color: surface === 'dark' ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.6)',
                  }}
                >
                  {mark.genome.territoryLabel}
                </span>

                {/* Top-right 16px live micro favicon check */}
                <div
                  className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded border"
                  style={{
                    backgroundColor: surface === 'dark' ? '#09090b' : '#ffffff',
                    borderColor: surface === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
                    color: cardInk,
                  }}
                  title={`16px Micro Survival: ${mark.metrics.microLegibility}/100`}
                >
                  <div
                    className="h-3.5 w-3.5"
                    dangerouslySetInnerHTML={{ __html: mark.variants.micro.svg }}
                  />
                </div>

                {isSelected && !breedMode && (
                  <CheckCircle2
                    className="absolute bottom-2 right-2 h-3.5 w-3.5"
                    style={{ color: surface === 'dark' ? color.dark.accent.hex : color.light.accent.hex }}
                  />
                )}
              </div>

              {/* Footer Meta */}
              <div className="flex items-center justify-between gap-1.5 border-t border-white/[0.06] bg-[#0e0e12] px-2.5 py-2">
                <span className="truncate text-[11px] font-medium text-zinc-200">
                  {mark.genome.title}
                </span>
                <span
                  className={`shrink-0 font-mono-tech text-[10px] ${
                    mark.metrics.overall >= 88
                      ? 'text-emerald-400'
                      : mark.metrics.overall >= 78
                        ? 'text-zinc-300'
                        : 'text-amber-400'
                  }`}
                  title="Composite Optical Critic Score"
                >
                  {mark.metrics.overall}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Directed Evolution Intent Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <span className="mr-1 flex items-center gap-1 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
          <Dna className="h-3 w-3" />
          Steer Selected:
        </span>
        {EVOLUTION_INTENTS.map((intent) => (
          <button
            key={intent.id}
            onClick={() => onEvolve(intent.id)}
            title={intent.description}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            <Sparkles className="h-2.5 w-2.5 text-zinc-500" />
            {intent.label}
          </button>
        ))}
      </div>
    </section>
  );
};
