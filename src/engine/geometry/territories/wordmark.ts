import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, round } from '../../prng';
import { circlePath, rotatedBarPath, roundedRectPath } from '../bezier';
import { computeWordmarkTracking, extractInitials, extractNormalizedGlyphPath } from '../fontEngine';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 6: Bespoke Modified Wordmark
 * Extracts real opentype.js vector outlines of the brand's actual name and applies
 * a DNA-matched bespoke typographic signature (angled terminal slice, stencil notch,
 * or architectural datum accent). Automatically compiles to a crisp 1-2 letter
 * monogram badge for 16x16 micro optical size!
 */
export function buildWordmarkMark(
  brandName: string,
  genome: MarkGenome,
  opt: OpticalParams
): TerritoryBuildResult {
  const { axes, params, subRecipe } = genome;
  const sharp01 = norm01(axes.sharpness);
  const mass01 = norm01(axes.mass);
  const era01 = norm01(axes.era);

  const elements: SVGElementSpec[] = [];
  const cutouts: SVGElementSpec[] = [];

  // At 16x16 micro size, a full wordmark is unreadable—compile an optically matched micro badge!
  if (opt.isMicro) {
    const initials = extractInitials(brandName, 1);
    const glyph = extractNormalizedGlyphPath(params.fontId, initials, { x: 16, y: 16, w: 68, h: 68 });
    if (glyph) {
      elements.push({ tag: 'path', attrs: { d: glyph.d, fill: 'currentColor' }, motionGroup: 0 });
    }
    const barH = 8;
    elements.push({
      tag: 'path',
      attrs: { d: roundedRectPath(16, 86, 68, barH, sharp01 > 0.5 ? 0 : 4), fill: 'currentColor' },
      motionGroup: 1,
    });
    return {
      elements,
      guides: [{ kind: 'rect', attrs: { x: 16, y: 16, width: 68, height: 78 }, label: 'Micro Wordmark' }],
      strokeUnit: 8,
      viewBoxWidth: 100,
      viewBoxHeight: 100,
    };
  }

  const displayName =
    era01 > 0.55 && sharp01 > 0.5
      ? brandName.trim().toUpperCase()
      : era01 < -0.35
        ? brandName.trim()
        : brandName.trim();

  const text = displayName || 'CANON';
  // Dynamically size viewBox width to keep letters optically commanding even for longer brand names
  const vbW = clamp(Math.round(text.length * 24 + 44), 200, 340);
  const vbH = 92;

  const tracking = computeWordmarkTracking(axes);
  const glyph = extractNormalizedGlyphPath(
    params.fontId,
    text,
    { x: 14, y: 18, w: vbW - 28, h: 56 },
    tracking
  );

  const guides: ConstructionGuide[] = [
    { kind: 'line', attrs: { x1: 12, y1: 18, x2: vbW - 12, y2: 18 }, label: 'Cap Height' },
    { kind: 'line', attrs: { x1: 12, y1: 74, x2: vbW - 12, y2: 74 }, label: 'Baseline' },
  ];

  if (glyph) {
    elements.push({ tag: 'path', attrs: { d: glyph.d, fill: 'currentColor' }, motionGroup: 0 });

    if (subRecipe === 'stencil-echo') {
      // Precision diagonal architectural slice through the leading glyph
      const cutX = glyph.bbox.x1 + Math.min(24, glyph.bbox.width * 0.14);
      const cutY = (glyph.bbox.y1 + glyph.bbox.y2) / 2;
      cutouts.push({
        tag: 'path',
        attrs: {
          d: rotatedBarPath(cutX, cutY, glyph.bbox.height * 1.4, clamp(3.6 + opt.gapBoost * 0.6, 3.4, 6.5), params.cutAngleDeg, 0),
        },
        motionGroup: 1,
      });
    } else if (subRecipe === 'datum-accent') {
      // Geometric registration dot / period block optically scaled to cap-height
      const dotR = clamp(glyph.bbox.height * 0.11, 3.8, 6.5);
      const dotX = Math.min(vbW - 12, glyph.bbox.x2 + dotR + 5);
      const dotY = glyph.bbox.y2 - dotR;
      const d =
        sharp01 > 0.5
          ? roundedRectPath(dotX - dotR, dotY - dotR, dotR * 2, dotR * 2, (1 - sharp01) * 2)
          : circlePath(dotX, dotY, dotR);
      elements.push({ tag: 'path', attrs: { d, fill: 'currentColor' }, motionGroup: 1 });
    } else {
      // 'architectural-rule': weighted datum bar aligned optically under the leading span
      const barH = clamp(3.5 + mass01 * 2.5, 3.2, 6.5);
      const barW = Math.min(glyph.bbox.width * 0.34, 64);
      elements.push({
        tag: 'path',
        attrs: {
          d: roundedRectPath(glyph.bbox.x1, glyph.bbox.y2 + 7, barW, barH, sharp01 > 0.55 ? 0 : barH / 2),
          fill: 'currentColor',
        },
        motionGroup: 1,
      });
    }
  } else {
    elements.push({
      tag: 'path',
      attrs: { d: roundedRectPath(24, 34, vbW - 48, 32, 6), fill: 'currentColor' },
    });
  }

  return {
    elements,
    cutouts,
    guides,
    strokeUnit: round(6 + mass01 * 4, 2),
    viewBoxWidth: vbW,
    viewBoxHeight: vbH,
  };
}
