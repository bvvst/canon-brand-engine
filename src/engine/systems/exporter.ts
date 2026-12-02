import JSZip from 'jszip';
import type { CompiledBrandPackage, LockupLayout } from '../types';
import { generateStandaloneGuidelinesHtml } from './guidelines';
import { round } from '../prng';

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripOuterSvg(svg: string): string {
  return svg.replace(/^<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
}

export function slugifyBrand(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'canon-brand'
  );
}

/**
 * Compile optically-tuned SVG lockups (horizontal, stacked, wordmark, badge).
 */
export function compileLockupSvg(
  pkg: CompiledBrandPackage,
  layout: LockupLayout,
  theme: 'dark' | 'light' = 'dark'
): string {
  const { dna, mark, color, typography } = pkg;
  const ink = theme === 'dark' ? color.dark.ink.hex : color.light.ink.hex;
  const accent = theme === 'dark' ? color.dark.accent.hex : color.light.accent.hex;
  const std = mark.variants.standard;
  const inner = stripOuterSvg(std.svg);

  const displayName =
    typography.wordmarkCase === 'upper'
      ? dna.name.toUpperCase()
      : typography.wordmarkCase === 'lower'
        ? dna.name.toLowerCase()
        : dna.name;

  const isWideMark = std.width > 120;

  if (layout === 'wordmark') {
    if (isWideMark) {
      return std.svg.replace('<svg ', `<svg color="${ink}" `);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 80" width="360" height="80">
  <text x="16" y="54" fill="${ink}" font-family="${escapeXml(typography.display.family)}, sans-serif" font-weight="${typography.display.weight}" font-size="44" letter-spacing="${round(typography.wordmarkTrackingEm * 44, 1)}">${escapeXml(displayName)}</text>
</svg>`;
  }

  if (layout === 'stacked') {
    const markW = isWideMark ? 140 : 76;
    const markX = (260 - markW) / 2;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 176" width="260" height="176">
  <g color="${ink}" transform="translate(${markX} 18)">
    <svg viewBox="${std.viewBox}" width="${markW}" height="76">${inner}</svg>
  </g>
  <text x="130" y="138" text-anchor="middle" fill="${ink}" font-family="${escapeXml(typography.display.family)}, sans-serif" font-weight="${typography.display.weight}" font-size="28" letter-spacing="${round(typography.wordmarkTrackingEm * 28, 1)}">${escapeXml(displayName)}</text>
</svg>`;
  }

  if (layout === 'badge') {
    const bg = theme === 'dark' ? color.dark.surfaceElevated.hex : color.light.surface.hex;
    const border = theme === 'dark' ? color.dark.border.hex : color.light.border.hex;
    const micro = mark.variants.micro;
    const useMicro = isWideMark;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect x="4" y="4" width="112" height="112" rx="28" fill="${bg}" stroke="${border}" stroke-width="2"/>
  <g color="${accent}" transform="translate(26 26)">
    <svg viewBox="${useMicro ? micro.viewBox : std.viewBox}" width="68" height="68">${useMicro ? stripOuterSvg(micro.svg) : inner}</svg>
  </g>
</svg>`;
  }

  // Horizontal lockup: optically matched icon + gap + wordmark
  const markW = isWideMark ? 116 : 56;
  const gap = Math.round(mark.clearSpaceUnit * 1.4);
  const textX = 16 + markW + gap;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 88" width="380" height="88">
  <g color="${ink}" transform="translate(16 16)">
    <svg viewBox="${std.viewBox}" width="${markW}" height="56">${inner}</svg>
  </g>
  <text x="${textX}" y="56" fill="${ink}" font-family="${escapeXml(typography.display.family)}, sans-serif" font-weight="${typography.display.weight}" font-size="34" letter-spacing="${round(typography.wordmarkTrackingEm * 34, 1)}">${escapeXml(displayName)}</text>
</svg>`;
}

/**
 * W3C Design Tokens Community Group (DTCG) JSON export.
 */
export function generateW3cDesignTokens(pkg: CompiledBrandPackage): string {
  const { dna, color, typography, motion, mark } = pkg;
  const neutralTokens: Record<string, { $value: string; $type: string; $description: string }> = {};
  for (const sw of color.neutralRamp) {
    neutralTokens[sw.token.replace('neutral.', '')] = {
      $value: sw.hex,
      $type: 'color',
      $description: sw.oklchCss,
    };
  }
  const accentTokens: Record<string, { $value: string; $type: string; $description: string }> = {};
  for (const sw of color.accentRamp) {
    accentTokens[sw.token.replace('accent.', '')] = {
      $value: sw.hex,
      $type: 'color',
      $description: sw.oklchCss,
    };
  }

  const tokens = {
    $metadata: {
      brand: dna.name,
      generator: 'CANON Brand Identity Engine',
      compiledAt: pkg.compiledAt,
      seedHueOklch: color.seedHue,
      opticalScore: mark.metrics.overall,
    },
    color: {
      light: {
        background: { $value: color.light.bg.hex, $type: 'color' },
        surface: { $value: color.light.surface.hex, $type: 'color' },
        border: { $value: color.light.border.hex, $type: 'color' },
        ink: { $value: color.light.ink.hex, $type: 'color' },
        inkMuted: { $value: color.light.inkMuted.hex, $type: 'color' },
        accent: { $value: color.light.accent.hex, $type: 'color' },
        accentInk: { $value: color.light.accentInk.hex, $type: 'color' },
        secondary: { $value: color.light.secondary.hex, $type: 'color' },
      },
      dark: {
        background: { $value: color.dark.bg.hex, $type: 'color' },
        surface: { $value: color.dark.surface.hex, $type: 'color' },
        border: { $value: color.dark.border.hex, $type: 'color' },
        ink: { $value: color.dark.ink.hex, $type: 'color' },
        inkMuted: { $value: color.dark.inkMuted.hex, $type: 'color' },
        accent: { $value: color.dark.accent.hex, $type: 'color' },
        accentInk: { $value: color.dark.accentInk.hex, $type: 'color' },
        secondary: { $value: color.dark.secondary.hex, $type: 'color' },
      },
      neutral: neutralTokens,
      accent: accentTokens,
      semantic: {
        success: { $value: color.semantic.success.hex, $type: 'color' },
        warning: { $value: color.semantic.warning.hex, $type: 'color' },
        danger: { $value: color.semantic.danger.hex, $type: 'color' },
        info: { $value: color.semantic.info.hex, $type: 'color' },
      },
    },
    typography: {
      fontFamily: {
        display: { $value: typography.display.family, $type: 'fontFamily' },
        body: { $value: typography.body.family, $type: 'fontFamily' },
        mono: { $value: typography.mono.family, $type: 'fontFamily' },
      },
      scaleRatio: { $value: typography.scaleRatio, $type: 'number' },
    },
    motion: {
      easing: { $value: motion.cubicBezier, $type: 'cubicBezier' },
      duration: { $value: `${motion.durationMs}ms`, $type: 'duration' },
      stagger: { $value: `${motion.staggerMs}ms`, $type: 'duration' },
    },
  };

  return JSON.stringify(tokens, null, 2);
}

/**
 * Tailwind CSS v4 `@theme` + Light/Dark CSS custom properties export.
 */
export function generateTailwindThemeCss(pkg: CompiledBrandPackage): string {
  const { dna, color, typography, motion } = pkg;
  return `/* ${dna.name} — Compiled Tailwind v4 Brand Theme (OKLCH + APCA Certified) */
@theme {
  --font-display: "${typography.display.family}", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "${typography.body.family}", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "${typography.mono.family}", ui-monospace, SFMono-Regular, monospace;

  --color-brand-accent: ${color.light.accent.oklchCss};
  --color-brand-secondary: ${color.light.secondary.oklchCss};
${color.neutralRamp.map((s) => `  --color-brand-neutral-${s.token.replace('neutral.', '')}: ${s.oklchCss};`).join('\n')}
${color.accentRamp.map((s) => `  --color-brand-accent-${s.token.replace('accent.', '')}: ${s.oklchCss};`).join('\n')}

  --ease-brand: ${motion.cubicBezierCss};
  --duration-brand: ${motion.durationMs}ms;
}

:root {
  --brand-bg: ${color.light.bg.hex};
  --brand-surface: ${color.light.surface.hex};
  --brand-border: ${color.light.border.hex};
  --brand-ink: ${color.light.ink.hex};
  --brand-ink-muted: ${color.light.inkMuted.hex};
  --brand-accent: ${color.light.accent.hex};
  --brand-accent-ink: ${color.light.accentInk.hex};
}

.dark {
  --brand-bg: ${color.dark.bg.hex};
  --brand-surface: ${color.dark.surface.hex};
  --brand-border: ${color.dark.border.hex};
  --brand-ink: ${color.dark.ink.hex};
  --brand-ink-muted: ${color.dark.inkMuted.hex};
  --brand-accent: ${color.dark.accent.hex};
  --brand-accent-ink: ${color.dark.accentInk.hex};
}

${motion.cssKeyframes}
`;
}

/**
 * Figma Variables JSON export (Light + Dark modes).
 */
export function generateFigmaVariablesJson(pkg: CompiledBrandPackage): string {
  const { dna, color } = pkg;
  const payload = {
    collection: `${dna.name} Brand Tokens`,
    modes: ['Light', 'Dark'],
    variables: [
      { name: 'surface/canvas', type: 'COLOR', valuesByMode: { Light: color.light.bg.hex, Dark: color.dark.bg.hex } },
      { name: 'surface/card', type: 'COLOR', valuesByMode: { Light: color.light.surface.hex, Dark: color.dark.surface.hex } },
      { name: 'border/subtle', type: 'COLOR', valuesByMode: { Light: color.light.border.hex, Dark: color.dark.border.hex } },
      { name: 'ink/primary', type: 'COLOR', valuesByMode: { Light: color.light.ink.hex, Dark: color.dark.ink.hex } },
      { name: 'ink/muted', type: 'COLOR', valuesByMode: { Light: color.light.inkMuted.hex, Dark: color.dark.inkMuted.hex } },
      { name: 'accent/primary', type: 'COLOR', valuesByMode: { Light: color.light.accent.hex, Dark: color.dark.accent.hex } },
      { name: 'accent/on-primary', type: 'COLOR', valuesByMode: { Light: color.light.accentInk.hex, Dark: color.dark.accentInk.hex } },
      { name: 'accent/secondary', type: 'COLOR', valuesByMode: { Light: color.light.secondary.hex, Dark: color.dark.secondary.hex } },
    ],
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Production `<BrandMark />` React + TypeScript component with automatic optical sizing
 * (switches to the 16px micro-compensated SVG automatically when `size <= 22`!).
 */
export function generateReactBrandComponent(pkg: CompiledBrandPackage): string {
  const { dna, mark, motion } = pkg;
  const safeName = dna.name.replace(/[^a-zA-Z0-9]/g, '') || 'Brand';
  return `import React from 'react';

export interface ${safeName}MarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Pixel size — automatically switches to optical micro-16 geometry when <= 22px */
  size?: number;
  /** Force a specific optical variant */
  variant?: 'auto' | 'display' | 'standard' | 'micro' | 'mono';
  /** Enable procedural DNA motion reveal */
  animated?: boolean;
}

const SVGS = {
  display: ${JSON.stringify(mark.variants.display.svg)},
  standard: ${JSON.stringify(mark.variants.standard.svg)},
  micro: ${JSON.stringify(mark.variants.micro.svg)},
  mono: ${JSON.stringify(mark.variants.mono.svg)},
} as const;

export function ${safeName}Mark({
  size = 40,
  variant = 'auto',
  animated = false,
  className = '',
  style,
  ...rest
}: ${safeName}MarkProps) {
  const resolved =
    variant === 'auto'
      ? size <= 22
        ? 'micro'
        : size >= 96
          ? 'display'
          : 'standard'
      : variant;

  return (
    <span
      role="img"
      aria-label=${JSON.stringify(dna.name)}
      className={\`inline-block \${animated ? 'canon-mark-animated' : ''} \${className}\`}
      style={{
        width: size,
        height: size,
        lineHeight: 0,
        transition: 'transform ${motion.durationMs}ms ${motion.cubicBezierCss}',
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: SVGS[resolved] }}
      {...rest}
    />
  );
}
`;
}

/**
 * Rasterize an SVG string to a PNG Blob in the browser using an offscreen Canvas.
 */
async function svgToPngBlob(svg: string, width: number, height: number, bgHex?: string): Promise<Blob | null> {
  if (
    typeof document === 'undefined' ||
    typeof Image === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return null;
  }
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('SVG rasterize failed'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (bgHex) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Compile the complete, studio-ready production Brand Package into a downloadable ZIP archive.
 */
export async function buildBrandPackageZip(pkg: CompiledBrandPackage): Promise<{
  blob: Blob;
  bytes: Uint8Array;
  filename: string;
  fileList: string[];
}> {
  const zip = new JSZip();
  const slug = slugifyBrand(pkg.dna.name);
  const root = zip.folder(`${slug}-brand-kit`)!;
  const files: string[] = [];

  const addFile = (path: string, content: string | Blob) => {
    root.file(path, content);
    files.push(path);
  };

  // 1. Responsive Mark Family SVGs
  const coloredSvg = (raw: string, hex: string) => raw.replace('<svg ', `<svg color="${hex}" `);
  addFile('logos/mark-display.svg', pkg.mark.variants.display.svg);
  addFile('logos/mark-standard.svg', pkg.mark.variants.standard.svg);
  addFile('logos/mark-micro-16.svg', pkg.mark.variants.micro.svg);
  addFile('logos/mark-mono-dark.svg', coloredSvg(pkg.mark.variants.mono.svg, pkg.color.light.ink.hex));
  addFile('logos/mark-mono-light.svg', coloredSvg(pkg.mark.variants.mono.svg, pkg.color.dark.ink.hex));

  // 2. Optically Tuned Lockups
  addFile('logos/lockup-horizontal-dark.svg', compileLockupSvg(pkg, 'horizontal', 'dark'));
  addFile('logos/lockup-horizontal-light.svg', compileLockupSvg(pkg, 'horizontal', 'light'));
  addFile('logos/lockup-stacked-dark.svg', compileLockupSvg(pkg, 'stacked', 'dark'));
  addFile('logos/lockup-stacked-light.svg', compileLockupSvg(pkg, 'stacked', 'light'));
  addFile('logos/wordmark-dark.svg', compileLockupSvg(pkg, 'wordmark', 'dark'));
  addFile('logos/wordmark-light.svg', compileLockupSvg(pkg, 'wordmark', 'light'));

  // 3. Generative Brand Assets
  addFile('assets/og-card-1200x630.svg', pkg.assets.ogCardSvg);
  addFile('assets/pattern-seamless.svg', pkg.assets.seamlessPatternSvg);
  addFile('assets/supergraphic.svg', pkg.assets.supergraphicSvg);
  addFile('assets/app-icon.svg', pkg.assets.appIconSvg);
  addFile('assets/favicon.svg', pkg.assets.faviconSvg);

  // 4. Rasterized PNGs (when running in browser with Canvas)
  const pngSpecs: { name: string; svg: string; w: number; h: number }[] = [
    { name: 'logos/png/favicon-16.png', svg: pkg.assets.faviconSvg, w: 16, h: 16 },
    { name: 'logos/png/favicon-32.png', svg: pkg.assets.faviconSvg, w: 32, h: 32 },
    { name: 'logos/png/apple-touch-icon-180.png', svg: pkg.assets.appIconSvg, w: 180, h: 180 },
    { name: 'logos/png/app-icon-512.png', svg: pkg.assets.appIconSvg, w: 512, h: 512 },
    { name: 'logos/png/mark-1024-dark.png', svg: coloredSvg(pkg.mark.variants.display.svg, pkg.color.light.ink.hex), w: 1024, h: 1024 },
  ];
  for (const spec of pngSpecs) {
    const png = await svgToPngBlob(spec.svg, spec.w, spec.h);
    if (png) addFile(spec.name, png);
  }

  // 5. Design Tokens & Code Artifacts
  addFile('tokens/design-tokens.json', generateW3cDesignTokens(pkg));
  addFile('tokens/theme.css', generateTailwindThemeCss(pkg));
  addFile('tokens/figma-variables.json', generateFigmaVariablesJson(pkg));
  addFile('code/BrandMark.tsx', generateReactBrandComponent(pkg));
  addFile(
    'code/manifest.webmanifest',
    JSON.stringify(
      {
        name: pkg.dna.name,
        short_name: pkg.dna.name.slice(0, 12),
        description: pkg.dna.tagline,
        theme_color: pkg.color.dark.accent.hex,
        background_color: pkg.color.dark.bg.hex,
        display: 'standalone',
        icons: [
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      null,
      2
    )
  );

  // 6. Living Standalone Brand Guidelines & Genome
  addFile('guidelines/brand-guidelines.html', generateStandaloneGuidelinesHtml(pkg));
  addFile(
    'brand-dna.json',
    JSON.stringify(
      {
        version: 1,
        compiledAt: pkg.compiledAt,
        dna: pkg.dna,
        genome: pkg.mark.genome,
        metrics: {
          overall: pkg.mark.metrics.overall,
          microLegibility: pkg.mark.metrics.microLegibility,
          opticalBalance: pkg.mark.metrics.opticalBalance,
          inkCoveragePct: pkg.mark.metrics.inkCoveragePct,
          vectorEconomy: pkg.mark.metrics.vectorEconomy,
        },
      },
      null,
      2
    )
  );

  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
  return {
    blob,
    bytes,
    filename: `${slug}-brand-kit.zip`,
    fileList: files,
  };
}
