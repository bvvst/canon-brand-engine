import type { BrandDNA, BrandDNAAxes, CompiledMark, MarkGenome, TerritoryId } from '../types';
import { blendAxes, clampAxes } from '../dna/axes';
import { compileMark, createCandidateGenome, TERRITORIES } from '../geometry/territories';
import { silhouetteDistance } from './critic';
import { hashString } from '../prng';

export type EvolutionIntent =
  | 'architectural'
  | 'organic'
  | 'monolithic'
  | 'minimal'
  | 'kinetic'
  | 'variations';

export const EVOLUTION_INTENTS: readonly {
  id: EvolutionIntent;
  label: string;
  description: string;
  delta: Partial<BrandDNAAxes>;
}[] = [
  {
    id: 'architectural',
    label: 'More Architectural',
    description: 'Sharper miters, stricter grid discipline',
    delta: { geometry: 0.38, sharpness: 0.42, tension: -0.1 },
  },
  {
    id: 'organic',
    label: 'More Sculpted',
    description: 'Softer analytical fillets & fluid curves',
    delta: { geometry: -0.35, sharpness: -0.45, warmth: 0.25 },
  },
  {
    id: 'monolithic',
    label: 'More Monolithic',
    description: 'Heavier ink mass & grounded authority',
    delta: { mass: 0.42, complexity: -0.2 },
  },
  {
    id: 'minimal',
    label: 'Simplify for Micro',
    description: 'Strip complexity for 16px survival',
    delta: { complexity: -0.5, mass: 0.15 },
  },
  {
    id: 'kinetic',
    label: 'More Kinetic',
    description: 'Dynamic diagonal cuts & asymmetric energy',
    delta: { tension: 0.45, era: 0.25 },
  },
  {
    id: 'variations',
    label: 'Sibling Recipes',
    description: 'Explore adjacent structural forms in this territory',
    delta: {},
  },
];

/**
 * Generate 6 genuinely distinct, critic-vetted visual directions across all 6 territories.
 * Internally compiles 24 candidates (4 per territory), evaluates each with the Optical Critic,
 * and selects the best representative per territory maximizing quality + perceptual diversity.
 */
export function generateStudioDirections(dna: BrandDNA, iteration = 0): CompiledMark[] {
  const chosen: CompiledMark[] = [];

  for (const territory of TERRITORIES) {
    const pool: CompiledMark[] = [];
    const recipeCount = Math.max(territory.subRecipes.length, 3);

    for (let i = 0; i < recipeCount; i++) {
      const variantIdx = (i + iteration) % Math.max(territory.subRecipes.length, 1);
      const genome = createCandidateGenome(dna, territory.id, variantIdx, iteration * 17 + i * 7, {}, 0);
      pool.push(compileMark(dna.name, genome, dna.axes));
    }

    // Score each candidate combining Optical Critic quality + diversity from already-chosen marks
    pool.sort((a, b) => {
      const divA =
        chosen.length === 0
          ? 1
          : Math.min(...chosen.map((c) => silhouetteDistance(a.metrics.silhouetteVec, c.metrics.silhouetteVec)));
      const divB =
        chosen.length === 0
          ? 1
          : Math.min(...chosen.map((c) => silhouetteDistance(b.metrics.silhouetteVec, c.metrics.silhouetteVec)));

      const scoreA = a.metrics.overall + divA * 18;
      const scoreB = b.metrics.overall + divB * 18;
      return scoreB - scoreA;
    });

    // When iteration > 0, rotate subtly through top recipes so "Explore Next Pass" shows fresh valid directions
    const pickIdx = iteration === 0 ? 0 : Math.min(pool.length - 1, iteration % Math.min(2, pool.length));
    chosen.push(pool[pickIdx] ?? pool[0]);
  }

  return chosen;
}

/**
 * Directed Evolution: steer from a chosen mark using creative intent rather than blind shuffling.
 */
export function evolveFromMark(
  dna: BrandDNA,
  parent: CompiledMark,
  intent: EvolutionIntent
): CompiledMark[] {
  const spec = EVOLUTION_INTENTS.find((e) => e.id === intent) ?? EVOLUTION_INTENTS[0];
  const baseTerritory = parent.genome.territory;
  const meta = TERRITORIES.find((t) => t.id === baseTerritory) ?? TERRITORIES[0];
  const gen = parent.genome.generation + 1;

  const offspring: CompiledMark[] = [];
  const otherTerritories: TerritoryId[] = TERRITORIES.map((t) => t.id).filter((id) => id !== baseTerritory);

  for (let i = 0; i < 6; i++) {
    // First 4 keep the parent's territory & explore steered variations; last 2 offer adjacent territory translations
    const territoryId = i < 4 ? baseTerritory : otherTerritories[(i + gen) % otherTerritories.length];
    const scale = i === 0 ? 0.75 : i === 1 ? 1.0 : i === 2 ? 1.25 : 0.9;

    const scaledDelta: Partial<BrandDNAAxes> = {};
    for (const [k, v] of Object.entries(spec.delta)) {
      if (typeof v === 'number') {
        scaledDelta[k as keyof BrandDNAAxes] = (parent.genome.dnaDelta[k as keyof BrandDNAAxes] ?? 0) + v * scale;
      }
    }

    const recipeIdx =
      territoryId === baseTerritory
        ? (parent.genome.params.variantIndex + i) % meta.subRecipes.length
        : (gen + i) % 3;

    const genome = createCandidateGenome(
      dna,
      territoryId,
      recipeIdx,
      hashString(`${parent.genome.id}|${intent}|${i}|${gen}`),
      scaledDelta,
      gen
    );
    genome.title = `${genome.title} · ${spec.label.replace('More ', '')}`;
    offspring.push(compileMark(dna.name, genome, dna.axes));
  }

  return offspring.sort((a, b) => b.metrics.overall - a.metrics.overall);
}

/**
 * Breed A × B: Cross-pollinate two selected marks (e.g. A's mass & sharpness with B's territory & structure).
 */
export function breedMarks(dna: BrandDNA, parentA: CompiledMark, parentB: CompiledMark): CompiledMark[] {
  const gen = Math.max(parentA.genome.generation, parentB.genome.generation) + 1;
  const ratios = [0.2, 0.35, 0.5, 0.5, 0.65, 0.8];
  const territories: TerritoryId[] = [
    parentA.genome.territory,
    parentB.genome.territory,
    parentA.genome.territory,
    parentB.genome.territory,
    'negative-space',
    'swiss-grid',
  ];

  const children: CompiledMark[] = [];
  for (let i = 0; i < 6; i++) {
    const t = ratios[i];
    const blendedAxes = blendAxes(parentA.genome.axes, parentB.genome.axes, t);
    const delta: Partial<BrandDNAAxes> = {};
    for (const key of Object.keys(blendedAxes) as (keyof BrandDNAAxes)[]) {
      delta[key] = blendedAxes[key] - dna.axes[key];
    }

    const territory = territories[i];
    const baseGenome: MarkGenome = createCandidateGenome(
      dna,
      territory,
      (parentA.genome.params.variantIndex + parentB.genome.params.variantIndex + i) % 4,
      hashString(`${parentA.genome.id}x${parentB.genome.id}|${i}`),
      delta,
      gen
    );

    baseGenome.axes = clampAxes(blendedAxes);
    baseGenome.parents = [parentA.genome.id, parentB.genome.id];
    baseGenome.metaphor = i % 2 === 0 ? parentA.genome.metaphor : parentB.genome.metaphor;
    baseGenome.title = `${baseGenome.title} (${Math.round((1 - t) * 100)}/${Math.round(t * 100)} Hybrid)`;
    baseGenome.rationale = `Bred from ${parentA.genome.title} × ${parentB.genome.title}.`;

    children.push(compileMark(dna.name, baseGenome, dna.axes));
  }

  return children.sort((a, b) => b.metrics.overall - a.metrics.overall);
}
