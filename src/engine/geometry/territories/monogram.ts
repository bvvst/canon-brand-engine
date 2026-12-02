import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, round } from '../../prng';
import {
  chamferedRectPath,
  circlePath,
  f,
  rotatedBarPath,
  roundedRectPath,
  superellipsePath,
} from '../bezier';
import { extractInitials, extractNormalizedGlyphPath } from '../fontEngine';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 1: Structural Monogram Engine
 * Uses real opentype.js glyph outlines extracted from the brand's actual initials
 * and applies architectural/typographic structural transformations:
 *  - counter-monolith: carved letterform inside a DNA-matched geometric monolith (superellipse / chamfer / circle)
 *  - stencil-cut: precision angled negative-space bridge slicing through the glyph
 *  - frame-register: architectural corner registration frame + letterform
 *  - twin-split: two-initial geometric pairing with vertical divider or diagonal shear
 */
export function buildMonogramMark(
  brandName: string,
  genome: MarkGenome,
  opt: OpticalParams
): TerritoryBuildResult {
  const { axes, params, subRecipe } = genome;
  const sharp01 = norm01(axes.sharpness);
  const geom01 = norm01(axes.geometry);
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);

  const useTwoChars = subRecipe === 'twin-split' && extractInitials(brandName, 2).length === 2;
  const initials = extractInitials(brandName, useTwoChars ? 2 : 1);
  const fontId = params.fontId;

  const elements: SVGElementSpec[] = [];
  const cutouts: SVGElementSpec[] = [];
  const guides: ConstructionGuide[] = [
    { kind: 'rect', attrs: { x: 12, y: 12, width: 76, height: 76 }, label: 'Outer Grid' },
    { kind: 'line', attrs: { x1: 50, y1: 6, x2: 50, y2: 94 } },
    { kind: 'line', attrs: { x1: 6, y1: 50, x2: 94, y2: 50 } },
  ];

  // Outer monolith shape helper driven by DNA sharpness & geometry
  const makeFrame = (pad: number): string => {
    const size = 100 - pad * 2;
    const r = (1 - sharp01) * (size * 0.32) * opt.cornerMul;
    if (geom01 < 0.35 && sharp01 < 0.4) {
      return circlePath(50, 50, size / 2);
    }
    if (sharp01 > 0.72 && geom01 > 0.65 && params.variantIndex % 2 === 1) {
      return chamferedRectPath(pad, pad, size, size, size * (0.16 + tension01 * 0.08));
    }
    if (sharp01 < 0.55) {
      return superellipsePath(50, 50, size / 2, size / 2, 2.8 + sharp01 * 3.5);
    }
    return roundedRectPath(pad, pad, size, size, r);
  };

  if (subRecipe === 'counter-monolith') {
    const pad = opt.isMicro ? 8 : 10;
    const outerD = makeFrame(pad);
    const glyphPad = opt.isMicro ? 21 : 23 + (1 - mass01) * 4;
    const glyph = extractNormalizedGlyphPath(fontId, initials, {
      x: glyphPad,
      y: glyphPad,
      w: 100 - glyphPad * 2,
      h: 100 - glyphPad * 2,
    });

    elements.push({
      tag: 'path',
      attrs: { d: outerD, fill: 'currentColor' },
      motionGroup: 0,
    });

    if (glyph) {
      cutouts.push({
        tag: 'path',
        attrs: { d: glyph.d },
        motionGroup: 1,
      });
      // Optional architectural corner notch for avant-garde tension
      if (!opt.isMicro && tension01 > 0.58) {
        const notch = 10 + mass01 * 5;
        cutouts.push({
          tag: 'path',
          attrs: {
            d: `M ${f(100 - pad - notch)} ${f(pad - 1)} L ${f(100 - pad + 1)} ${f(pad - 1)} L ${f(100 - pad + 1)} ${f(pad + notch)} Z`,
          },
          motionGroup: 2,
        });
      }
    } else {
      // Fallback pure geometric monogram pillar if font not loaded yet
      cutouts.push({
        tag: 'path',
        attrs: { d: roundedRectPath(34, 28, 32, 44, (1 - sharp01) * 10) },
      });
    }

    guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: 38 }, label: 'Optical Inscribe' });
    return {
      elements,
      cutouts,
      guides,
      strokeUnit: round(7 + mass01 * 5, 2),
    };
  }

  if (subRecipe === 'stencil-cut') {
    const pad = opt.isMicro ? 12 : 14;
    const glyph = extractNormalizedGlyphPath(fontId, initials, {
      x: pad,
      y: pad,
      w: 100 - pad * 2,
      h: 100 - pad * 2,
    });

    if (glyph) {
      elements.push({
        tag: 'path',
        attrs: { d: glyph.d, fill: 'currentColor' },
        motionGroup: 0,
      });

      // Precision architectural stencil bridge cut across the letterform
      const cutAngle = params.cutAngleDeg;
      const cutWidth = clamp(4.2 + opt.gapBoost * 0.9 + (1 - mass01) * 1.4, 3.8, 9.5);
      const cutOffset = (tension01 - 0.5) * 12;
      cutouts.push({
        tag: 'path',
        attrs: {
          d: rotatedBarPath(50, 50 + cutOffset, 120, cutWidth, cutAngle, 0),
        },
        motionGroup: 1,
      });

      // Small geometric focal dot / registration mark echoing DNA
      if (!opt.isMicro) {
        const dotR = clamp(3.6 + mass01 * 2.4, 3.2, 6.2);
        const dotX = clamp(glyph.bbox.x2 + dotR + 3, 74, 88);
        const dotY = clamp(glyph.bbox.y2 - dotR, 74, 86);
        if (sharp01 > 0.55) {
          elements.push({
            tag: 'path',
            attrs: {
              d: roundedRectPath(dotX - dotR, dotY - dotR, dotR * 2, dotR * 2, (1 - sharp01) * 2),
              fill: 'currentColor',
            },
            motionGroup: 2,
          });
        } else {
          elements.push({
            tag: 'path',
            attrs: { d: circlePath(dotX, dotY, dotR), fill: 'currentColor' },
            motionGroup: 2,
          });
        }
      }

      guides.push({
        kind: 'line',
        attrs: { x1: 8, y1: round(50 + cutOffset - Math.tan((cutAngle * Math.PI) / 180) * 42, 1), x2: 92, y2: round(50 + cutOffset + Math.tan((cutAngle * Math.PI) / 180) * 42, 1) },
        label: `Stencil ${Math.round(cutAngle)}°`,
      });
    } else {
      elements.push({
        tag: 'path',
        attrs: { d: makeFrame(14), fill: 'currentColor' },
      });
    }

    return {
      elements,
      cutouts,
      guides,
      strokeUnit: round(8 + mass01 * 5, 2),
    };
  }

  if (subRecipe === 'twin-split') {
    const outerPad = opt.isMicro ? 9 : 11;
    const outerSize = 100 - outerPad * 2;
    const strokeW = clamp(5.2 + mass01 * 3.4 + opt.strokeBoost * 0.7, 5, 11);
    const r = (1 - sharp01) * 18 * opt.cornerMul;

    // Clean framed badge with optical hollow border (evenodd)
    const outerPath = roundedRectPath(outerPad, outerPad, outerSize, outerSize, r);
    const innerPad = outerPad + strokeW;
    const innerSize = 100 - innerPad * 2;
    const innerR = Math.max(0, r - strokeW * 0.75);
    const innerPath = roundedRectPath(innerPad, innerPad, innerSize, innerSize, innerR);

    elements.push({
      tag: 'path',
      attrs: { d: `${outerPath} ${innerPath}`, fill: 'currentColor', 'fill-rule': 'evenodd' },
      motionGroup: 0,
    });

    const glyphBoxPad = innerPad + (opt.isMicro ? 5 : 8);
    const glyph = extractNormalizedGlyphPath(
      fontId,
      initials,
      {
        x: glyphBoxPad,
        y: glyphBoxPad,
        w: 100 - glyphBoxPad * 2,
        h: 100 - glyphBoxPad * 2,
      },
      -0.045
    );

    if (glyph) {
      elements.push({
        tag: 'path',
        attrs: { d: glyph.d, fill: 'currentColor' },
        motionGroup: 1,
      });
    }

    // Subtle open breach in top-right corner of the frame for architectural breathing room
    const gapLen = opt.isMicro ? 18 : 14 + tension01 * 8;
    cutouts.push({
      tag: 'path',
      attrs: {
        d: rotatedBarPath(100 - outerPad - strokeW / 2, outerPad + strokeW / 2, gapLen * 1.4, strokeW * 1.8, -45, 0),
      },
      motionGroup: 2,
    });

    guides.push({ kind: 'rect', attrs: { x: innerPad, y: innerPad, width: innerSize, height: innerSize }, label: 'Inner Frame' });
    return {
      elements,
      cutouts,
      guides,
      strokeUnit: round(strokeW, 2),
    };
  }

  // Default: 'frame-register' — bold architectural monogram anchored by corner crop / datum bar
  const pad = opt.isMicro ? 14 : 18;
  const glyph = extractNormalizedGlyphPath(fontId, initials, {
    x: pad,
    y: pad,
    w: 100 - pad * 2,
    h: 100 - pad * 2,
  });

  if (glyph) {
    elements.push({
      tag: 'path',
      attrs: { d: glyph.d, fill: 'currentColor' },
      motionGroup: 0,
    });
  }

  const barT = clamp(5.5 + mass01 * 4 + opt.strokeBoost * 0.6, 5, 11);
  const r = (1 - sharp01) * (barT * 0.45);
  // Top-left and bottom-right L-brackets (registration marks)
  const arm = opt.isMicro ? 22 : 24;
  elements.push({
    tag: 'path',
    attrs: {
      d: `M 8 8 H ${8 + arm} V ${8 + barT} H ${8 + barT} V ${8 + arm} H 8 Z`,
      fill: 'currentColor',
    },
    motionGroup: 1,
  });
  elements.push({
    tag: 'path',
    attrs: {
      d: `M 92 92 H ${92 - arm} V ${92 - barT} H ${92 - barT} V ${92 - arm} H 92 Z`,
      fill: 'currentColor',
    },
    motionGroup: 2,
  });
  if (r > 1 && !opt.isMicro) {
    guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: 42 }, label: 'Registration' });
  }

  return {
    elements,
    guides,
    strokeUnit: round(barT, 2),
  };
}
