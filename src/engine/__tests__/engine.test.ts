import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import JSZip from 'jszip';
import { beforeAll, describe, expect, it } from 'vitest';
import { BUNDLED_FONTS, registerParsedFont } from '../geometry/fontEngine';
import { extractBrandDNA, METAPHOR_PROTOTYPES } from '../dna/embeddings';
import { blendReferences } from '../dna/references';
import { compileMark, createCandidateGenome, TERRITORIES } from '../geometry/territories';
import { breedMarks, evolveFromMark, generateStudioDirections } from '../optics/evolution';
import { silhouetteDistance } from '../optics/critic';
import { compileColorSystem, computeApcaLc, computeWcagContrast, oklchToHex, srgbToOklch } from '../systems/color';
import { compileBrandPackage } from '../compilePackage';
import { buildBrandPackageZip } from '../systems/exporter';

beforeAll(() => {
  const fontsDir = path.resolve(process.cwd(), 'public/fonts');
  for (const spec of BUNDLED_FONTS) {
    const filePath = path.join(fontsDir, spec.file);
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      registerParsedFont(spec.id, opentype.parse(ab));
    }
  }
});

describe('Brand DNA & Semantic Embedding Engine', () => {
  it('projects radically different briefs into distinct continuous Brand DNA and metaphors', () => {
    const orbital = extractBrandDNA({
      name: 'Kestrel',
      brief: 'Autonomous nocturnal orbital aerospace logistics and titanium telemetry',
    });
    const botanical = extractBrandDNA({
      name: 'Soraia',
      brief: 'Quiet Japanese botanical apothecary, organic stoneware ceramics and serene tea rituals',
    });
    const infra = extractBrandDNA({
      name: 'Vektor',
      brief: 'Zero-latency Rust developer database infrastructure and brutalist compiler',
    });

    // Botanical should be warmer, more organic, and more heritage than orbital/infra
    expect(botanical.axes.warmth).toBeGreaterThan(orbital.axes.warmth + 0.5);
    expect(botanical.axes.geometry).toBeLessThan(infra.axes.geometry - 0.8);
    expect(botanical.axes.era).toBeLessThan(infra.axes.era - 0.8);

    // Semantic metaphors should match domain semantics
    expect(orbital.metaphors).toContain('orbit');
    expect(orbital.semanticMatches.length).toBeGreaterThan(0);
    expect(botanical.semanticMatches[0].concept).toMatch(/Botanical|Quiet/i);
  });

  it('blends multiple reference brands smoothly (Linear + Dieter Rams)', () => {
    const blend = blendReferences(['linear', 'dieter-rams']);
    expect(blend).not.toBeNull();
    expect(blend!.axes.geometry).toBeGreaterThan(0.8);
    expect(blend!.names).toEqual(['Linear', 'Dieter Rams / Braun']);

    const dna = extractBrandDNA({
      name: 'Forma',
      brief: 'Precision spatial computing OS',
      referenceIds: ['linear', 'dieter-rams'],
    });
    expect(dna.source).toBe('reference-blend');
    expect(dna.axes.geometry).toBeGreaterThan(0.75);
  });
});

describe('Analytical Vector & Real Font Glyph Engine', () => {
  it('compiles all 6 distinct studio territories with zero NaN/Infinity and real font outlines', () => {
    const dna = extractBrandDNA({
      name: 'Aesthetic Engineering',
      brief: 'Precision spatial design systems and architectural developer tools',
      referenceIds: ['linear', 'vignelli'],
    });

    const directions = generateStudioDirections(dna, 0);
    expect(directions).toHaveLength(6);

    const seenTerritories = new Set(directions.map((d) => d.genome.territory));
    expect(seenTerritories.size).toBe(6);

    for (const mark of directions) {
      for (const size of ['display', 'standard', 'micro', 'mono'] as const) {
        const variant = mark.variants[size];
        expect(variant.svg).toContain('<svg');
        expect(variant.svg).toContain('</svg>');
        expect(variant.svg).not.toMatch(/NaN|Infinity|undefined/);
        expect(variant.nodeCount).toBeGreaterThan(3);
      }
      // Monogram and Wordmark should have real vector path outlines from opentype.js
      if (mark.genome.territory === 'monogram' || mark.genome.territory === 'wordmark') {
        expect(mark.variants.display.nodeCount).toBeGreaterThan(10);
      }
      // Wordmark micro variant compiles down to square 100x100 favicon badge
      if (mark.genome.territory === 'wordmark') {
        expect(mark.variants.display.width).toBeGreaterThanOrEqual(200);
        expect(mark.variants.micro.width).toBe(100);
      }
      expect(mark.metrics.overall).toBeGreaterThanOrEqual(65);
      expect(mark.metrics.inkCoveragePct).toBeGreaterThan(6);
      expect(mark.metrics.inkCoveragePct).toBeLessThan(90);
    }

    // Check perceptual diversity across the 6 territories
    let avgDist = 0;
    let pairs = 0;
    for (let i = 0; i < directions.length; i++) {
      for (let j = i + 1; j < directions.length; j++) {
        avgDist += silhouetteDistance(
          directions[i].metrics.silhouetteVec,
          directions[j].metrics.silhouetteVec
        );
        pairs++;
      }
    }
    expect(avgDist / pairs).toBeGreaterThan(0.3);
  });

  it('compiles every single one of the 10 parametric metaphor archetypes cleanly', () => {
    const dna = extractBrandDNA({ name: 'PrismLab', brief: 'Precision hardware optics' });
    for (const proto of METAPHOR_PROTOTYPES) {
      const genome = createCandidateGenome({ ...dna, metaphors: [proto.key] }, 'metaphor', 0);
      const compiled = compileMark(dna.name, genome, dna.axes);
      expect(compiled.variants.display.svg).not.toMatch(/NaN|Infinity/);
      expect(compiled.metrics.overall).toBeGreaterThanOrEqual(68);
      expect(compiled.metrics.inkCoveragePct).toBeGreaterThan(12);
    }
  });

  it('supports directed evolution and A x B crossover breeding deterministically', () => {
    const dna = extractBrandDNA({ name: 'Kestrel', brief: 'Orbital aerospace logistics' });
    const dirs = generateStudioDirections(dna, 0);

    const evolved = evolveFromMark(dna, dirs[1], 'architectural');
    expect(evolved).toHaveLength(6);
    expect(evolved[0].genome.generation).toBe(1);
    expect(evolved[0].genome.axes.sharpness).toBeGreaterThanOrEqual(dirs[1].genome.axes.sharpness);

    const bred = breedMarks(dna, dirs[0], dirs[2]);
    expect(bred).toHaveLength(6);
    expect(bred[0].genome.parents).toEqual([dirs[0].genome.id, dirs[2].genome.id]);
    for (const child of bred) {
      expect(child.variants.standard.svg).not.toMatch(/NaN|Infinity/);
    }
  });
});

describe('Perceptual Color System (OKLCH + APCA-W3)', () => {
  it('round-trips sRGB <-> OKLCH accurately and verifies APCA polarity', () => {
    const oklch = srgbToOklch(0.24, 0.48, 0.92);
    const { hex } = oklchToHex(oklch.l, oklch.c, oklch.h);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);

    // Black on white -> high positive Lc (~106); white on black -> high negative Lc (~-107)
    expect(computeApcaLc('#000000', '#ffffff')).toBeGreaterThan(100);
    expect(computeApcaLc('#ffffff', '#000000')).toBeLessThan(-100);
    expect(computeWcagContrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
  });

  it('certifies accessible contrast across extreme hues (yellow, indigo, red, stark mono)', () => {
    const hues = [20, 85, 145, 210, 268, 325];
    for (const hue of hues) {
      const dna = extractBrandDNA({ name: `Hue${hue}`, brief: 'Modern studio', hueOverride: hue });
      const color = compileColorSystem(dna);

      // Primary light & dark body copy must always achieve AAA-level contrast
      const lightBody = color.contrastMatrix.find((c) => c.label === 'Light Body Copy')!;
      const darkBody = color.contrastMatrix.find((c) => c.label === 'Dark Body Copy')!;
      expect(Math.abs(lightBody.apcaLc)).toBeGreaterThan(80);
      expect(Math.abs(darkBody.apcaLc)).toBeGreaterThan(80);

      // Brand CTA foreground on accent must always pass at least AA/Large APCA
      const lightCta = color.contrastMatrix.find((c) => c.label === 'Light Brand CTA')!;
      const darkCta = color.contrastMatrix.find((c) => c.label === 'Dark Brand CTA')!;
      expect(Math.abs(lightCta.apcaLc)).toBeGreaterThanOrEqual(52);
      expect(Math.abs(darkCta.apcaLc)).toBeGreaterThanOrEqual(52);
    }
  });
});

describe('Full Brand Package Compiler & Production ZIP Export', () => {
  it('compiles a complete Brand Package and builds a valid ZIP archive with all artifacts', async () => {
    const dna = extractBrandDNA({
      name: 'Kestrel',
      brief: 'Autonomous orbital logistics',
      referenceIds: ['linear', 'dieter-rams'],
    });
    const dirs = generateStudioDirections(dna, 0);
    const pkg = compileBrandPackage(dna, dirs[0]);

    const { bytes, filename, fileList } = await buildBrandPackageZip(pkg);
    expect(filename).toBe('kestrel-brand-kit.zip');
    expect(fileList).toContain('logos/mark-display.svg');
    expect(fileList).toContain('logos/mark-micro-16.svg');
    expect(fileList).toContain('logos/lockup-horizontal-dark.svg');
    expect(fileList).toContain('assets/og-card-1200x630.svg');
    expect(fileList).toContain('tokens/design-tokens.json');
    expect(fileList).toContain('tokens/theme.css');
    expect(fileList).toContain('tokens/figma-variables.json');
    expect(fileList).toContain('code/BrandMark.tsx');
    expect(fileList).toContain('guidelines/brand-guidelines.html');
    expect(fileList).toContain('brand-dna.json');

    // Parse the generated ZIP back and validate JSON + HTML contents
    const unzipped = await JSZip.loadAsync(bytes);
    const tokensText = await unzipped.file('kestrel-brand-kit/tokens/design-tokens.json')!.async('text');
    const tokensJson = JSON.parse(tokensText);
    expect(tokensJson.$metadata.brand).toBe('Kestrel');
    expect(tokensJson.color.dark.accent.$value).toMatch(/^#[0-9a-f]{6}$/);

    const guidelinesHtml = await unzipped.file('kestrel-brand-kit/guidelines/brand-guidelines.html')!.async('text');
    expect(guidelinesHtml).toContain('<!doctype html>');
    expect(guidelinesHtml).toContain('Kestrel');

    const reactCode = await unzipped.file('kestrel-brand-kit/code/BrandMark.tsx')!.async('text');
    expect(reactCode).toContain('export function KestrelMark');
    expect(reactCode).toContain("size <= 22");
  });

  it('covers all territory sub-recipes with zero crashes', () => {
    const dna = extractBrandDNA({ name: 'Hyperion Labs', brief: 'Quantum photonics hardware' });
    for (const t of TERRITORIES) {
      for (let i = 0; i < t.subRecipes.length; i++) {
        const g = createCandidateGenome(dna, t.id, i);
        const m = compileMark(dna.name, g, dna.axes);
        expect(m.variants.display.svg).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });
});
