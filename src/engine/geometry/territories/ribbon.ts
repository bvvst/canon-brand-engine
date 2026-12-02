import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, round } from '../../prng';
import {
  annularSectorPath,
  circlePath,
  f,
  rotatePt,
  rotatedBarPath,
  roundedPolygonPath,
  roundedRectPath,
  superellipsePath,
} from '../bezier';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 4: Continuous Ribbon & Optical Geometry
 * Exact offset arcs, mitered architectural ribbons, interlocking stadium loops, and kinetic strata.
 */
export function buildRibbonMark(genome: MarkGenome, opt: OpticalParams): TerritoryBuildResult {
  const { axes, params, subRecipe } = genome;
  const sharp01 = norm01(axes.sharpness);
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);
  const comp01 = norm01(axes.complexity);

  const elements: SVGElementSpec[] = [];
  const cutouts: SVGElementSpec[] = [];
  const guides: ConstructionGuide[] = [
    { kind: 'circle', attrs: { cx: 50, cy: 50, r: 40 }, label: 'Outer Orbit' },
    { kind: 'circle', attrs: { cx: 50, cy: 50, r: 22 }, label: 'Inner Orbit' },
    { kind: 'line', attrs: { x1: 50, y1: 6, x2: 50, y2: 94 } },
  ];

  if (subRecipe === 'orbital-arcs') {
    const strokeW = clamp(9 + mass01 * 5.5 + opt.strokeBoost * 0.9, 8.5, 16);
    const roundCaps = sharp01 < 0.45;
    const baseRot = params.rotationDeg;

    // Outer primary C-arc (260° sweep)
    const rOut = 41;
    const rIn = rOut - strokeW;
    elements.push({
      tag: 'path',
      attrs: {
        d: annularSectorPath(50, 50, rIn, rOut, baseRot - 130, baseRot + 125, roundCaps),
        fill: 'currentColor',
      },
      motionGroup: 0,
    });

    // Inner counter-rotating arc with guaranteed optical gap
    const gap = clamp(4.8 + opt.gapBoost * 0.9, 4.5, 9);
    const r2Out = rIn - gap;
    const r2In = Math.max(7, r2Out - strokeW * 0.9);
    if (r2Out - r2In >= 5.5) {
      elements.push({
        tag: 'path',
        attrs: {
          d: annularSectorPath(50, 50, r2In, r2Out, baseRot + 45, baseRot + 260, roundCaps),
          fill: 'currentColor',
        },
        motionGroup: 1,
      });
    }

    // Focal satellite dot inside the breach
    if (!opt.isMicro && comp01 > 0.25) {
      const midR = (rIn + rOut) / 2;
      const dotA = ((baseRot + 178) * Math.PI) / 180;
      elements.push({
        tag: 'path',
        attrs: {
          d: circlePath(50 + Math.cos(dotA) * midR, 50 + Math.sin(dotA) * midR, strokeW * 0.48),
          fill: 'currentColor',
        },
        motionGroup: 2,
      });
    }

    return { elements, guides, strokeUnit: round(strokeW, 2) };
  }

  if (subRecipe === 'interlock-loop') {
    // Two interlocking stadium links offset diagonally with clean negative-space over/under weave
    const thick = clamp(9.5 + mass01 * 4.5 + opt.strokeBoost * 0.8, 9, 15);
    const w = 54;
    const h = 34;
    const rOuter = sharp01 > 0.65 ? 6 : h / 2;
    const rInner = Math.max(0, rOuter - thick);
    const shift = 11;
    const angle = tension01 > 0.4 ? -35 : 0;

    const makeLink = (cx: number, cy: number): string => {
      const o = roundedRectPath(cx - w / 2, cy - h / 2, w, h, rOuter);
      const i = roundedRectPath(cx - w / 2 + thick, cy - h / 2 + thick, w - thick * 2, h - thick * 2, rInner);
      return `${o} ${i}`;
    };

    const p1 = rotatePt({ x: 50 - shift, y: 50 - shift * 0.7 }, 50, 50, angle);
    const p2 = rotatePt({ x: 50 + shift, y: 50 + shift * 0.7 }, 50, 50, angle);

    elements.push({
      tag: 'path',
      attrs: {
        d: makeLink(p1.x, p1.y),
        fill: 'currentColor',
        'fill-rule': 'evenodd',
        transform: angle ? `rotate(${f(angle)} ${f(p1.x)} ${f(p1.y)})` : '',
      },
      motionGroup: 0,
    });
    elements.push({
      tag: 'path',
      attrs: {
        d: makeLink(p2.x, p2.y),
        fill: 'currentColor',
        'fill-rule': 'evenodd',
        transform: angle ? `rotate(${f(angle)} ${f(p2.x)} ${f(p2.y)})` : '',
      },
      motionGroup: 1,
    });

    // Clean weave breach between intersecting bridges
    const breach = clamp(3.8 + opt.gapBoost * 0.8, 3.5, 7);
    cutouts.push({
      tag: 'path',
      attrs: { d: rotatedBarPath(50, 50, 14, breach, angle + 90, 0) },
      motionGroup: 2,
    });

    return { elements, cutouts, guides, strokeUnit: round(thick, 2) };
  }

  if (subRecipe === 'kinetic-strata') {
    // Precision parallel strata carved out of a crisp geometric disc or squircle (Linear / IBM / Swiss poster)
    const outerD =
      sharp01 > 0.62
        ? superellipsePath(50, 50, 40, 40, 4.5)
        : circlePath(50, 50, 40);
    elements.push({ tag: 'path', attrs: { d: outerD, fill: 'currentColor' }, motionGroup: 0 });

    const stripes = opt.isMicro ? 2 : comp01 > 0.5 ? 4 : 3;
    const angle = params.cutAngleDeg;
    const gapW = clamp(4.8 + (1 - mass01) * 2.5 + opt.gapBoost * 0.8, 4.5, 9.5);
    const pitch = clamp(64 / (stripes + 1), 11, 20);
    const rad = ((angle + 90) * Math.PI) / 180;

    for (let i = 0; i < stripes; i++) {
      const offset = (i - (stripes - 1) / 2) * pitch;
      // Progressive strata width for optical velocity (Linear-style)
      const w = gapW * (0.75 + (i / Math.max(1, stripes - 1)) * 0.55);
      cutouts.push({
        tag: 'path',
        attrs: {
          d: rotatedBarPath(
            50 + Math.cos(rad) * offset,
            50 + Math.sin(rad) * offset,
            115,
            w,
            angle,
            0
          ),
        },
        motionGroup: (i % 3) + 1,
      });
    }

    guides.push({ kind: 'line', attrs: { x1: 12, y1: 50, x2: 88, y2: 50 }, label: `${stripes} Strata` });
    return { elements, cutouts, guides, strokeUnit: round(pitch - gapW, 2) };
  }

  // 'miter-chevron': stacked architectural chevrons / wings
  const count = opt.isMicro ? 2 : comp01 > 0.45 ? 3 : 2;
  const thick = clamp(11 + mass01 * 5 + opt.strokeBoost * 0.8, 10, 17);
  const spacing = thick + clamp(6.5 + opt.gapBoost * 0.9, 6, 12);
  const fillet = (1 - sharp01) * 4.5 * opt.cornerMul;
  const halfSpan = 36;
  const rise = 20 + tension01 * 8;
  const startY = 50 - ((count - 1) * spacing) / 2 - rise * 0.35;
  const rot = params.variantIndex % 2 === 1 ? 90 : 0;

  for (let i = 0; i < count; i++) {
    const y0 = startY + i * spacing;
    const rawPts = [
      { x: 50 - halfSpan, y: y0 + rise },
      { x: 50, y: y0 },
      { x: 50 + halfSpan, y: y0 + rise },
      { x: 50 + halfSpan, y: y0 + rise + thick },
      { x: 50, y: y0 + thick },
      { x: 50 - halfSpan, y: y0 + rise + thick },
    ];
    const pts = rot ? rawPts.map((p) => rotatePt(p, 50, 50, rot)) : rawPts;
    elements.push({
      tag: 'path',
      attrs: { d: roundedPolygonPath(pts, fillet), fill: 'currentColor' },
      motionGroup: i,
    });
  }

  return { elements, guides, strokeUnit: round(thick, 2) };
}
