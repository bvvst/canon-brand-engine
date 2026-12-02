import React, { useState } from 'react';
import { Grid, Eye, Contrast, Download, Check } from 'lucide-react';
import type { CompiledBrandPackage, LockupLayout } from '../engine/types';
import { compileLockupSvg, slugifyBrand } from '../engine/systems/exporter';

interface MarkInspectorProps {
  pkg: CompiledBrandPackage;
}

export const MarkInspector: React.FC<MarkInspectorProps> = ({ pkg }) => {
  const { dna, mark, color, typography } = pkg;
  const [showBlueprint, setShowBlueprint] = useState(true);
  const [surface, setSurface] = useState<'dark' | 'light' | 'accent'>('dark');
  const [darkBleedComp, setDarkBleedComp] = useState(true);
  const [viewMode, setViewMode] = useState<'mark' | LockupLayout>('mark');
  const [copiedSvg, setCopiedSvg] = useState(false);

  const stageBg =
    surface === 'dark'
      ? color.dark.bg.hex
      : surface === 'light'
        ? color.light.bg.hex
        : color.light.accent.hex;
  const stageInk =
    surface === 'dark'
      ? color.dark.ink.hex
      : surface === 'light'
        ? color.light.ink.hex
        : color.light.accentInk.hex;

  const displayVariant = mark.variants.display;
  const isWide = displayVariant.width > 120;

  const activeSvg =
    viewMode === 'mark'
      ? displayVariant.svg
      : compileLockupSvg(pkg, viewMode, surface === 'light' ? 'light' : 'dark');

  const handleCopySvg = () => {
    navigator.clipboard?.writeText(activeSvg);
    setCopiedSvg(true);
    setTimeout(() => setCopiedSvg(false), 1200);
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([activeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyBrand(dna.name)}-${viewMode}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreBars = [
    { label: '16px Micro Survival', value: mark.metrics.microLegibility, hint: 'Favicon legibility & edge retention' },
    { label: 'Optical Balance', value: mark.metrics.opticalBalance, hint: `CoM offset (${mark.metrics.centerOfMass.x}, ${mark.metrics.centerOfMass.y})` },
    { label: 'Ink Density Ratio', value: mark.metrics.inkBalanceScore, hint: `${mark.metrics.inkCoveragePct}% filled ink mass` },
    { label: 'Vector Economy', value: mark.metrics.vectorEconomy, hint: `${displayVariant.nodeCount} analytical nodes · ${mark.metrics.straySpecks} specks` },
    { label: 'Brand DNA Alignment', value: mark.metrics.dnaAlignment, hint: 'Coherence with target 8-axis DNA' },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Main Blueprint Stage */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014] xl:col-span-7">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-3.5 py-2.5">
          <div className="flex items-center gap-1">
            {(['mark', 'horizontal', 'stacked', 'wordmark', 'badge'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`rounded-md px-2 py-1 text-[11px] capitalize transition ${
                  viewMode === m
                    ? 'bg-white/12 text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {viewMode === 'mark' && (
              <button
                onClick={() => setShowBlueprint((b) => !b)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition ${
                  showBlueprint
                    ? 'border-sky-400/40 bg-sky-400/12 text-sky-300'
                    : 'border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Grid className="h-3 w-3" /> Grid Spec
              </button>
            )}

            <button
              onClick={() => setDarkBleedComp((c) => !c)}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition ${
                darkBleedComp && surface === 'dark'
                  ? 'border-white/25 bg-white/10 text-zinc-200'
                  : 'border-white/[0.08] text-zinc-400 hover:text-zinc-200'
              }`}
              title="Compensates for light-on-dark optical irradiation bleed"
            >
              <Contrast className="h-3 w-3" /> Bleed Comp
            </button>

            <div className="flex overflow-hidden rounded-md border border-white/[0.08]">
              {(['dark', 'light', 'accent'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSurface(s)}
                  className={`px-2 py-1 text-[10px] capitalize ${
                    surface === s ? 'bg-white/15 text-white' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Mark Stage */}
        <div
          className="relative flex min-h-[290px] flex-1 items-center justify-center p-8 transition-colors"
          style={{ backgroundColor: stageBg, color: stageInk }}
        >
          {viewMode === 'mark' ? (
            <div className="relative flex items-center justify-center">
              {/* Clear-Space Exclusion Frame */}
              {showBlueprint && (
                <div
                  className="pointer-events-none absolute -inset-7 rounded-sm border border-dashed"
                  style={{
                    borderColor: surface === 'light' ? 'rgba(14,165,233,0.45)' : 'rgba(56,189,248,0.35)',
                  }}
                >
                  <span className="absolute -top-4 left-0 font-mono-tech text-[9px] text-sky-400">
                    CLEAR SPACE ≥ 1x ({mark.clearSpaceUnit}u)
                  </span>
                </div>
              )}

              <div
                className={`relative ${isWide ? 'w-72' : 'h-48 w-48'}`}
                style={{
                  // Subtle optical bleed compensation on dark surfaces (prevents white-on-black halation bloat)
                  transform:
                    surface === 'dark' && darkBleedComp ? 'scale(0.978)' : 'scale(1)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <div
                  className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: displayVariant.svg }}
                />

                {/* Analytical Construction Grid Overlay */}
                {showBlueprint && (
                  <svg
                    viewBox={displayVariant.viewBox}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {mark.constructionGuides.map((g, idx) => {
                      const stroke = surface === 'light' ? 'rgba(2,132,199,0.45)' : 'rgba(56,189,248,0.42)';
                      if (g.kind === 'circle') {
                        return (
                          <circle
                            key={idx}
                            {...g.attrs}
                            fill="none"
                            stroke={stroke}
                            strokeWidth="0.45"
                            strokeDasharray="1.8 1.4"
                          />
                        );
                      }
                      if (g.kind === 'rect') {
                        return (
                          <rect
                            key={idx}
                            {...g.attrs}
                            fill="none"
                            stroke={stroke}
                            strokeWidth="0.45"
                            strokeDasharray="1.8 1.4"
                          />
                        );
                      }
                      return (
                        <line
                          key={idx}
                          {...g.attrs}
                          stroke={stroke}
                          strokeWidth="0.4"
                          strokeDasharray="1.5 1.5"
                        />
                      );
                    })}
                    {/* Measured Optical Center of Mass Crosshair */}
                    <circle
                      cx={displayVariant.width * (0.5 + mark.metrics.centerOfMass.x)}
                      cy={displayVariant.height * (0.5 + mark.metrics.centerOfMass.y)}
                      r="1.6"
                      fill="#f43f5e"
                    />
                  </svg>
                )}
              </div>
            </div>
          ) : (
            <div
              className="max-w-[340px] w-full flex items-center justify-center [&>svg]:max-h-[190px] [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: activeSvg }}
            />
          )}

          {/* Quick Copy / Download SVG */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <button
              onClick={handleCopySvg}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] text-zinc-200 backdrop-blur hover:bg-black/70"
            >
              {copiedSvg ? <Check className="h-3 w-3 text-emerald-400" /> : null}
              {copiedSvg ? 'Copied SVG' : 'Copy SVG'}
            </button>
            <button
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] text-zinc-200 backdrop-blur hover:bg-black/70"
            >
              <Download className="h-3 w-3" /> SVG
            </button>
          </div>
        </div>

        {/* Optical Size Family Strip */}
        <div className="grid grid-cols-4 divide-x divide-white/[0.06] border-t border-white/[0.07] bg-[#0c0c10]">
          {(
            [
              { key: 'display', label: 'Display', px: '128px+', box: 'h-10 w-10' },
              { key: 'standard', label: 'Standard', px: '32–96px', box: 'h-8 w-8' },
              { key: 'micro', label: 'Micro 16px', px: 'Favicon', box: 'h-4 w-4' },
              { key: 'mono', label: 'Mono Safe', px: 'Print', box: 'h-8 w-8' },
            ] as const
          ).map((item) => {
            const v = mark.variants[item.key];
            return (
              <div key={item.key} className="flex flex-col items-center gap-1.5 px-2 py-3">
                <div className="flex h-12 items-center justify-center text-zinc-100">
                  <div
                    className={item.key === 'micro' ? 'h-4 w-4' : v.width > 120 ? 'w-16' : item.box}
                    dangerouslySetInnerHTML={{ __html: v.svg }}
                  />
                </div>
                <div className="text-center">
                  <div className="text-[11px] font-medium text-zinc-200">{item.label}</div>
                  <div className="font-mono-tech text-[9px] text-zinc-500">
                    {item.px} · {v.nodeCount}n
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Closed-Loop Optical Critic Scorecard */}
      <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#101014] p-4 xl:col-span-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-white/[0.07] pb-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-zinc-500">
                <Eye className="h-3 w-3" /> Closed-Loop Optical Critic
              </div>
              <h3 className="mt-1 text-base font-semibold text-white">{mark.genome.title}</h3>
              <p className="mt-0.5 text-xs text-zinc-400">{mark.genome.rationale}</p>
            </div>
            <div className="flex flex-col items-end">
              <div className="text-2xl font-bold tabular-nums text-white">
                {mark.metrics.overall}
                <span className="text-xs font-normal text-zinc-500">/100</span>
              </div>
              <span className="font-mono-tech text-[10px] text-emerald-400">
                MIN {mark.minSizePx}PX
              </span>
            </div>
          </div>

          {/* 5 Critic Dimensions */}
          <div className="space-y-3">
            {scoreBars.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">{row.label}</span>
                  <span className="font-mono-tech text-[11px] text-zinc-200">{row.value}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${row.value}%`,
                      backgroundColor:
                        row.value >= 85
                          ? '#34d399'
                          : row.value >= 70
                            ? color.dark.accent.hex
                            : '#f59e0b',
                    }}
                  />
                </div>
                <div className="text-[10px] font-mono-tech text-zinc-500">{row.hint}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Critic Verdicts & Technical Metadata */}
        <div className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {mark.metrics.verdicts.map((v) => (
              <span
                key={v}
                className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono-tech text-emerald-300"
              >
                ✓ {v}
              </span>
            ))}
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-mono-tech text-zinc-400">
              {mark.metrics.connectedComponents} component{mark.metrics.connectedComponents === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg bg-zinc-950/70 p-2.5 font-mono-tech text-[10px]">
            <div>
              <div className="text-zinc-500">ECHO STYLE</div>
              <div className="mt-0.5 truncate text-zinc-200">{typography.echoStyle}</div>
            </div>
            <div>
              <div className="text-zinc-500">DARK BLEED</div>
              <div className="mt-0.5 text-zinc-200">{displayVariant.darkBleedDelta}u</div>
            </div>
            <div>
              <div className="text-zinc-500">STROKE UNIT</div>
              <div className="mt-0.5 text-zinc-200">{displayVariant.strokeUnit}u</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
