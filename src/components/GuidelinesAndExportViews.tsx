import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import type { CompiledBrandPackage } from '../engine/types';
import {
  generateFigmaVariablesJson,
  generateReactBrandComponent,
  generateTailwindThemeCss,
  generateW3cDesignTokens,
  slugifyBrand,
} from '../engine/systems/exporter';
import { generateStandaloneGuidelinesHtml } from '../engine/systems/guidelines';

/* ============================================================================
 * 4. LIVING BRAND GUIDELINES SPECIMEN (Auto-generated Do / Don't & Rules)
 * ============================================================================ */
export const LivingGuidelinesView: React.FC<{ pkg: CompiledBrandPackage }> = ({ pkg }) => {
  const { dna, mark, color, typography } = pkg;

  const openStandalone = () => {
    const html = generateStandaloneGuidelinesHtml(pkg);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const downloadHtml = () => {
    const html = generateStandaloneGuidelinesHtml(pkg);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyBrand(dna.name)}-brand-guidelines.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isWide = mark.variants.standard.width > 120;

  return (
    <div className="space-y-6">
      {/* Guidelines Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#101014] p-5">
        <div className="space-y-1">
          <div className="text-[10px] font-mono-tech uppercase tracking-[0.16em] text-zinc-500">
            Living Brand Guidelines · Auto-Compiled Specimen
          </div>
          <h3 className="text-lg font-semibold text-white">{dna.name} Identity Standard</h3>
          <p className="max-w-xl text-xs text-zinc-400">{dna.rationale}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openStandalone}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open Full Web Specimen
          </button>
          <button
            onClick={downloadHtml}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" /> Download HTML
          </button>
        </div>
      </div>

      {/* Auto-Generated Visual Do & Don't Cards */}
      <div className="space-y-3">
        <span className="text-[11px] font-mono-tech uppercase tracking-[0.14em] text-zinc-400">
          Usage Governance · Automated Do &amp; Don&apos;t Rules
        </span>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {/* DO: Proper Clear Space & Optical Polarity */}
          <div className="overflow-hidden rounded-xl border border-emerald-500/25 bg-[#101014]">
            <div
              className="flex h-36 items-center justify-center p-6"
              style={{ backgroundColor: color.dark.bg.hex, color: color.dark.ink.hex }}
            >
              <div className="relative flex items-center justify-center rounded border border-dashed border-emerald-400/40 p-5">
                <div
                  className={isWide ? 'w-28' : 'h-12 w-12'}
                  dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
                />
              </div>
            </div>
            <div className="p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> DO · Respect Clear Space
              </div>
              <p className="text-[11px] text-zinc-400">
                Maintain ≥ {mark.clearSpaceUnit}u exclusion zone and use the 16px micro variant below 22px.
              </p>
            </div>
          </div>

          {/* DON'T: Non-uniform stretch */}
          <div className="overflow-hidden rounded-xl border border-rose-500/25 bg-[#101014]">
            <div
              className="flex h-36 items-center justify-center p-6"
              style={{ backgroundColor: color.dark.bg.hex, color: color.dark.ink.hex }}
            >
              <div
                className={isWide ? 'w-28' : 'h-12 w-12'}
                style={{ transform: 'scaleX(1.65) scaleY(0.65)' }}
                dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
              />
            </div>
            <div className="p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
                <XCircle className="h-3.5 w-3.5" /> DON&apos;T · Distort Aspect
              </div>
              <p className="text-[11px] text-zinc-400">
                Never stretch, squash, or shear analytical construction proportions.
              </p>
            </div>
          </div>

          {/* DON'T: Low Contrast / APCA Failure */}
          <div className="overflow-hidden rounded-xl border border-rose-500/25 bg-[#101014]">
            <div
              className="flex h-36 items-center justify-center p-6"
              style={{ backgroundColor: color.dark.surface.hex, color: color.dark.border.hex }}
            >
              <div
                className={isWide ? 'w-28' : 'h-12 w-12'}
                style={{ opacity: 0.45 }}
                dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
              />
            </div>
            <div className="p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
                <XCircle className="h-3.5 w-3.5" /> DON&apos;T · Fail APCA Contrast
              </div>
              <p className="text-[11px] text-zinc-400">
                Always pair marks with certified APCA Lc ≥ 60 foreground/background tokens.
              </p>
            </div>
          </div>

          {/* DON'T: Heavy Glow / Uncalibrated Drop Shadow */}
          <div className="overflow-hidden rounded-xl border border-rose-500/25 bg-[#101014]">
            <div
              className="flex h-36 items-center justify-center p-6"
              style={{ backgroundColor: color.dark.bg.hex, color: '#ff2ec4' }}
            >
              <div
                className={isWide ? 'w-28' : 'h-12 w-12'}
                style={{ filter: 'drop-shadow(0 6px 8px #00f0ff) blur(0.9px)' }}
                dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
              />
            </div>
            <div className="p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
                <XCircle className="h-3.5 w-3.5" /> DON&apos;T · Apply Off-System FX
              </div>
              <p className="text-[11px] text-zinc-400">
                Never add arbitrary neon blurs, uncalibrated shadows, or off-palette hues.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Summary Spec Card */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#101014] p-4 space-y-1.5">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
            Mark Architecture
          </div>
          <div className="text-sm font-medium text-white">{mark.genome.title}</div>
          <p className="text-xs text-zinc-400">
            Territory: {mark.genome.territoryLabel}. Minimum screen size {mark.minSizePx}px with automatic micro optical sizing.
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#101014] p-4 space-y-1.5">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
            Typography Discipline
          </div>
          <div className="text-sm font-medium text-white">
            {typography.display.family} + {typography.body.family}
          </div>
          <p className="text-xs text-zinc-400">
            Modular ratio {typography.scaleName}, wordmark optical tracking {typography.wordmarkTrackingEm}em.
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#101014] p-4 space-y-1.5">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
            Color Governance
          </div>
          <div className="text-sm font-medium text-white">
            OKLCH {color.seedHue}° ({color.chromaLabel})
          </div>
          <p className="text-xs text-zinc-400">
            All foreground/background pairs verified via APCA-W3 Lc and WCAG 2.1 across light &amp; dark themes.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. PRODUCTION CODE & BRAND PACKAGE ZIP EXPORTER
 * ============================================================================ */
export const CodeExportView: React.FC<{
  pkg: CompiledBrandPackage;
  exporting: boolean;
  onExportZip: () => void;
}> = ({ pkg, exporting, onExportZip }) => {
  const [activeFile, setActiveFile] = useState<'tailwind' | 'w3c' | 'react' | 'figma' | 'dna'>('tailwind');
  const [copied, setCopied] = useState(false);

  const files = {
    tailwind: {
      name: 'tokens/theme.css',
      label: 'Tailwind v4 CSS',
      content: generateTailwindThemeCss(pkg),
    },
    w3c: {
      name: 'tokens/design-tokens.json',
      label: 'W3C Design Tokens',
      content: generateW3cDesignTokens(pkg),
    },
    react: {
      name: 'code/BrandMark.tsx',
      label: 'React <BrandMark />',
      content: generateReactBrandComponent(pkg),
    },
    figma: {
      name: 'tokens/figma-variables.json',
      label: 'Figma Variables',
      content: generateFigmaVariablesJson(pkg),
    },
    dna: {
      name: 'brand-dna.json',
      label: 'Brand DNA Genome',
      content: JSON.stringify(
        {
          dna: pkg.dna,
          genome: pkg.mark.genome,
          opticalMetrics: {
            overall: pkg.mark.metrics.overall,
            microLegibility: pkg.mark.metrics.microLegibility,
            opticalBalance: pkg.mark.metrics.opticalBalance,
            inkCoveragePct: pkg.mark.metrics.inkCoveragePct,
            vectorEconomy: pkg.mark.metrics.vectorEconomy,
          },
        },
        null,
        2
      ),
    },
  };

  const current = files[activeFile];

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const manifestItems = [
    'logos/mark-display.svg, mark-standard.svg, mark-micro-16.svg, mark-mono-dark/light.svg',
    'logos/lockup-horizontal, lockup-stacked, wordmark (Dark & Light SVGs)',
    'logos/png/favicon-16, favicon-32, apple-touch-icon-180, app-icon-512, mark-1024',
    'assets/og-card-1200x630.svg, pattern-seamless.svg, supergraphic.svg, app-icon.svg',
    'tokens/design-tokens.json (W3C), theme.css (Tailwind v4), figma-variables.json',
    'code/BrandMark.tsx (Auto Optical-Sizing React Component) + manifest.webmanifest',
    'guidelines/brand-guidelines.html (Standalone Interactive Web Brand Book) + brand-dna.json',
  ];

  return (
    <div className="space-y-5">
      {/* Hero ZIP Download Card */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/15 bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-5 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <FileArchive className="h-4 w-4 text-zinc-200" />
            <h3 className="text-sm font-semibold text-white">
              Complete Production Brand Package (.ZIP)
            </h3>
          </div>
          <p className="text-xs text-zinc-400">
            Compiles ~26 production vector, raster PNG, token, React, Figma, and HTML guideline artifacts in your browser.
          </p>
          <ul className="grid grid-cols-1 gap-1 pt-1 text-[11px] font-mono-tech text-zinc-400 xl:grid-cols-2">
            {manifestItems.map((line) => (
              <li key={line} className="truncate">
                • {line}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={onExportZip}
          disabled={exporting}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200 disabled:opacity-50"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {exporting ? 'Building Package...' : `Download ${slugifyBrand(pkg.dna.name)}-brand-kit.zip`}
        </button>
      </div>

      {/* Live Code Artifact Previewer */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e12]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(files) as (keyof typeof files)[]).map((key) => (
              <button
                key={key}
                onClick={() => setActiveFile(key)}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  activeFile === key
                    ? 'bg-white/12 text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                {files[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono-tech text-[10px] text-zinc-500 sm:inline">
              {current.name}
            </span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/10"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <pre className="max-h-[420px] overflow-auto p-4 font-mono-tech text-[11px] leading-relaxed text-zinc-300">
          <code>{current.content}</code>
        </pre>
      </div>
    </div>
  );
};
