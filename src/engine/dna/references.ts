import type { BrandDNAAxes, MetaphorKey, ReferenceBrand } from '../types';
import { weightedBlendAxes } from './axes';

/**
 * Curated index of 20 iconic design systems & visual archetypes.
 * Powers "Make it feel like Linear + Dieter Rams" reference-driven DNA blending.
 */
export const REFERENCE_BRANDS: readonly ReferenceBrand[] = [
  {
    id: 'dieter-rams',
    name: 'Dieter Rams / Braun',
    category: 'Industrial',
    eraLabel: '1960s Functionalism',
    tagline: 'Less, but better. Honest grid discipline with surgical warm-accent dots.',
    axes: { geometry: 0.9, mass: 0.15, tension: -0.65, era: 0.1, warmth: -0.1, chroma: -0.55, complexity: -0.55, sharpness: 0.6 },
    hue: 45,
    preferredMetaphors: ['aperture', 'keystone', 'weave'],
    preferredFontFamily: 'Inter',
    swatchHex: '#d97706',
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Software',
    eraLabel: 'Precision Craft',
    tagline: 'Razor-sharp dark surfaces, crisp geometric tension, electric indigo restraint.',
    axes: { geometry: 0.85, mass: 0.2, tension: 0.45, era: 0.9, warmth: -0.75, chroma: 0.1, complexity: -0.2, sharpness: 0.75 },
    hue: 268,
    preferredMetaphors: ['prism', 'orbit', 'compass'],
    preferredFontFamily: 'Inter',
    swatchHex: '#5e6ad2',
  },
  {
    id: 'aesop',
    name: 'Aesop',
    category: 'Apothecary',
    eraLabel: 'Quiet Editorial',
    tagline: 'Tactile literary warmth, apothecary parchment, refined humanist poise.',
    axes: { geometry: -0.3, mass: -0.25, tension: -0.75, era: -0.8, warmth: 0.85, chroma: -0.5, complexity: -0.45, sharpness: -0.25 },
    hue: 62,
    preferredMetaphors: ['keystone', 'aperture', 'pulse'],
    preferredFontFamily: 'Fraunces',
    swatchHex: '#8c6d46',
  },
  {
    id: 'teenage-engineering',
    name: 'Teenage Engineering',
    category: 'Hardware',
    eraLabel: 'Playful Precision',
    tagline: 'Tactile industrial instruments, modular grids, iconic signal orange.',
    axes: { geometry: 0.9, mass: 0.05, tension: 0.35, era: 0.8, warmth: 0.25, chroma: 0.65, complexity: 0.4, sharpness: 0.55 },
    hue: 38,
    preferredMetaphors: ['weave', 'pulse', 'aperture'],
    preferredFontFamily: 'Space Grotesk',
    swatchHex: '#f95716',
  },
  {
    id: 'vignelli',
    name: 'Massimo Vignelli',
    category: 'Swiss Modern',
    eraLabel: 'Canon Grid',
    tagline: 'Timeless architectural grid, unapologetic mass, disciplined primary authority.',
    axes: { geometry: 0.95, mass: 0.75, tension: -0.35, era: -0.2, warmth: -0.2, chroma: 0.2, complexity: -0.6, sharpness: 0.9 },
    hue: 25,
    preferredMetaphors: ['keystone', 'apex', 'weave'],
    preferredFontFamily: 'Inter',
    swatchHex: '#dc2626',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Infrastructure',
    eraLabel: 'Monochrome Brutal',
    tagline: 'Pure stark binary contrast, monolithic elementary geometry, zero ornament.',
    axes: { geometry: 1.0, mass: 0.85, tension: 0.1, era: 0.95, warmth: -0.95, chroma: -0.95, complexity: -0.95, sharpness: 1.0 },
    hue: 240,
    preferredMetaphors: ['apex', 'prism', 'keystone'],
    preferredFontFamily: 'Space Grotesk',
    swatchHex: '#18181b',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Fintech',
    eraLabel: 'Kinetic Luminous',
    tagline: 'Fluid diagonal momentum, luminous perceptual spectrum, engineered clarity.',
    axes: { geometry: 0.55, mass: 0.25, tension: 0.7, era: 0.85, warmth: -0.15, chroma: 0.8, complexity: 0.15, sharpness: 0.3 },
    hue: 272,
    preferredMetaphors: ['prism', 'pulse', 'compass'],
    preferredFontFamily: 'Plus Jakarta Sans',
    swatchHex: '#635bff',
  },
  {
    id: 'a24',
    name: 'A24',
    category: 'Culture / Film',
    eraLabel: 'Auteur Minimal',
    tagline: 'Stark typographic confidence, unexpected negative-space framing, cultured restraint.',
    axes: { geometry: 0.45, mass: 0.55, tension: 0.25, era: -0.35, warmth: 0.05, chroma: -0.8, complexity: -0.5, sharpness: 0.65 },
    hue: 220,
    preferredMetaphors: ['aperture', 'keystone', 'prism'],
    preferredFontFamily: 'Instrument Serif',
    swatchHex: '#27272a',
  },
  {
    id: 'nothing',
    name: 'Nothing',
    category: 'Consumer Tech',
    eraLabel: 'Dot-Matrix Neo',
    tagline: 'Transparent engineering, exposed modular structure, stark red telemetry dot.',
    axes: { geometry: 0.85, mass: -0.2, tension: 0.4, era: 0.95, warmth: -0.65, chroma: -0.45, complexity: 0.65, sharpness: 0.5 },
    hue: 24,
    preferredMetaphors: ['nexus', 'orbit', 'weave'],
    preferredFontFamily: 'JetBrains Mono',
    swatchHex: '#ef4444',
  },
  {
    id: 'muji',
    name: 'Muji',
    category: 'Retail / Craft',
    eraLabel: 'No-Brand Calm',
    tagline: 'Humble materiality, quiet balance, warm stone and terracotta restraint.',
    axes: { geometry: 0.35, mass: -0.3, tension: -0.9, era: -0.45, warmth: 0.7, chroma: -0.65, complexity: -0.85, sharpness: -0.1 },
    hue: 22,
    preferredMetaphors: ['keystone', 'weave', 'orbit'],
    preferredFontFamily: 'Outfit',
    swatchHex: '#7f1d1d',
  },
  {
    id: 'studio-dumbar',
    name: 'Studio Dumbar',
    category: 'Identity Studio',
    eraLabel: 'Kinetic Avant-Garde',
    tagline: 'High-voltage motion identity, bold modular rhythm, unapologetic contemporary color.',
    axes: { geometry: 0.5, mass: 0.75, tension: 0.9, era: 0.9, warmth: 0.15, chroma: 0.9, complexity: 0.55, sharpness: 0.45 },
    hue: 152,
    preferredMetaphors: ['pulse', 'beacon', 'prism'],
    preferredFontFamily: 'Syne',
    swatchHex: '#10b981',
  },
  {
    id: 'porsche-design',
    name: 'Porsche Design',
    category: 'Automotive',
    eraLabel: 'Machined Alloy',
    tagline: 'Aerodynamic tension, dark titanium finish, chamfered mechanical authority.',
    axes: { geometry: 0.8, mass: 0.5, tension: 0.55, era: 0.6, warmth: -0.7, chroma: -0.6, complexity: 0.25, sharpness: 0.85 },
    hue: 215,
    preferredMetaphors: ['compass', 'apex', 'prism'],
    preferredFontFamily: 'Unbounded',
    swatchHex: '#334155',
  },
  {
    id: 'monocle',
    name: 'Monocle',
    category: 'Editorial',
    eraLabel: 'Global Civic Print',
    tagline: 'Crisp serif headlines paired with utilitarian badges and sunlit ochre accents.',
    axes: { geometry: 0.2, mass: 0.15, tension: -0.45, era: -0.65, warmth: 0.6, chroma: 0.15, complexity: -0.25, sharpness: 0.2 },
    hue: 78,
    preferredMetaphors: ['compass', 'beacon', 'keystone'],
    preferredFontFamily: 'Fraunces',
    swatchHex: '#ca8a04',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Design Tool',
    eraLabel: 'Modular Play',
    tagline: 'Geometric primitives snapped into expressive color blocks, friendly precision.',
    axes: { geometry: 0.75, mass: 0.45, tension: 0.3, era: 0.65, warmth: 0.45, chroma: 0.9, complexity: 0.2, sharpness: -0.55 },
    hue: 305,
    preferredMetaphors: ['weave', 'nexus', 'prism'],
    preferredFontFamily: 'Plus Jakarta Sans',
    swatchHex: '#a855f7',
  },
  {
    id: 'nasa-worm',
    name: 'NASA (1975 Worm)',
    category: 'Aerospace',
    eraLabel: 'Continuous Ribbon',
    tagline: 'Continuous monoline geometry, orbital confidence, iconic technical optimism.',
    axes: { geometry: 0.85, mass: 0.35, tension: 0.45, era: 0.55, warmth: -0.25, chroma: 0.55, complexity: -0.25, sharpness: -0.35 },
    hue: 26,
    preferredMetaphors: ['orbit', 'apex', 'compass'],
    preferredFontFamily: 'Unbounded',
    swatchHex: '#e11d48',
  },
  {
    id: 'vitra',
    name: 'Vitra',
    category: 'Architecture',
    eraLabel: 'Sculptural Modern',
    tagline: 'Gallery-grade sculptural curves balanced with crisp Swiss exhibition typography.',
    axes: { geometry: 0.25, mass: 0.4, tension: -0.25, era: -0.15, warmth: 0.45, chroma: 0.05, complexity: -0.35, sharpness: -0.3 },
    hue: 195,
    preferredMetaphors: ['keystone', 'aperture', 'orbit'],
    preferredFontFamily: 'Outfit',
    swatchHex: '#0f766e',
  },
  {
    id: 'bottega',
    name: 'Bottega Veneta',
    category: 'Luxury Craft',
    eraLabel: 'Quiet Signature',
    tagline: 'Interlocking tactile weave, confident bottle green, hushed sculptural luxury.',
    axes: { geometry: 0.1, mass: 0.55, tension: -0.5, era: -0.55, warmth: 0.35, chroma: 0.4, complexity: 0.3, sharpness: -0.15 },
    hue: 145,
    preferredMetaphors: ['weave', 'keystone', 'prism'],
    preferredFontFamily: 'Instrument Serif',
    swatchHex: '#15803d',
  },
  {
    id: 'bauhaus',
    name: 'Bauhaus 1925',
    category: 'Constructivist',
    eraLabel: 'Primary Geometry',
    tagline: 'Circle, triangle, square reduced to structural truth with fearless primary contrast.',
    axes: { geometry: 1.0, mass: 0.7, tension: 0.4, era: -0.25, warmth: 0.15, chroma: 0.8, complexity: 0.15, sharpness: 0.85 },
    hue: 255,
    preferredMetaphors: ['apex', 'aperture', 'weave'],
    preferredFontFamily: 'Space Grotesk',
    swatchHex: '#2563eb',
  },
];

export function getReferenceById(id: string): ReferenceBrand | undefined {
  return REFERENCE_BRANDS.find((r) => r.id === id);
}

/**
 * Blend 1..N reference brands into unified BrandDNAAxes, primary hue (circular mean),
 * and merged metaphor preferences.
 */
export function blendReferences(ids: readonly string[]): {
  axes: BrandDNAAxes;
  hue: number;
  metaphors: MetaphorKey[];
  names: string[];
} | null {
  const refs = ids.map(getReferenceById).filter((r): r is ReferenceBrand => Boolean(r));
  if (refs.length === 0) return null;

  const axes = weightedBlendAxes(refs.map((r) => ({ axes: r.axes, weight: 1 })));

  // Circular mean for OKLCH hue in degrees
  let sinSum = 0;
  let cosSum = 0;
  for (const r of refs) {
    const rad = (r.hue * Math.PI) / 180;
    sinSum += Math.sin(rad);
    cosSum += Math.cos(rad);
  }
  let hue = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;
  if (hue < 0) hue += 360;

  const metaphorScores = new Map<MetaphorKey, number>();
  for (const r of refs) {
    r.preferredMetaphors.forEach((m, idx) => {
      metaphorScores.set(m, (metaphorScores.get(m) ?? 0) + (3 - idx));
    });
  }
  const metaphors = [...metaphorScores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([m]) => m)
    .slice(0, 3);

  return {
    axes,
    hue: Math.round(hue),
    metaphors,
    names: refs.map((r) => r.name),
  };
}
