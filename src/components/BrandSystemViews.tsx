import React, { useState } from 'react';
import { Check, Copy, Download, Play, Pause } from 'lucide-react';
import type { ColorSwatch, CompiledBrandPackage } from '../engine/types';
import { compileLockupSvg, slugifyBrand } from '../engine/systems/exporter';

function useCopyFlash() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1100);
  };
  return { copiedKey, copy };
}

/* ============================================================================
 * 1. PERCEPTUAL COLOR SYSTEM (OKLCH + APCA W3)
 * ============================================================================ */
export const ColorSystemView: React.FC<{ pkg: CompiledBrandPackage }> = ({ pkg }) => {
  const { color } = pkg;
  const { copiedKey, copy } = useCopyFlash();
  const [format, setFormat] = useState<'hex' | 'oklch'>('hex');

  const SwatchTile: React.FC<{ swatch: ColorSwatch; compact?: boolean }> = ({ swatch, compact }) => {
    const val = format === 'hex' ? swatch.hex : swatch.oklchCss;
    const isCopied = copiedKey === swatch.token;
    return (
      <button
        onClick={() => copy(swatch.token, val)}
        className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014] text-left transition hover:border-white/25"
      >
        <div
          className={`${compact ? 'h-12' : 'h-16'} relative w-full`}
          style={{ backgroundColor: swatch.hex }}
        >
          <span className="absolute right-2 top-2 rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-mono-tech text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
            {isCopied ? 'Copied!' : 'Copy'}
          </span>
        </div>
        <div className="p-2.5 space-y-0.5">
          <div className="truncate text-[11px] font-medium text-zinc-200">{swatch.label}</div>
          <div className="truncate font-mono-tech text-[10px] text-zinc-400">{val}</div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Perceptual Color System · OKLCH Seed {color.seedHue}° / Secondary {color.secondaryHue}°
          </h3>
          <p className="text-xs text-zinc-400">
            {color.temperatureLabel} · {color.chromaLabel}. Click any swatch to copy {format.toUpperCase()}.
          </p>
        </div>
        <div className="flex overflow-hidden rounded-lg border border-white/10 bg-zinc-950 p-0.5">
          {(['hex', 'oklch'] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFormat(fmt)}
              className={`rounded-md px-2.5 py-1 font-mono-tech text-[11px] uppercase ${
                format === fmt ? 'bg-white/15 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Light & Dark Semantic Tokens */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(['dark', 'light'] as const).map((mode) => {
          const pal = color[mode];
          const items = [pal.bg, pal.surface, pal.border, pal.ink, pal.inkMuted, pal.accent, pal.secondary];
          return (
            <div key={mode} className="rounded-xl border border-white/[0.08] bg-[#0e0e12] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
                  {mode} Mode Semantic Palette
                </span>
                <span className="font-mono-tech text-[10px] text-zinc-500">
                  {mode === 'dark' ? 'Irradiation Tuned' : 'Daylight Tuned'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {items.map((sw) => (
                  <SwatchTile key={`${mode}-${sw.token}`} swatch={sw} compact />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 11-step Neutral Ramp & 7-step Accent Ramp */}
      <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0e0e12] p-4">
        <div className="space-y-2">
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
            Tinted Perceptual Neutral Ramp (50–950)
          </div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-11">
            {color.neutralRamp.map((sw) => (
              <button
                key={sw.token}
                onClick={() => copy(sw.token, format === 'hex' ? sw.hex : sw.oklchCss)}
                className="group flex flex-col items-center gap-1 rounded-lg border border-white/[0.06] p-1 hover:border-white/25"
                title={`${sw.label}: ${sw.hex} · ${sw.oklchCss}`}
              >
                <div className="h-10 w-full rounded" style={{ backgroundColor: sw.hex }} />
                <span className="font-mono-tech text-[9px] text-zinc-400">
                  {copiedKey === sw.token ? 'OK' : sw.token.replace('neutral.', '')}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
              Brand Accent OKLCH Ramp (100–700)
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {color.accentRamp.map((sw) => (
                <button
                  key={sw.token}
                  onClick={() => copy(sw.token, format === 'hex' ? sw.hex : sw.oklchCss)}
                  className="flex flex-col items-center gap-1 rounded-lg border border-white/[0.06] p-1 hover:border-white/25"
                  title={`${sw.label}: ${sw.hex} · ${sw.oklchCss}`}
                >
                  <div className="h-10 w-full rounded" style={{ backgroundColor: sw.hex }} />
                  <span className="font-mono-tech text-[9px] text-zinc-400">
                    {copiedKey === sw.token ? 'OK' : sw.token.replace('accent.', '')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 lg:col-span-5">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
              Harmonized Status Tokens
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {Object.values(color.semantic).map((sw) => (
                <button
                  key={sw.token}
                  onClick={() => copy(sw.token, format === 'hex' ? sw.hex : sw.oklchCss)}
                  className="flex flex-col items-center gap-1 rounded-lg border border-white/[0.06] p-1 hover:border-white/25"
                >
                  <div className="h-10 w-full rounded" style={{ backgroundColor: sw.hex }} />
                  <span className="font-mono-tech text-[9px] text-zinc-400">
                    {copiedKey === sw.token ? 'OK' : sw.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* APCA-W3 & WCAG 2.1 Contrast Certification Table */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e12]">
        <div className="border-b border-white/[0.07] px-4 py-3">
          <h4 className="text-xs font-semibold text-white">
            APCA-W3 Perceptual Contrast &amp; WCAG 2.1 Certification Matrix
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] font-mono-tech text-[10px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Context</th>
                <th className="px-4 py-2.5">Specimen</th>
                <th className="px-4 py-2.5">APCA Lc</th>
                <th className="px-4 py-2.5">WCAG 2.1</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {color.contrastMatrix.map((row) => (
                <tr key={row.label} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-2.5 font-medium text-zinc-200">{row.label}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 px-2.5 py-1 font-mono-tech text-[11px]"
                      style={{ backgroundColor: row.bgHex, color: row.fgHex }}
                    >
                      Aa · {row.fgHex}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono-tech text-zinc-200">
                    Lc {Math.abs(row.apcaLc).toFixed(1)}
                  </td>
                  <td className="px-4 py-2.5 font-mono-tech text-zinc-400">
                    {row.wcagRatio.toFixed(2)}:1
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-medium ${
                        row.passLevel === 'AAA'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : row.passLevel === 'AA'
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {row.passLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TYPOGRAPHY & OPTICALLY TUNED LOCKUPS
 * ============================================================================ */
export const TypographyView: React.FC<{ pkg: CompiledBrandPackage }> = ({ pkg }) => {
  const { dna, color, typography } = pkg;
  const [sampleHeadline, setSampleHeadline] = useState(dna.tagline);

  return (
    <div className="space-y-6">
      {/* Font Pairing Summary */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          { role: 'Display & Wordmark', font: typography.display },
          { role: 'Interface & Body', font: typography.body },
          { role: 'Technical & Tokens', font: typography.mono },
        ].map(({ role, font }) => (
          <div key={role} className="rounded-xl border border-white/[0.08] bg-[#101014] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
                {role}
              </span>
              <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono-tech text-[10px] text-zinc-400">
                {font.weight}
              </span>
            </div>
            <div
              className="text-2xl text-white"
              style={{ fontFamily: `'${font.family}', sans-serif`, fontWeight: font.weight }}
            >
              {font.family}
            </div>
            <div className="text-[11px] text-zinc-400 capitalize">
              {font.classification.replace('-', ' ')} · base tracking {font.trackingBase}em
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Live Specimen */}
      <div className="rounded-xl border border-white/[0.08] bg-[#101014] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              Modular Type Scale · {typography.scaleName}
            </span>
            <p className="mt-0.5 text-xs text-zinc-400">{typography.pairingRationale}</p>
          </div>
          <input
            type="text"
            value={sampleHeadline}
            onChange={(e) => setSampleHeadline(e.target.value)}
            placeholder="Type custom specimen text..."
            className="w-64 rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="divide-y divide-white/[0.06]">
          {typography.steps.map((step) => {
            const fam =
              step.familyRole === 'display'
                ? typography.display.family
                : step.familyRole === 'mono'
                  ? typography.mono.family
                  : typography.body.family;
            return (
              <div key={step.token} className="grid grid-cols-1 items-baseline gap-2 py-3.5 md:grid-cols-12">
                <div className="md:col-span-3 space-y-0.5">
                  <div className="text-xs font-medium text-zinc-200">{step.role}</div>
                  <div className="font-mono-tech text-[10px] text-zinc-500">
                    {step.sizePx}px ({step.sizeRem}) · LH {step.lineHeight} · {step.trackingEm}em
                  </div>
                </div>
                <div
                  className="truncate text-zinc-100 md:col-span-9"
                  style={{
                    fontFamily: `'${fam}', sans-serif`,
                    fontSize: `${Math.min(step.sizePx, 44)}px`,
                    fontWeight: step.weight,
                    lineHeight: step.lineHeight,
                    letterSpacing: `${step.trackingEm}em`,
                  }}
                >
                  {step.familyRole === 'mono'
                    ? `${dna.name.toUpperCase()} // OKLCH ${color.seedHue}° · SCALE ${typography.scaleRatio}`
                    : sampleHeadline || dna.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optically Tuned Lockup Sheet */}
      <div className="space-y-3">
        <span className="text-[11px] font-mono-tech uppercase tracking-[0.14em] text-zinc-400">
          Optically Tuned Lockup System (Dark &amp; Light)
        </span>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(['horizontal', 'stacked'] as const).map((layout) => (
            <React.Fragment key={layout}>
              {(['dark', 'light'] as const).map((theme) => (
                <div
                  key={`${layout}-${theme}`}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08]"
                >
                  <div
                    className="flex h-40 items-center justify-center p-6 [&>svg]:max-h-full [&>svg]:max-w-full"
                    style={{
                      backgroundColor: theme === 'dark' ? color.dark.bg.hex : color.light.bg.hex,
                    }}
                    dangerouslySetInnerHTML={{ __html: compileLockupSvg(pkg, layout, theme) }}
                  />
                  <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0e0e12] px-3 py-2 font-mono-tech text-[10px] text-zinc-400">
                    <span className="uppercase">
                      {layout} · {theme}
                    </span>
                    <span>Tracking {typography.wordmarkTrackingEm}em</span>
                  </div>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. GENERATIVE BRAND ASSETS & PROCEDURAL MOTION SANDBOX
 * ============================================================================ */
export const AssetsMotionView: React.FC<{ pkg: CompiledBrandPackage }> = ({ pkg }) => {
  const { dna, mark, color, motion, assets } = pkg;
  const [animReplay, setAnimReplay] = useState(0);
  const [pulseActive, setPulseActive] = useState(false);
  const { copiedKey, copy } = useCopyFlash();

  const downloadSvg = (name: string, svg: string) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyBrand(dna.name)}-${name}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Visualize the Brand DNA cubic-bezier curve analytically
  const [x1, y1, x2, y2] = motion.cubicBezier;
  const bx1 = 16 + x1 * 128;
  const by1 = 104 - y1 * 84;
  const bx2 = 16 + x2 * 128;
  const by2 = 104 - y2 * 84;

  const patternDataUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(assets.seamlessPatternSvg)}")`;

  return (
    <div className="space-y-6">
      <style>{motion.cssKeyframes}</style>

      {/* Motion Identity Sandbox */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <div>
              <h4 className="text-xs font-semibold text-white">Procedural Motion Identity</h4>
              <p className="text-[11px] text-zinc-400">{motion.rationale}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setAnimReplay((k) => k + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/10"
              >
                <Play className="h-3 w-3" /> Assemble
              </button>
              <button
                onClick={() => setPulseActive((p) => !p)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] ${
                  pulseActive
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-white/[0.05] text-zinc-300'
                }`}
              >
                {pulseActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                Loader Pulse
              </button>
            </div>
          </div>

          <div
            className="flex h-56 items-center justify-center p-8"
            style={{ backgroundColor: color.dark.bg.hex, color: color.dark.ink.hex }}
          >
            <div
              key={animReplay}
              className={`${pulseActive ? 'canon-mark-pulse' : 'canon-mark-animated'} ${
                mark.variants.display.width > 120 ? 'w-60' : 'h-28 w-28'
              }`}
              dangerouslySetInnerHTML={{ __html: mark.variants.display.svg }}
            />
          </div>
        </div>

        {/* Easing Curve & CSS Snippet */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#101014] p-4 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">{motion.easingName}</div>
              <div className="font-mono-tech text-[10px] text-zinc-400">{motion.cubicBezierCss}</div>
            </div>
            <button
              onClick={() => copy('motion-css', motion.cssKeyframes)}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] text-zinc-300 hover:bg-white/10"
            >
              {copiedKey === 'motion-css' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              Copy CSS
            </button>
          </div>

          <svg viewBox="0 0 160 120" className="h-32 w-full rounded-lg border border-white/[0.06] bg-zinc-950">
            <line x1="16" y1="104" x2="144" y2="20" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <line x1="16" y1="104" x2={bx1} y2={by1} stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
            <line x1="144" y1="20" x2={bx2} y2={by2} stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
            <path
              d={`M 16 104 C ${bx1} ${by1}, ${bx2} ${by2}, 144 20`}
              fill="none"
              stroke={color.dark.accent.hex}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx={bx1} cy={by1} r="3.5" fill="#fafafa" />
            <circle cx={bx2} cy={by2} r="3.5" fill="#fafafa" />
          </svg>

          <div className="grid grid-cols-3 gap-2 font-mono-tech text-[10px]">
            <div className="rounded-lg bg-zinc-950 p-2">
              <div className="text-zinc-500">DURATION</div>
              <div className="mt-0.5 text-zinc-200">{motion.durationMs}ms</div>
            </div>
            <div className="rounded-lg bg-zinc-950 p-2">
              <div className="text-zinc-500">STAGGER</div>
              <div className="mt-0.5 text-zinc-200">{motion.staggerMs}ms</div>
            </div>
            <div className="rounded-lg bg-zinc-950 p-2">
              <div className="text-zinc-500">PULSE</div>
              <div className="mt-0.5 text-zinc-200">{motion.pulseDurationMs}ms</div>
            </div>
          </div>
        </div>
      </div>

      {/* Generative Brand Assets Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Seamless Brand Tile Pattern */}
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
            <span className="text-xs font-medium text-zinc-200">Seamless Background Pattern</span>
            <button
              onClick={() => downloadSvg('pattern', assets.seamlessPatternSvg)}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
            >
              <Download className="h-3 w-3" /> SVG
            </button>
          </div>
          <div
            className="h-48 w-full"
            style={{
              backgroundImage: patternDataUri,
              backgroundSize: '120px 120px',
            }}
          />
        </div>

        {/* Supergraphic Crop */}
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
            <span className="text-xs font-medium text-zinc-200">Architectural Supergraphic</span>
            <button
              onClick={() => downloadSvg('supergraphic', assets.supergraphicSvg)}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
            >
              <Download className="h-3 w-3" /> SVG
            </button>
          </div>
          <div
            className="h-48 w-full overflow-hidden [&>svg]:h-full [&>svg]:w-full [&>svg]:object-cover"
            dangerouslySetInnerHTML={{ __html: assets.supergraphicSvg }}
          />
        </div>
      </div>

      {/* Full-Width OG Card Preview */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
          <span className="text-xs font-medium text-zinc-200">Open Graph Social Card (1200×630)</span>
          <button
            onClick={() => downloadSvg('og-card', assets.ogCardSvg)}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
          >
            <Download className="h-3 w-3" /> Download SVG
          </button>
        </div>
        <div className="p-4">
          <div
            className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-white/10 shadow-2xl [&>svg]:h-auto [&>svg]:w-full [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: assets.ogCardSvg }}
          />
        </div>
      </div>
    </div>
  );
};
