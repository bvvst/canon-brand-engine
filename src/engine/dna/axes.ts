import type { BrandDNAAxes, DNAAxisKey } from '../types';
import { clamp, lerp } from '../prng';

export interface AxisMeta {
  key: DNAAxisKey;
  label: string;
  lowLabel: string;
  highLabel: string;
  description: string;
}

export const DNA_AXES_META: readonly AxisMeta[] = [
  {
    key: 'geometry',
    label: 'Geometry',
    lowLabel: 'Organic',
    highLabel: 'Strict Grid',
    description: 'Controls fluid curves & natural inflection vs. Swiss grid & mathematical primitives.',
  },
  {
    key: 'mass',
    label: 'Mass',
    lowLabel: 'Hairline',
    highLabel: 'Monolithic',
    description: 'Controls optical weight, stroke thickness, ink coverage, and visual gravity.',
  },
  {
    key: 'tension',
    label: 'Tension',
    lowLabel: 'Calm',
    highLabel: 'Kinetic',
    description: 'Controls bilateral stillness vs. dynamic diagonal cuts, asymmetry, and motion spring.',
  },
  {
    key: 'era',
    label: 'Era',
    lowLabel: 'Heritage',
    highLabel: 'Avant-Garde',
    description: 'Controls editorial serif heritage vs. futuristic technical precision.',
  },
  {
    key: 'warmth',
    label: 'Warmth',
    lowLabel: 'Clinical',
    highLabel: 'Tactile',
    description: 'Controls cool architectural neutrality vs. warm human surfaces & organic chroma.',
  },
  {
    key: 'chroma',
    label: 'Chroma',
    lowLabel: 'Restrained',
    highLabel: 'Expressive',
    description: 'Controls achromatic Swiss minimalism vs. bold high-chroma OKLCH accents.',
  },
  {
    key: 'complexity',
    label: 'Structure',
    lowLabel: 'Essential',
    highLabel: 'Engineered',
    description: 'Controls iconic single-gesture simplicity vs. layered modular construction.',
  },
  {
    key: 'sharpness',
    label: 'Terminals',
    lowLabel: 'Sculpted',
    highLabel: 'Architectural',
    description: 'Controls generous analytical fillets vs. razor-sharp mitered edges.',
  },
] as const;

export const DNA_AXIS_KEYS: readonly DNAAxisKey[] = DNA_AXES_META.map((a) => a.key);

export const DEFAULT_AXES: BrandDNAAxes = {
  geometry: 0.65,
  mass: 0.25,
  tension: 0.15,
  era: 0.55,
  warmth: -0.25,
  chroma: -0.15,
  complexity: -0.1,
  sharpness: 0.45,
};

export function clampAxes(axes: Partial<BrandDNAAxes>, base: BrandDNAAxes = DEFAULT_AXES): BrandDNAAxes {
  return {
    geometry: clamp(axes.geometry ?? base.geometry, -1, 1),
    mass: clamp(axes.mass ?? base.mass, -1, 1),
    tension: clamp(axes.tension ?? base.tension, -1, 1),
    era: clamp(axes.era ?? base.era, -1, 1),
    warmth: clamp(axes.warmth ?? base.warmth, -1, 1),
    chroma: clamp(axes.chroma ?? base.chroma, -1, 1),
    complexity: clamp(axes.complexity ?? base.complexity, -1, 1),
    sharpness: clamp(axes.sharpness ?? base.sharpness, -1, 1),
  };
}

export function applyAxesDelta(base: BrandDNAAxes, delta: Partial<BrandDNAAxes>): BrandDNAAxes {
  return {
    geometry: clamp(base.geometry + (delta.geometry ?? 0), -1, 1),
    mass: clamp(base.mass + (delta.mass ?? 0), -1, 1),
    tension: clamp(base.tension + (delta.tension ?? 0), -1, 1),
    era: clamp(base.era + (delta.era ?? 0), -1, 1),
    warmth: clamp(base.warmth + (delta.warmth ?? 0), -1, 1),
    chroma: clamp(base.chroma + (delta.chroma ?? 0), -1, 1),
    complexity: clamp(base.complexity + (delta.complexity ?? 0), -1, 1),
    sharpness: clamp(base.sharpness + (delta.sharpness ?? 0), -1, 1),
  };
}

export function blendAxes(a: BrandDNAAxes, b: BrandDNAAxes, t: number): BrandDNAAxes {
  const k = clamp(t, 0, 1);
  return {
    geometry: lerp(a.geometry, b.geometry, k),
    mass: lerp(a.mass, b.mass, k),
    tension: lerp(a.tension, b.tension, k),
    era: lerp(a.era, b.era, k),
    warmth: lerp(a.warmth, b.warmth, k),
    chroma: lerp(a.chroma, b.chroma, k),
    complexity: lerp(a.complexity, b.complexity, k),
    sharpness: lerp(a.sharpness, b.sharpness, k),
  };
}

export function weightedBlendAxes(entries: readonly { axes: BrandDNAAxes; weight: number }[]): BrandDNAAxes {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  if (total <= 0) return { ...DEFAULT_AXES };
  const out: BrandDNAAxes = {
    geometry: 0,
    mass: 0,
    tension: 0,
    era: 0,
    warmth: 0,
    chroma: 0,
    complexity: 0,
    sharpness: 0,
  };
  for (const { axes, weight } of entries) {
    const w = weight / total;
    for (const k of DNA_AXIS_KEYS) {
      out[k] += axes[k] * w;
    }
  }
  return clampAxes(out);
}

export function axesDistance(a: BrandDNAAxes, b: BrandDNAAxes): number {
  let sumSq = 0;
  for (const k of DNA_AXIS_KEYS) {
    const d = a[k] - b[k];
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / DNA_AXIS_KEYS.length);
}

export function axesCosineSimilarity(a: BrandDNAAxes, b: BrandDNAAxes): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of DNA_AXIS_KEYS) {
    dot += a[k] * b[k];
    magA += a[k] * a[k];
    magB += b[k] * b[k];
  }
  if (magA < 1e-6 || magB < 1e-6) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function describeBrandPosture(axes: BrandDNAAxes): string {
  const traits: string[] = [];
  if (axes.geometry > 0.35) traits.push('architectural');
  else if (axes.geometry < -0.35) traits.push('organic');

  if (axes.mass > 0.35) traits.push('monolithic');
  else if (axes.mass < -0.35) traits.push('delicate');

  if (axes.tension > 0.35) traits.push('kinetic');
  else if (axes.tension < -0.35) traits.push('serene');

  if (axes.era > 0.35) traits.push('technical');
  else if (axes.era < -0.35) traits.push('editorial');

  if (axes.warmth > 0.35) traits.push('tactile');
  else if (axes.warmth < -0.35) traits.push('clinical');

  if (axes.chroma > 0.35) traits.push('expressive');
  else if (axes.chroma < -0.35) traits.push('restrained');

  if (traits.length === 0) return 'Balanced contemporary system';
  const top = traits.slice(0, 3);
  return `${top[0][0].toUpperCase()}${top[0].slice(1)}${top.length > 1 ? ', ' + top.slice(1).join(' & ') : ''} identity`;
}
