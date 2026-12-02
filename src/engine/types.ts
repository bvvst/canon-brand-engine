export type DNAAxisKey =
  | 'geometry'
  | 'mass'
  | 'tension'
  | 'era'
  | 'warmth'
  | 'chroma'
  | 'complexity'
  | 'sharpness';

export interface BrandDNAAxes {
  /** -1 organic/fluid <-> +1 strict geometric */
  geometry: number;
  /** -1 hairline/ethereal <-> +1 monolithic/heavy */
  mass: number;
  /** -1 calm/balanced <-> +1 kinetic/asymmetric */
  tension: number;
  /** -1 heritage/editorial <-> +1 technical/avant-garde */
  era: number;
  /** -1 clinical/cool <-> +1 human/tactile */
  warmth: number;
  /** -1 restrained/achromatic <-> +1 expressive/vibrant */
  chroma: number;
  /** -1 essential/minimal <-> +1 intricate/engineered */
  complexity: number;
  /** -1 soft/sculpted <-> +1 crisp/architectural */
  sharpness: number;
}

export type MetaphorKey =
  | 'apex'
  | 'aperture'
  | 'beacon'
  | 'prism'
  | 'compass'
  | 'keystone'
  | 'orbit'
  | 'pulse'
  | 'nexus'
  | 'weave';

export type TerritoryId =
  | 'monogram'
  | 'negative-space'
  | 'swiss-grid'
  | 'ribbon'
  | 'metaphor'
  | 'wordmark';

export type OpticalSize = 'display' | 'standard' | 'micro' | 'mono';

export type LockupLayout = 'horizontal' | 'stacked' | 'wordmark' | 'badge';

export interface SemanticMatch {
  concept: string;
  similarity: number;
  metaphor?: MetaphorKey;
  hueHint?: number;
}

export interface BrandDNA {
  name: string;
  tagline: string;
  brief: string;
  axes: BrandDNAAxes;
  /** Top ranked semantic metaphors retrieved from embedding space */
  metaphors: MetaphorKey[];
  /** Optional explicit primary hue override in OKLCH degrees [0..360] */
  hueOverride: number | null;
  /** Derived primary hue from brief/references/moodboard [0..360] */
  derivedHue: number;
  /** Active design reference IDs blended into this DNA */
  referenceIds: string[];
  /** Transparent embedding cosine scores from the semantic engine */
  semanticMatches: SemanticMatch[];
  /** Source of extraction */
  source: 'semantic-local' | 'reference-blend' | 'moodboard' | 'llm-live' | 'manual';
  /** Rationale generated for positioning */
  rationale: string;
}

export interface ReferenceBrand {
  id: string;
  name: string;
  category: string;
  eraLabel: string;
  tagline: string;
  axes: BrandDNAAxes;
  hue: number;
  preferredMetaphors: MetaphorKey[];
  preferredFontFamily: string;
  swatchHex: string;
}

export interface MarkGenome {
  id: string;
  seed: number;
  territory: TerritoryId;
  territoryLabel: string;
  subRecipe: string;
  /** Short poetic design direction title (e.g. "Architectural Stencil A") */
  title: string;
  /** Design rationale tying this mark to Brand DNA */
  rationale: string;
  /** Local DNA offset relative to brand DNA (allows directed evolution & breeding) */
  dnaDelta: Partial<BrandDNAAxes>;
  /** Effective axes used when compiling this candidate */
  axes: BrandDNAAxes;
  /** Metaphor chosen if applicable */
  metaphor: MetaphorKey;
  /** Continuous structural parameters [0..1] */
  params: {
    symmetry: number; // 0..1
    rotationDeg: number; // discrete crisp angles (0, 45, 90, etc.) or kinetic tilt
    cutAngleDeg: number;
    cornerRatio: number; // 0..1
    voidScale: number; // 0..1
    gridN: number; // 3 or 4
    layerCount: number; // 1..4
    fontId: string;
    variantIndex: number;
  };
  /** Parent IDs if bred via crossover */
  parents?: [string, string];
  generation: number;
}

export interface ConstructionGuide {
  kind: 'circle' | 'line' | 'rect';
  attrs: Record<string, number | string>;
  label?: string;
}

export interface SVGElementSpec {
  tag: 'path' | 'circle' | 'rect' | 'polygon' | 'line';
  attrs: Record<string, string | number>;
  /** Animation role for procedural motion identity */
  motionGroup?: number;
  /** Whether this element is a negative-space cutout (for mask/background fill) */
  isCutout?: boolean;
}

export interface CompiledMarkVariant {
  size: OpticalSize;
  viewBox: string;
  width: number;
  height: number;
  /** Pure SVG inner markup (uses currentColor for ink, mask for true transparent voids!) */
  svg: string;
  /** Structured path/element data for motion and inspection */
  elements: SVGElementSpec[];
  /** Number of path segments / anchor nodes */
  nodeCount: number;
  /** Key stroke unit in viewBox units (used to derive clear-space `1x` and lockup gap) */
  strokeUnit: number;
  /** Optical centering shift computed analytically or by critic */
  opticalOffset: { x: number; y: number };
  /** Dark-mode optical bleed compensation stroke delta (negative = thinner on dark) */
  darkBleedDelta: number;
}

export interface OpticalMetrics {
  /** Overall composite score 0..100 */
  overall: number;
  /** 16x16 micro-legibility survival score 0..100 */
  microLegibility: number;
  /** Visual center of mass alignment score 0..100 */
  opticalBalance: number;
  /** Ink coverage percentage 0..100 */
  inkCoveragePct: number;
  /** Ink balance score 0..100 */
  inkBalanceScore: number;
  /** Connected components count (1..4 ideal, >8 penalized as confetti) */
  connectedComponents: number;
  /** Tiny stray specks detected at 64x64 */
  straySpecks: number;
  /** Geometry hygiene & low-node economy score 0..100 */
  vectorEconomy: number;
  /** Alignment score with target Brand DNA 0..100 */
  dnaAlignment: number;
  /** Measured center of mass offset in normalized [-0.5..0.5] coords */
  centerOfMass: { x: number; y: number };
  /** Compact 16x16 grayscale silhouette vector for perceptual diversity deduplication */
  silhouetteVec: number[];
  /** Diagnostic badges */
  verdicts: string[];
}

export interface CompiledMark {
  genome: MarkGenome;
  variants: Record<OpticalSize, CompiledMarkVariant>;
  /** Construction grid overlay guides in 0..100 viewBox space */
  constructionGuides: ConstructionGuide[];
  /** Clear-space unit (1x) in viewBox units */
  clearSpaceUnit: number;
  /** Minimum recommended physical/screen size in px */
  minSizePx: number;
  /** Optical critic evaluation */
  metrics: OpticalMetrics;
  /** Optional live AI vision critique note */
  aiCritique?: {
    score: number;
    note: string;
  };
}

export interface OklchColor {
  l: number; // 0..1
  c: number; // 0..0.4
  h: number; // 0..360
}

export interface ColorSwatch {
  token: string;
  label: string;
  hex: string;
  oklch: OklchColor;
  oklchCss: string;
  apcaOnLight: number;
  apcaOnDark: number;
  wcagOnLight: number;
  wcagOnDark: number;
}

export interface ContrastPair {
  label: string;
  fgToken: string;
  bgToken: string;
  fgHex: string;
  bgHex: string;
  apcaLc: number;
  wcagRatio: number;
  passLevel: 'AAA' | 'AA' | 'Large' | 'Fail';
}

export interface ColorSystem {
  seedHue: number;
  secondaryHue: number;
  temperatureLabel: string;
  chromaLabel: string;
  light: {
    bg: ColorSwatch;
    surface: ColorSwatch;
    surfaceElevated: ColorSwatch;
    border: ColorSwatch;
    ink: ColorSwatch;
    inkMuted: ColorSwatch;
    accent: ColorSwatch;
    accentInk: ColorSwatch;
    secondary: ColorSwatch;
  };
  dark: {
    bg: ColorSwatch;
    surface: ColorSwatch;
    surfaceElevated: ColorSwatch;
    border: ColorSwatch;
    ink: ColorSwatch;
    inkMuted: ColorSwatch;
    accent: ColorSwatch;
    accentInk: ColorSwatch;
    secondary: ColorSwatch;
  };
  neutralRamp: ColorSwatch[];
  accentRamp: ColorSwatch[];
  semantic: {
    success: ColorSwatch;
    warning: ColorSwatch;
    danger: ColorSwatch;
    info: ColorSwatch;
  };
  contrastMatrix: ContrastPair[];
}

export interface FontSpec {
  id: string;
  family: string;
  file: string;
  weight: number;
  style: 'normal' | 'italic';
  classification: 'geometric-sans' | 'neo-grotesk' | 'editorial-serif' | 'expressive-display' | 'humanist-sans' | 'technical-mono';
  axesAffinity: Partial<BrandDNAAxes>;
  trackingBase: number; // em
  xHeightRatio: number;
}

export interface TypeScaleStep {
  token: string;
  role: string;
  sizePx: number;
  sizeRem: string;
  lineHeight: number;
  trackingEm: number;
  weight: number;
  familyRole: 'display' | 'body' | 'mono';
}

export interface TypographySystem {
  display: FontSpec;
  body: FontSpec;
  mono: FontSpec;
  scaleRatio: number;
  scaleName: string;
  wordmarkTrackingEm: number;
  wordmarkCase: 'title' | 'upper' | 'lower';
  /** Custom typographic echo applied to wordmark */
  echoStyle: 'angled-terminal' | 'stencil-notch' | 'geometric-accent' | 'optical-tight' | 'editorial-ligature';
  steps: TypeScaleStep[];
  pairingRationale: string;
}

export interface MotionSystem {
  archetype: 'snappy-precision' | 'monolithic-weight' | 'kinetic-spring' | 'calm-editorial' | 'tactile-glide';
  easingName: string;
  cubicBezier: [number, number, number, number];
  cubicBezierCss: string;
  durationMs: number;
  staggerMs: number;
  pulseDurationMs: number;
  rationale: string;
  cssKeyframes: string;
}

export interface BrandAssets {
  seamlessPatternSvg: string;
  supergraphicSvg: string;
  ogCardSvg: string;
  appIconSvg: string;
  faviconSvg: string;
}

export interface CompiledBrandPackage {
  dna: BrandDNA;
  mark: CompiledMark;
  color: ColorSystem;
  typography: TypographySystem;
  motion: MotionSystem;
  assets: BrandAssets;
  compiledAt: string;
}

export interface AiProviderConfig {
  provider: 'none' | 'openai' | 'anthropic' | 'gemini';
  apiKey: string;
  model: string;
}
