import type { BrandDNA, BrandDNAAxes, MetaphorKey, SemanticMatch } from '../types';
import { clampAxes, describeBrandPosture, DNA_AXIS_KEYS } from './axes';
import { blendReferences } from './references';
import { hashString } from '../prng';

interface ConceptAnchor {
  concept: string;
  terms: readonly string[];
  axes: Partial<BrandDNAAxes>;
  metaphors: readonly MetaphorKey[];
  hue?: number;
  weight?: number;
}

/**
 * Dense semantic concept library spanning domains, aesthetics, materials, emotions, and motion.
 * Used to project freeform brand briefs into continuous 8-axis Brand DNA + 10-dim Metaphor space.
 */
const CONCEPT_ANCHORS: readonly ConceptAnchor[] = [
  // Aerospace / Orbit / Space / Nocturnal
  {
    concept: 'Orbital & Aerospace',
    terms: ['orbit', 'orbital', 'space', 'aero', 'aerospace', 'satellite', 'cosmos', 'cosmic', 'lunar', 'moon', 'astro', 'rocket', 'celestial', 'eclipse', 'nocturnal', 'night', 'star', 'constellation', 'gravity', 'horizon', 'zenith'],
    axes: { geometry: 0.8, mass: 0.3, tension: 0.45, era: 0.85, warmth: -0.65, chroma: 0.1, complexity: 0.15, sharpness: 0.45 },
    metaphors: ['orbit', 'apex', 'compass'],
    hue: 255,
  },
  // Developer tools / Infrastructure / Systems / Rust / Database / Cloud
  {
    concept: 'Systems & Infrastructure',
    terms: ['code', 'dev', 'developer', 'infra', 'infrastructure', 'database', 'db', 'cloud', 'server', 'runtime', 'compiler', 'protocol', 'kernel', 'api', 'sdk', 'cli', 'terminal', 'latency', 'compute', 'distributed', 'rust', 'engine', 'stack', 'deploy', 'kubernetes', 'git'],
    axes: { geometry: 0.9, mass: 0.45, tension: 0.3, era: 0.9, warmth: -0.8, chroma: -0.35, complexity: 0.2, sharpness: 0.85 },
    metaphors: ['prism', 'keystone', 'nexus'],
    hue: 245,
  },
  // AI / Neural / Intelligence / Autonomous / Robotics
  {
    concept: 'Autonomous Intelligence',
    terms: ['ai', 'neural', 'agent', 'agentic', 'intelligence', 'autonomous', 'robot', 'robotics', 'cognitive', 'model', 'inference', 'synthetic', 'cyber', 'machine', 'vision', 'tensor', 'vector', 'quantum', 'drone', 'automation'],
    axes: { geometry: 0.75, mass: 0.25, tension: 0.55, era: 0.95, warmth: -0.55, chroma: 0.3, complexity: 0.35, sharpness: 0.5 },
    metaphors: ['nexus', 'aperture', 'beacon'],
    hue: 278,
  },
  // Architecture / Spatial / Swiss / Minimal / Industrial
  {
    concept: 'Architectural & Industrial',
    terms: ['architect', 'architecture', 'architectural', 'swiss', 'bauhaus', 'brutalist', 'concrete', 'monolith', 'monolithic', 'industrial', 'hardware', 'precision', 'machined', 'aluminum', 'titanium', 'minimal', 'minimalist', 'structural', 'structure', 'grid', 'modular', 'furniture', 'object', 'studio'],
    axes: { geometry: 0.95, mass: 0.65, tension: -0.35, era: 0.35, warmth: -0.3, chroma: -0.65, complexity: -0.45, sharpness: 0.85 },
    metaphors: ['keystone', 'weave', 'apex'],
    hue: 215,
  },
  // Optics / Camera / Cinema / Lens / Photo / Film
  {
    concept: 'Optics & Cinema',
    terms: ['optic', 'optics', 'optical', 'lens', 'camera', 'photo', 'photography', 'film', 'cinema', 'frame', 'focus', 'aperture', 'shutter', 'prism', 'light', 'lumen', 'ray', 'spectrum', 'display', 'visual', 'render', 'glass'],
    axes: { geometry: 0.75, mass: 0.35, tension: 0.15, era: 0.4, warmth: -0.2, chroma: 0.15, complexity: 0.1, sharpness: 0.55 },
    metaphors: ['aperture', 'prism', 'beacon'],
    hue: 205,
  },
  // Sound / Audio / Music / Synth / Acoustics
  {
    concept: 'Acoustics & Signal',
    terms: ['audio', 'sound', 'music', 'synth', 'synthesizer', 'wave', 'acoustic', 'sonic', 'frequency', 'pulse', 'rhythm', 'beat', 'echo', 'resonance', 'radio', 'signal', 'hifi', 'speaker', 'vinyl', 'instrument', 'tempo'],
    axes: { geometry: 0.55, mass: 0.2, tension: 0.65, era: 0.65, warmth: 0.1, chroma: 0.55, complexity: 0.35, sharpness: 0.25 },
    metaphors: ['pulse', 'beacon', 'orbit'],
    hue: 35,
  },
  // Botanical / Apothecary / Wellness / Organic / Nature / Skincare
  {
    concept: 'Botanical & Tactile',
    terms: ['botanic', 'botanical', 'plant', 'earth', 'organic', 'natural', 'nature', 'forest', 'moss', 'leaf', 'herb', 'apothecary', 'skincare', 'fragrance', 'scent', 'incense', 'wellness', 'calm', 'serene', 'ritual', 'tea', 'matcha', 'spa', 'clay', 'ceramic', 'stoneware', 'linen'],
    axes: { geometry: -0.55, mass: -0.15, tension: -0.75, era: -0.65, warmth: 0.85, chroma: -0.25, complexity: -0.4, sharpness: -0.55 },
    metaphors: ['aperture', 'pulse', 'orbit'],
    hue: 128,
  },
  // Food / Coffee / Hospitality / Culinary / Bakery / Wine
  {
    concept: 'Culinary & Hospitality',
    terms: ['coffee', 'roast', 'roaster', 'espresso', 'cafe', 'bakery', 'bread', 'pastry', 'restaurant', 'bistro', 'dining', 'kitchen', 'culinary', 'wine', 'cellar', 'spirits', 'hotel', 'hospitality', 'craft', 'artisan', 'hearth', 'ferment', 'chocolate'],
    axes: { geometry: -0.25, mass: 0.2, tension: -0.5, era: -0.7, warmth: 0.9, chroma: 0.05, complexity: -0.3, sharpness: -0.35 },
    metaphors: ['keystone', 'beacon', 'weave'],
    hue: 48,
  },
  // Fintech / Finance / Banking / Capital / Wealth / Security
  {
    concept: 'Capital & Trust',
    terms: ['finance', 'fintech', 'bank', 'banking', 'capital', 'venture', 'fund', 'wealth', 'asset', 'treasury', 'ledger', 'payment', 'pay', 'exchange', 'market', 'invest', 'equity', 'vault', 'trust', 'security', 'shield', 'crypto', 'clear', 'settlement'],
    axes: { geometry: 0.85, mass: 0.5, tension: 0.1, era: 0.35, warmth: -0.45, chroma: 0.05, complexity: -0.25, sharpness: 0.7 },
    metaphors: ['keystone', 'prism', 'apex'],
    hue: 162,
  },
  // Logistics / Mobility / Navigation / Transit / Aviation / Maritime
  {
    concept: 'Navigation & Mobility',
    terms: ['logistics', 'freight', 'supply', 'transit', 'mobility', 'transport', 'electric', 'ev', 'vehicle', 'automotive', 'car', 'bike', 'aviation', 'flight', 'maritime', 'ocean', 'sea', 'marine', 'compass', 'route', 'vector', 'velocity', 'speed', 'track', 'dispatch', 'cargo', 'arctic'],
    axes: { geometry: 0.8, mass: 0.45, tension: 0.7, era: 0.65, warmth: -0.4, chroma: 0.2, complexity: 0.1, sharpness: 0.75 },
    metaphors: ['compass', 'apex', 'orbit'],
    hue: 208,
  },
  // Climate / Energy / Solar / Bio / Clean Tech
  {
    concept: 'Energy & Climate',
    terms: ['climate', 'energy', 'solar', 'wind', 'grid', 'battery', 'fusion', 'nuclear', 'hydrogen', 'carbon', 'green', 'clean', 'sustain', 'sustainable', 'renew', 'renewable', 'eco', 'earth', 'bio', 'biotech', 'genome', 'cell', 'health', 'medical', 'pharma', 'lab', 'science'],
    axes: { geometry: 0.45, mass: 0.1, tension: 0.3, era: 0.6, warmth: 0.1, chroma: 0.45, complexity: 0.15, sharpness: 0.1 },
    metaphors: ['beacon', 'orbit', 'pulse'],
    hue: 148,
  },
  // Editorial / Publishing / Culture / Media / Art / Museum / Fashion
  {
    concept: 'Editorial & Luxury Culture',
    terms: ['editorial', 'magazine', 'journal', 'press', 'publish', 'book', 'gallery', 'museum', 'art', 'culture', 'fashion', 'atelier', 'maison', 'luxury', 'couture', 'apparel', 'tailor', 'watch', 'horology', 'jewelry', 'archive', 'heritage', 'classic', 'timeless', 'monograph'],
    axes: { geometry: 0.1, mass: 0.15, tension: -0.45, era: -0.85, warmth: 0.35, chroma: -0.45, complexity: -0.4, sharpness: 0.2 },
    metaphors: ['keystone', 'weave', 'aperture'],
    hue: 32,
  },
  // Creative / Design / Playful / Social / Consumer / Studio
  {
    concept: 'Creative & Expressive',
    terms: ['creative', 'design', 'agency', 'brand', 'play', 'playful', 'fun', 'vibrant', 'bold', 'loud', 'expressive', 'pop', 'color', 'colorful', 'neon', 'festival', 'game', 'gaming', 'interactive', 'social', 'community', 'creator', 'collab', 'canvas'],
    axes: { geometry: 0.25, mass: 0.5, tension: 0.75, era: 0.6, warmth: 0.55, chroma: 0.9, complexity: 0.3, sharpness: -0.25 },
    metaphors: ['prism', 'beacon', 'nexus'],
    hue: 320,
  },
  // Textile / Craft / Weave / Network / Mesh / Fabric
  {
    concept: 'Weave & Interlock',
    terms: ['weave', 'fabric', 'textile', 'knit', 'thread', 'loom', 'interlock', 'mesh', 'network', 'connect', 'connection', 'link', 'bridge', 'graph', 'node', 'sync', 'lattice', 'matrix', 'chain', 'knot', 'braid'],
    axes: { geometry: 0.7, mass: 0.3, tension: 0.2, era: 0.4, warmth: 0.15, chroma: 0.1, complexity: 0.55, sharpness: 0.3 },
    metaphors: ['weave', 'nexus', 'orbit'],
    hue: 185,
  },
  // Mountain / Peak / Outdoor / Adventure / Alpine / Summit
  {
    concept: 'Alpine & Summit',
    terms: ['mountain', 'peak', 'summit', 'alpine', 'ridge', 'climb', 'outdoor', 'trail', 'wild', 'expedition', 'camp', 'north', 'nordic', 'glacier', 'fjord', 'stone', 'granite', 'apex', 'crest', 'elevation'],
    axes: { geometry: 0.65, mass: 0.55, tension: 0.3, era: -0.1, warmth: 0.15, chroma: -0.1, complexity: -0.3, sharpness: 0.75 },
    metaphors: ['apex', 'compass', 'keystone'],
    hue: 196,
  },
  // Adjectives & Style Modifiers
  {
    concept: 'Quiet Restraint',
    terms: ['quiet', 'subtle', 'calm', 'serene', 'whisper', 'soft', 'gentle', 'understated', 'humble', 'zen', 'japanese', 'nordic', 'scandi', 'scandinavian', 'refined', 'restrained', 'monochrome', 'stark'],
    axes: { mass: -0.35, tension: -0.75, warmth: 0.2, chroma: -0.8, complexity: -0.7, sharpness: -0.1 },
    metaphors: ['aperture', 'keystone', 'orbit'],
    weight: 1.2,
  },
  {
    concept: 'Kinetic Futurism',
    terms: ['fast', 'rapid', 'kinetic', 'dynamic', 'futuristic', 'avant', 'cybernetic', 'sharp', 'electric', 'turbo', 'hyper', 'modern', 'next', 'edge', 'radical', 'experimental'],
    axes: { geometry: 0.7, mass: 0.35, tension: 0.85, era: 0.9, warmth: -0.5, chroma: 0.55, complexity: 0.25, sharpness: 0.75 },
    metaphors: ['compass', 'prism', 'pulse'],
    weight: 1.2,
  },
  {
    concept: 'Heavy Brutalism',
    terms: ['heavy', 'bold', 'brutal', 'strong', 'massive', 'monolith', 'solid', 'dense', 'block', 'industrial', 'rugged', 'durable', 'armor', 'steel', 'iron'],
    axes: { geometry: 0.85, mass: 0.9, tension: 0.1, era: 0.25, warmth: -0.4, chroma: -0.35, complexity: -0.45, sharpness: 0.9 },
    metaphors: ['keystone', 'apex', 'weave'],
    weight: 1.2,
  },
];

export interface MetaphorPrototype {
  key: MetaphorKey;
  label: string;
  description: string;
  axes: BrandDNAAxes;
}

export const METAPHOR_PROTOTYPES: readonly MetaphorPrototype[] = [
  {
    key: 'apex',
    label: 'Apex / Summit',
    description: 'Triangular elevation, architectural chevron, forward precision.',
    axes: { geometry: 0.9, mass: 0.6, tension: 0.45, era: 0.6, warmth: -0.35, chroma: -0.1, complexity: -0.45, sharpness: 0.9 },
  },
  {
    key: 'aperture',
    label: 'Aperture / Lens',
    description: 'Optical iris, framed focal void, disciplined observation.',
    axes: { geometry: 0.7, mass: 0.25, tension: -0.2, era: 0.3, warmth: -0.1, chroma: -0.25, complexity: 0.1, sharpness: 0.3 },
  },
  {
    key: 'beacon',
    label: 'Beacon / Spark',
    description: 'Radiant focal star, clean directional rays, lucid signal.',
    axes: { geometry: 0.5, mass: 0.15, tension: 0.5, era: 0.55, warmth: 0.25, chroma: 0.5, complexity: 0.15, sharpness: 0.45 },
  },
  {
    key: 'prism',
    label: 'Prism / Facet',
    description: 'Isometric planes, refracted geometry, engineered clarity.',
    axes: { geometry: 0.95, mass: 0.45, tension: 0.55, era: 0.85, warmth: -0.5, chroma: 0.35, complexity: 0.25, sharpness: 0.85 },
  },
  {
    key: 'compass',
    label: 'Compass / Vector',
    description: 'Directional bearing, aerodynamic delta, purposeful momentum.',
    axes: { geometry: 0.8, mass: 0.35, tension: 0.75, era: 0.65, warmth: -0.3, chroma: 0.15, complexity: -0.15, sharpness: 0.8 },
  },
  {
    key: 'keystone',
    label: 'Keystone / Portal',
    description: 'Architectural arch, grounded monolith, enduring structural trust.',
    axes: { geometry: 0.75, mass: 0.7, tension: -0.55, era: -0.35, warmth: 0.25, chroma: -0.4, complexity: -0.5, sharpness: 0.4 },
  },
  {
    key: 'orbit',
    label: 'Orbit / Eclipse',
    description: 'Concentric trajectory, lunar negative space, continuous cycle.',
    axes: { geometry: 0.6, mass: 0.15, tension: 0.2, era: 0.55, warmth: -0.2, chroma: 0.1, complexity: -0.1, sharpness: -0.4 },
  },
  {
    key: 'pulse',
    label: 'Pulse / Strata',
    description: 'Harmonic frequency bars, kinetic wave rhythm, acoustic flow.',
    axes: { geometry: 0.4, mass: 0.1, tension: 0.6, era: 0.6, warmth: 0.2, chroma: 0.45, complexity: 0.3, sharpness: -0.1 },
  },
  {
    key: 'nexus',
    label: 'Nexus / Node',
    description: 'Connected constellation, intelligent hub, balanced symmetry.',
    axes: { geometry: 0.75, mass: 0.2, tension: 0.35, era: 0.85, warmth: -0.45, chroma: 0.25, complexity: 0.5, sharpness: 0.2 },
  },
  {
    key: 'weave',
    label: 'Weave / Lattice',
    description: 'Interlocking grid strips, modular craft, tactile permanence.',
    axes: { geometry: 0.85, mass: 0.45, tension: -0.15, era: 0.1, warmth: 0.15, chroma: 0.05, complexity: 0.55, sharpness: 0.35 },
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length >= 2);
}

/** Lightweight morphological stem matching for broader semantic coverage */
function tokenMatchesTerm(token: string, term: string): number {
  if (token === term) return 1.0;
  if (token.length >= 4 && term.length >= 4) {
    if (token.startsWith(term) || term.startsWith(token)) return 0.78;
    // Shared 5+ char prefix (e.g. "architectural" <-> "architecture")
    const minLen = Math.min(token.length, term.length);
    if (minLen >= 5 && token.slice(0, 5) === term.slice(0, 5)) return 0.65;
  }
  return 0;
}

/**
 * Deterministic fallback DNA from brand name hash so even a bare name like "Kestrel"
 * gets a cohesive, distinctive starting Brand DNA rather than a flat neutral vector.
 */
function seedBaselineFromName(name: string): { axes: BrandDNAAxes; hue: number } {
  const h = hashString(name.trim().toLowerCase() || 'canon');
  const f = (shift: number) => (((h >>> shift) & 0xff) / 255) * 1.1 - 0.55;
  return {
    axes: clampAxes({
      geometry: 0.45 + f(0) * 0.6,
      mass: 0.15 + f(4) * 0.6,
      tension: f(8) * 0.75,
      era: 0.25 + f(12) * 0.8,
      warmth: f(16) * 0.75,
      chroma: f(20) * 0.7,
      complexity: f(24) * 0.6,
      sharpness: 0.2 + f(2) * 0.7,
    }),
    hue: h % 360,
  };
}

/**
 * Extract full BrandDNA from name + brief + optional reference IDs using continuous
 * semantic projection and cosine similarity against our metaphor & aesthetic vector space.
 */
export function extractBrandDNA(params: {
  name: string;
  tagline?: string;
  brief: string;
  referenceIds?: string[];
  hueOverride?: number | null;
}): BrandDNA {
  const name = params.name.trim() || 'CANON';
  const brief = params.brief.trim();
  const tagline = params.tagline?.trim() ?? '';
  const referenceIds = params.referenceIds ?? [];

  const tokens = tokenize(`${name} ${tagline} ${brief}`);
  const baseline = seedBaselineFromName(name);

  // Score every concept anchor continuously
  const anchorHits: { anchor: ConceptAnchor; score: number }[] = [];
  for (const anchor of CONCEPT_ANCHORS) {
    let bestHits = 0;
    let totalHit = 0;
    for (const token of tokens) {
      let bestForToken = 0;
      for (const term of anchor.terms) {
        const m = tokenMatchesTerm(token, term);
        if (m > bestForToken) bestForToken = m;
      }
      if (bestForToken > 0) {
        bestHits += 1;
        totalHit += bestForToken;
      }
    }
    if (totalHit > 0) {
      // Dampen repeated hits smoothly (log-like saturation)
      const normScore = Math.min(1, (0.42 + 0.24 * Math.log2(1 + totalHit)) * (anchor.weight ?? 1));
      anchorHits.push({ anchor, score: Math.min(0.99, normScore) });
    }
  }

  anchorHits.sort((a, b) => b.score - a.score);

  // Compute continuous 8-axis projection
  const accum: Record<keyof BrandDNAAxes, { sum: number; weight: number }> = {
    geometry: { sum: baseline.axes.geometry * 0.35, weight: 0.35 },
    mass: { sum: baseline.axes.mass * 0.35, weight: 0.35 },
    tension: { sum: baseline.axes.tension * 0.35, weight: 0.35 },
    era: { sum: baseline.axes.era * 0.35, weight: 0.35 },
    warmth: { sum: baseline.axes.warmth * 0.35, weight: 0.35 },
    chroma: { sum: baseline.axes.chroma * 0.35, weight: 0.35 },
    complexity: { sum: baseline.axes.complexity * 0.35, weight: 0.35 },
    sharpness: { sum: baseline.axes.sharpness * 0.35, weight: 0.35 },
  };

  let sinHue = Math.sin((baseline.hue * Math.PI) / 180) * 0.2;
  let cosHue = Math.cos((baseline.hue * Math.PI) / 180) * 0.2;
  const metaphorWeights = new Map<MetaphorKey, number>();

  for (const { anchor, score } of anchorHits.slice(0, 6)) {
    for (const k of DNA_AXIS_KEYS) {
      const v = anchor.axes[k];
      if (typeof v === 'number') {
        accum[k].sum += v * score;
        accum[k].weight += score;
      }
    }
    if (typeof anchor.hue === 'number') {
      const rad = (anchor.hue * Math.PI) / 180;
      sinHue += Math.sin(rad) * score;
      cosHue += Math.cos(rad) * score;
    }
    anchor.metaphors.forEach((m, idx) => {
      metaphorWeights.set(m, (metaphorWeights.get(m) ?? 0) + score * (1 - idx * 0.25));
    });
  }

  let axes: BrandDNAAxes = clampAxes({
    geometry: accum.geometry.sum / accum.geometry.weight,
    mass: accum.mass.sum / accum.mass.weight,
    tension: accum.tension.sum / accum.tension.weight,
    era: accum.era.sum / accum.era.weight,
    warmth: accum.warmth.sum / accum.warmth.weight,
    chroma: accum.chroma.sum / accum.chroma.weight,
    complexity: accum.complexity.sum / accum.complexity.weight,
    sharpness: accum.sharpness.sum / accum.sharpness.weight,
  });

  let derivedHue = (Math.atan2(sinHue, cosHue) * 180) / Math.PI;
  if (derivedHue < 0) derivedHue += 360;
  derivedHue = Math.round(derivedHue);

  // Blend in selected Reference Brands if any
  const refBlend = blendReferences(referenceIds);
  let source: BrandDNA['source'] = 'semantic-local';
  if (refBlend) {
    source = 'reference-blend';
    const refWeight = anchorHits.length > 0 ? 0.62 : 0.88;
    const briefWeight = 1 - refWeight;
    for (const k of DNA_AXIS_KEYS) {
      axes[k] = axes[k] * briefWeight + refBlend.axes[k] * refWeight;
    }
    axes = clampAxes(axes);

    const bRad = (derivedHue * Math.PI) / 180;
    const rRad = (refBlend.hue * Math.PI) / 180;
    const mSin = Math.sin(bRad) * briefWeight + Math.sin(rRad) * refWeight;
    const mCos = Math.cos(bRad) * briefWeight + Math.cos(rRad) * refWeight;
    derivedHue = Math.round(((Math.atan2(mSin, mCos) * 180) / Math.PI + 360) % 360);

    refBlend.metaphors.forEach((m, idx) => {
      metaphorWeights.set(m, (metaphorWeights.get(m) ?? 0) + (1.2 - idx * 0.3));
    });
  }

  // Also rank all 10 metaphors by cosine similarity against final DNA axes
  const rankedMetaphors = METAPHOR_PROTOTYPES.map((proto) => {
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (const k of DNA_AXIS_KEYS) {
      dot += axes[k] * proto.axes[k];
      magA += axes[k] * axes[k];
      magB += proto.axes[k] * proto.axes[k];
    }
    const cos = magA > 1e-6 && magB > 1e-6 ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
    const semanticBoost = metaphorWeights.get(proto.key) ?? 0;
    return {
      key: proto.key,
      score: cos * 0.55 + semanticBoost * 0.75,
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((m) => m.key);

  const semanticMatches: SemanticMatch[] = anchorHits.slice(0, 5).map(({ anchor, score }) => ({
    concept: anchor.concept,
    similarity: Math.round(score * 100) / 100,
    metaphor: anchor.metaphors[0],
    hueHint: anchor.hue,
  }));

  const posture = describeBrandPosture(axes);
  const rationaleParts: string[] = [posture];
  if (refBlend) {
    rationaleParts.push(`blending ${refBlend.names.join(' + ')}`);
  }
  if (semanticMatches.length > 0) {
    rationaleParts.push(`anchored in ${semanticMatches.slice(0, 2).map((m) => m.concept.toLowerCase()).join(' and ')}`);
  }

  return {
    name,
    tagline: tagline || deriveAutoTagline(name, semanticMatches[0]?.concept),
    brief,
    axes,
    metaphors: rankedMetaphors,
    hueOverride: params.hueOverride ?? null,
    derivedHue,
    referenceIds: [...referenceIds],
    semanticMatches,
    source,
    rationale: `${rationaleParts.join(' — ')}.`,
  };
}

function deriveAutoTagline(name: string, topConcept?: string): string {
  if (!topConcept) return 'Precision-compiled brand system.';
  const map: Record<string, string> = {
    'Orbital & Aerospace': 'Autonomous trajectories beyond the horizon.',
    'Systems & Infrastructure': 'Zero-compromise infrastructure engineered for clarity.',
    'Autonomous Intelligence': 'Adaptive intelligence built for human agency.',
    'Architectural & Industrial': 'Form distilled to structural truth.',
    'Optics & Cinema': 'Precision optics and visual storytelling.',
    'Acoustics & Signal': 'Tactile sound instruments & resonant signal.',
    'Botanical & Tactile': 'Considered formulations rooted in material honesty.',
    'Culinary & Hospitality': 'Small-batch craft & deliberate hospitality.',
    'Capital & Trust': 'Institutional clarity for modern capital.',
    'Navigation & Mobility': 'Purposeful movement engineered for distance.',
    'Energy & Climate': 'Resilient clean systems built for the next century.',
    'Editorial & Luxury Culture': 'Timeless objects and quiet permanence.',
    'Creative & Expressive': 'Fearless visual systems for modern makers.',
    'Weave & Interlock': 'Interconnected craft woven to endure.',
    'Alpine & Summit': 'Built for elevation and austere environments.',
  };
  return map[topConcept] ?? `${name} — Precision-compiled visual identity.`;
}
