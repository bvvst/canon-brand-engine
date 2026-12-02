import type {
  BrandDNA,
  BrandDNAAxes,
  CompiledMark,
  CompiledMarkVariant,
  MarkGenome,
  MetaphorKey,
  OpticalSize,
  TerritoryId,
} from '../../types';
import { hashString, norm01, PRNG, round } from '../../prng';
import { applyAxesDelta, describeBrandPosture } from '../../dna/axes';
import { selectBestDisplayFontId } from '../fontEngine';
import { assembleMarkVariant, getOpticalParams, type TerritoryBuildResult } from './common';
import { buildMonogramMark } from './monogram';
import { buildNegativeSpaceMark } from './negativeSpace';
import { buildSwissGridMark } from './swissGrid';
import { buildRibbonMark } from './ribbon';
import { buildMetaphorMark } from './metaphor';
import { buildWordmarkMark } from './wordmark';
import { evaluateMarkOptics } from '../../optics/critic';

export interface TerritoryMeta {
  id: TerritoryId;
  label: string;
  shortLabel: string;
  description: string;
  subRecipes: readonly { id: string; title: string }[];
}

export const TERRITORIES: readonly TerritoryMeta[] = [
  {
    id: 'monogram',
    label: 'Structural Monogram',
    shortLabel: 'Monogram',
    description: 'Real font glyph contours carved & framed with architectural geometry.',
    subRecipes: [
      { id: 'counter-monolith', title: 'Carved Monolith' },
      { id: 'stencil-cut', title: 'Architectural Stencil' },
      { id: 'twin-split', title: 'Framed Initials' },
      { id: 'frame-register', title: 'Registered Crop' },
    ],
  },
  {
    id: 'negative-space',
    label: 'Negative-Space Emblem',
    shortLabel: 'Figure-Ground',
    description: 'Solid geometric monoliths carved by mathematically exact voids.',
    subRecipes: [
      { id: 'eclipse-void', title: 'Eclipse Monolith' },
      { id: 'portal-arch', title: 'Portal Vault' },
      { id: 'split-beam', title: 'Kinetic Split' },
      { id: 'aperture-iris', title: 'Optical Aperture' },
    ],
  },
  {
    id: 'swiss-grid',
    label: 'Swiss Grid System',
    shortLabel: 'Swiss Grid',
    description: 'Constructivist grids & isometric planes with analytical corner fillets.',
    subRecipes: [
      { id: 'isometric-cube', title: 'Isometric Prism' },
      { id: 'pinwheel-frame', title: 'Rotational Shutter' },
      { id: 'stepped-monolith', title: 'Stepped Cadence' },
      { id: 'modular-blocks', title: 'Bauhaus Grid' },
    ],
  },
  {
    id: 'ribbon',
    label: 'Continuous Geometry',
    shortLabel: 'Optical Ribbon',
    description: 'Tangent-locked orbital arcs, mitered chevrons, and kinetic strata.',
    subRecipes: [
      { id: 'orbital-arcs', title: 'Orbital Continuity' },
      { id: 'kinetic-strata', title: 'Velocity Strata' },
      { id: 'interlock-loop', title: 'Interlocked Link' },
      { id: 'miter-chevron', title: 'Mitered Elevation' },
    ],
  },
  {
    id: 'metaphor',
    label: 'Semantic Archetype',
    shortLabel: 'Archetype',
    description: 'Embedding-retrieved parametric symbol morphed continuously by Brand DNA.',
    subRecipes: [
      { id: 'primary-metaphor', title: 'Primary Metaphor' },
      { id: 'secondary-metaphor', title: 'Alternate Metaphor' },
    ],
  },
  {
    id: 'wordmark',
    label: 'Modified Wordmark',
    shortLabel: 'Wordmark',
    description: 'Custom-kerned vector wordmark with DNA-driven typographic echo.',
    subRecipes: [
      { id: 'stencil-echo', title: 'Sliced Wordmark' },
      { id: 'datum-accent', title: 'Datum Wordmark' },
      { id: 'architectural-rule', title: 'Anchored Wordmark' },
    ],
  },
];

const OPTICAL_SIZES: readonly OpticalSize[] = ['display', 'standard', 'micro', 'mono'];

function buildForTerritory(
  brandName: string,
  genome: MarkGenome,
  size: OpticalSize
): TerritoryBuildResult {
  const opt = getOpticalParams(size, genome.axes);
  switch (genome.territory) {
    case 'monogram':
      return buildMonogramMark(brandName, genome, opt);
    case 'negative-space':
      return buildNegativeSpaceMark(genome, opt);
    case 'swiss-grid':
      return buildSwissGridMark(genome, opt);
    case 'ribbon':
      return buildRibbonMark(genome, opt);
    case 'metaphor':
      return buildMetaphorMark(genome, opt);
    case 'wordmark':
      return buildWordmarkMark(brandName, genome, opt);
  }
}

/**
 * Compile one MarkGenome into its complete responsive mark family
 * (Display, Standard, 16px Micro, Monochrome Stencil), construction specs, and Optical Critic score.
 */
export function compileMark(brandName: string, genome: MarkGenome, targetDna: BrandDNAAxes): CompiledMark {
  const variants = {} as Record<OpticalSize, CompiledMarkVariant>;
  let guides: CompiledMark['constructionGuides'] = [];

  for (const size of OPTICAL_SIZES) {
    const res = buildForTerritory(brandName, genome, size);
    if (size === 'display') {
      guides = res.guides;
    }
    variants[size] = assembleMarkVariant(genome, size, res);
  }

  const metrics = evaluateMarkOptics(variants, genome, targetDna);

  // Store measured optical nudge on display/standard variants
  variants.display.opticalOffset = {
    x: round(-metrics.centerOfMass.x * 16, 2),
    y: round(-metrics.centerOfMass.y * 16, 2),
  };
  variants.standard.opticalOffset = variants.display.opticalOffset;

  const clearSpaceUnit = round(Math.max(8, variants.standard.strokeUnit * 1.2), 1);
  const minSizePx = metrics.microLegibility >= 78 ? 16 : metrics.microLegibility >= 62 ? 20 : 24;

  return {
    genome,
    variants,
    constructionGuides: guides,
    clearSpaceUnit,
    minSizePx,
    metrics,
  };
}

/**
 * Build a candidate MarkGenome for a specific territory and recipe index.
 */
export function createCandidateGenome(
  dna: BrandDNA,
  territoryId: TerritoryId,
  variantIndex: number,
  seedSalt = 0,
  dnaDelta: Partial<BrandDNAAxes> = {},
  generation = 0
): MarkGenome {
  const meta = TERRITORIES.find((t) => t.id === territoryId) ?? TERRITORIES[0];
  const axes = applyAxesDelta(dna.axes, dnaDelta);
  const seedKey = `${dna.name}|${territoryId}|${variantIndex}|${seedSalt}|${dna.metaphors[0]}`;
  const seed = hashString(seedKey);
  const rng = new PRNG(seed);

  const sub = meta.subRecipes[variantIndex % meta.subRecipes.length];
  const metaphorIdx = sub.id === 'secondary-metaphor' ? 1 : 0;
  const metaphor: MetaphorKey = dna.metaphors[metaphorIdx] ?? dna.metaphors[0] ?? 'prism';

  const discreteAngles = axes.tension > 0.3 ? [-35, -28, 30, 45] : [0, -45, 45, 90];
  const cutAngleDeg = rng.pick(discreteAngles);
  const rotationDeg = axes.tension > 0.4 ? rng.pick([15, 30, 45, -30]) : rng.pick([0, 45, 90, 180]);

  const fontId = selectBestDisplayFontId(axes, variantIndex);

  const displayTitle =
    territoryId === 'metaphor'
      ? `${metaphor[0].toUpperCase()}${metaphor.slice(1)} Symbol`
      : sub.title;

  return {
    id: `${territoryId}-${seed.toString(36).slice(0, 6)}`,
    seed,
    territory: territoryId,
    territoryLabel: meta.shortLabel,
    subRecipe: sub.id,
    title: displayTitle,
    rationale: `${meta.label} (${displayTitle}) tuned for ${describeBrandPosture(axes).toLowerCase()}.`,
    dnaDelta,
    axes,
    metaphor,
    params: {
      symmetry: round(1 - norm01(axes.tension) * 0.65, 2),
      rotationDeg,
      cutAngleDeg,
      cornerRatio: round(1 - norm01(axes.sharpness), 2),
      voidScale: round(0.45 + (1 - norm01(axes.mass)) * 0.25, 2),
      gridN: axes.complexity > 0.2 ? 3 : 2,
      layerCount: axes.complexity > 0.3 ? 3 : 2,
      fontId,
      variantIndex,
    },
    generation,
  };
}
