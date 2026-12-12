import opentype from 'opentype.js';
import type { BrandDNAAxes, FontSpec } from '../types';
import { clamp, round } from '../prng';

export const BUNDLED_FONTS: readonly FontSpec[] = [
  {
    id: 'space-grotesk-bold',
    family: 'Space Grotesk',
    file: 'SpaceGrotesk-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'geometric-sans',
    axesAffinity: { geometry: 0.85, era: 0.75, sharpness: 0.6, mass: 0.45, warmth: -0.3 },
    trackingBase: -0.03,
    xHeightRatio: 0.52,
  },
  {
    id: 'space-grotesk-medium',
    family: 'Space Grotesk',
    file: 'SpaceGrotesk-Medium.ttf',
    weight: 500,
    style: 'normal',
    classification: 'geometric-sans',
    axesAffinity: { geometry: 0.8, era: 0.7, sharpness: 0.45, mass: -0.15, warmth: -0.25 },
    trackingBase: -0.02,
    xHeightRatio: 0.52,
  },
  {
    id: 'inter-bold',
    family: 'Inter',
    file: 'Inter-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'neo-grotesk',
    axesAffinity: { geometry: 0.75, era: 0.45, sharpness: 0.55, mass: 0.35, warmth: -0.45, chroma: -0.3 },
    trackingBase: -0.035,
    xHeightRatio: 0.54,
  },
  {
    id: 'inter-regular',
    family: 'Inter',
    file: 'Inter-Regular.ttf',
    weight: 400,
    style: 'normal',
    classification: 'neo-grotesk',
    axesAffinity: { geometry: 0.7, era: 0.4, sharpness: 0.3, mass: -0.4, warmth: -0.35 },
    trackingBase: -0.015,
    xHeightRatio: 0.54,
  },
  {
    id: 'syne-extrabold',
    family: 'Syne',
    file: 'Syne-ExtraBold.ttf',
    weight: 800,
    style: 'normal',
    classification: 'expressive-display',
    axesAffinity: { geometry: 0.35, era: 0.9, tension: 0.8, mass: 0.85, chroma: 0.7, sharpness: 0.3 },
    trackingBase: -0.04,
    xHeightRatio: 0.5,
  },
  {
    id: 'syne-semibold',
    family: 'Syne',
    file: 'Syne-SemiBold.ttf',
    weight: 600,
    style: 'normal',
    classification: 'expressive-display',
    axesAffinity: { geometry: 0.3, era: 0.8, tension: 0.6, mass: 0.25, chroma: 0.5 },
    trackingBase: -0.025,
    xHeightRatio: 0.5,
  },
  {
    id: 'fraunces-bold',
    family: 'Fraunces',
    file: 'Fraunces-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'editorial-serif',
    axesAffinity: { geometry: -0.5, era: -0.75, warmth: 0.85, mass: 0.35, sharpness: -0.4 },
    trackingBase: -0.025,
    xHeightRatio: 0.48,
  },
  {
    id: 'instrument-serif',
    family: 'Instrument Serif',
    file: 'InstrumentSerif-Regular.ttf',
    weight: 400,
    style: 'normal',
    classification: 'editorial-serif',
    axesAffinity: { geometry: -0.35, era: -0.9, warmth: 0.45, mass: -0.5, sharpness: 0.25, tension: -0.4 },
    trackingBase: -0.01,
    xHeightRatio: 0.45,
  },
  {
    id: 'outfit-bold',
    family: 'Outfit',
    file: 'Outfit-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'geometric-sans',
    axesAffinity: { geometry: 0.65, era: 0.35, warmth: 0.3, mass: 0.3, sharpness: -0.35 },
    trackingBase: -0.02,
    xHeightRatio: 0.53,
  },
  {
    id: 'outfit-regular',
    family: 'Outfit',
    file: 'Outfit-Regular.ttf',
    weight: 400,
    style: 'normal',
    classification: 'geometric-sans',
    axesAffinity: { geometry: 0.55, era: 0.25, warmth: 0.35, mass: -0.35, sharpness: -0.3 },
    trackingBase: -0.01,
    xHeightRatio: 0.53,
  },
  {
    id: 'plus-jakarta-bold',
    family: 'Plus Jakarta Sans',
    file: 'PlusJakartaSans-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'humanist-sans',
    axesAffinity: { geometry: 0.4, era: 0.5, warmth: 0.4, mass: 0.3, chroma: 0.45, sharpness: -0.2 },
    trackingBase: -0.025,
    xHeightRatio: 0.53,
  },
  {
    id: 'plus-jakarta-regular',
    family: 'Plus Jakarta Sans',
    file: 'PlusJakartaSans-Regular.ttf',
    weight: 400,
    style: 'normal',
    classification: 'humanist-sans',
    axesAffinity: { geometry: 0.35, era: 0.4, warmth: 0.45, mass: -0.3, sharpness: -0.2 },
    trackingBase: -0.01,
    xHeightRatio: 0.53,
  },
  {
    id: 'unbounded-bold',
    family: 'Unbounded',
    file: 'Unbounded-Bold.ttf',
    weight: 700,
    style: 'normal',
    classification: 'expressive-display',
    axesAffinity: { geometry: 0.85, era: 0.85, mass: 0.8, tension: 0.55, sharpness: 0.4 },
    trackingBase: -0.03,
    xHeightRatio: 0.55,
  },
  {
    id: 'jetbrains-mono',
    family: 'JetBrains Mono',
    file: 'JetBrainsMono-Medium.ttf',
    weight: 500,
    style: 'normal',
    classification: 'technical-mono',
    axesAffinity: { geometry: 0.9, era: 0.95, warmth: -0.8, complexity: 0.5, sharpness: 0.65 },
    trackingBase: -0.02,
    xHeightRatio: 0.55,
  },
];

const fontCache = new Map<string, opentype.Font>();
const loadingPromises = new Map<string, Promise<opentype.Font | null>>();

export function getFontSpecById(id: string): FontSpec {
  return BUNDLED_FONTS.find((f) => f.id === id) ?? BUNDLED_FONTS[0];
}

export function getLoadedFont(id: string): opentype.Font | null {
  return fontCache.get(id) ?? null;
}

export function areCoreFontsLoaded(): boolean {
  return fontCache.size >= 4;
}

/**
 * Load a single bundled TTF font into opentype.js (works in browser via fetch).
 */
export async function loadFontById(id: string): Promise<opentype.Font | null> {
  const existing = fontCache.get(id);
  if (existing) return existing;

  const inflight = loadingPromises.get(id);
  if (inflight) return inflight;

  const spec = getFontSpecById(id);
  const promise = (async () => {
    try {
      const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
      const prefix = base.endsWith('/') ? base : `${base}/`;
      const res = await fetch(`${prefix}fonts/${spec.file}`);
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      const parsed = opentype.parse(buf);
      fontCache.set(id, parsed);
      return parsed;
    } catch {
      return null;
    }
  })();

  loadingPromises.set(id, promise);
  return promise;
}

/**
 * Preload all display fonts used by the Monogram & Wordmark engines.
 */
export async function preloadBrandFonts(): Promise<number> {
  const displayIds = [
    'space-grotesk-bold',
    'inter-bold',
    'syne-extrabold',
    'fraunces-bold',
    'instrument-serif',
    'outfit-bold',
    'plus-jakarta-bold',
    'unbounded-bold',
    'jetbrains-mono',
  ];
  await Promise.all(displayIds.map(loadFontById));
  return fontCache.size;
}

/**
 * Register a pre-parsed font directly (used by Node/Vitest tests).
 */
export function registerParsedFont(id: string, font: opentype.Font): void {
  fontCache.set(id, font);
}

/**
 * Pick the best display font ID for a given Brand DNA via cosine/affinity scoring.
 */
export function selectBestDisplayFontId(axes: BrandDNAAxes, offsetIndex = 0): string {
  const candidates = BUNDLED_FONTS.filter((f) => f.weight >= 600 || f.id === 'instrument-serif' || f.id === 'jetbrains-mono');
  const scored = candidates.map((spec) => {
    let score = 0;
    let count = 0;
    for (const [k, v] of Object.entries(spec.axesAffinity)) {
      const target = axes[k as keyof BrandDNAAxes];
      if (typeof v === 'number' && typeof target === 'number') {
        score += 1 - Math.abs(target - v) * 0.5;
        count++;
      }
    }
    return { id: spec.id, score: count > 0 ? score / count : 0.5 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[offsetIndex % scored.length].id;
}

export interface NormalizedGlyphPath {
  d: string;
  bbox: { x1: number; y1: number; x2: number; y2: number; width: number; height: number };
  scale: number;
  tx: number;
  ty: number;
  commandCount: number;
}

/**
 * Extract real vector Bézier outline for text using opentype.js,
 * normalized & optically centered inside a target box [targetX..targetX+targetW, targetY..targetY+targetH].
 */
export function extractNormalizedGlyphPath(
  fontId: string,
  text: string,
  box: { x: number; y: number; w: number; h: number },
  trackingEm = -0.02
): NormalizedGlyphPath | null {
  const font = fontCache.get(fontId) ?? fontCache.values().next().value;
  if (!font || !text.trim()) return null;

  const fontSize = 100;
  const glyphs = font.stringToGlyphs(text);
  const path = new opentype.Path();
  let xCursor = 0;
  const scale = fontSize / font.unitsPerEm;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const gPath = g.getPath(xCursor, 0, fontSize);
    for (const cmd of gPath.commands) {
      path.commands.push(cmd);
    }
    const adv = (g.advanceWidth ?? font.unitsPerEm * 0.5) * scale;
    const kern = i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) * scale : 0;
    xCursor += adv + kern + trackingEm * fontSize;
  }

  const rawBox = path.getBoundingBox();
  const rw = rawBox.x2 - rawBox.x1;
  const rh = rawBox.y2 - rawBox.y1;
  if (rw < 0.01 || rh < 0.01) return null;

  const fitScale = Math.min(box.w / rw, box.h / rh);
  const scaledW = rw * fitScale;
  const scaledH = rh * fitScale;
  const tx = box.x + (box.w - scaledW) / 2 - rawBox.x1 * fitScale;
  const ty = box.y + (box.h - scaledH) / 2 - rawBox.y1 * fitScale;

  // Bake the transform directly into clean SVG path commands so exported SVGs need no nested <g transform>
  const transformed = new opentype.Path();
  for (const cmd of path.commands) {
    if (cmd.type === 'M' || cmd.type === 'L') {
      transformed.commands.push({
        type: cmd.type,
        x: round(cmd.x * fitScale + tx, 2),
        y: round(cmd.y * fitScale + ty, 2),
      });
    } else if (cmd.type === 'Q') {
      transformed.commands.push({
        type: 'Q',
        x1: round(cmd.x1 * fitScale + tx, 2),
        y1: round(cmd.y1 * fitScale + ty, 2),
        x: round(cmd.x * fitScale + tx, 2),
        y: round(cmd.y * fitScale + ty, 2),
      });
    } else if (cmd.type === 'C') {
      transformed.commands.push({
        type: 'C',
        x1: round(cmd.x1 * fitScale + tx, 2),
        y1: round(cmd.y1 * fitScale + ty, 2),
        x2: round(cmd.x2 * fitScale + tx, 2),
        y2: round(cmd.y2 * fitScale + ty, 2),
        x: round(cmd.x * fitScale + tx, 2),
        y: round(cmd.y * fitScale + ty, 2),
      });
    } else {
      transformed.commands.push({ type: 'Z' });
    }
  }

  const d = transformed.toPathData(2);
  return {
    d,
    bbox: {
      x1: round(box.x + (box.w - scaledW) / 2, 2),
      y1: round(box.y + (box.h - scaledH) / 2, 2),
      x2: round(box.x + (box.w + scaledW) / 2, 2),
      y2: round(box.y + (box.h + scaledH) / 2, 2),
      width: round(scaledW, 2),
      height: round(scaledH, 2),
    },
    scale: fitScale,
    tx,
    ty,
    commandCount: transformed.commands.length,
  };
}

/**
 * Extract smart initials from a brand name (e.g., "Aesthetic Engineering" -> "AE", "Kestrel" -> "K" or "KE").
 */
export function extractInitials(name: string, maxChars: 1 | 2 = 2): string {
  const clean = name.trim().replace(/[^a-zA-Z0-9\s-]/g, '');
  if (!clean) return 'C';
  const words = clean.split(/[\s-]+/).filter(Boolean);
  if (maxChars === 1) return words[0][0].toUpperCase();
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  // Check CamelCase e.g. "OpenAI" -> "OA"
  const camel = words[0].match(/[A-Z][a-z]*/g);
  if (camel && camel.length >= 2) {
    return (camel[0][0] + camel[1][0]).toUpperCase();
  }
  return words[0][0].toUpperCase();
}

export function computeWordmarkTracking(axes: BrandDNAAxes): number {
  // Architectural/avant-garde -> slightly tighter or crisp wide-caps; heritage -> classic optical tracking
  const base = -0.032 + (1 - clamp((axes.mass + 1) * 0.5, 0, 1)) * 0.025;
  return round(base, 3);
}
