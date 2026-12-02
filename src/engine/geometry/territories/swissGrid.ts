import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, PRNG, round } from '../../prng';
import {
  circlePath,
  f,
  regularPolygonPoints,
  rotatePt,
  roundedPolygonPath,
  roundedRectPath,
} from '../bezier';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 3: Swiss Grid & Modular Construction
 * Iconic modernist grid marks built with analytical tangent-locked fillets & exact grid alignment
 * (inspired by Vignelli, Paul Rand, Wim Crouwel, Bauhaus, Chase, Figma, Mitsubishi):
 *  - modular-blocks: asymmetric or rotational 3x3 / 2x2 Bauhaus quarter-circle & block tiles
 *  - isometric-cube: razor-clean hexagonal/isometric 3-plane architectural prism with crisp channels
 *  - pinwheel-frame: 4-way rotational interlocking architectural L-beams around a central void
 *  - stepped-monolith: bold Swiss stepped staircase / ascending columns with optical fillets
 */
export function buildSwissGridMark(genome: MarkGenome, opt: OpticalParams): TerritoryBuildResult {
  const { axes, params, subRecipe } = genome;
  const sharp01 = norm01(axes.sharpness);
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);
  const comp01 = norm01(axes.complexity);
  const rng = new PRNG(genome.seed ^ 0x51a7);

  const elements: SVGElementSpec[] = [];
  const guides: ConstructionGuide[] = [
    { kind: 'rect', attrs: { x: 12, y: 12, width: 76, height: 76 }, label: 'Swiss Grid' },
    { kind: 'line', attrs: { x1: 37.33, y1: 12, x2: 37.33, y2: 88 } },
    { kind: 'line', attrs: { x1: 62.66, y1: 12, x2: 62.66, y2: 88 } },
    { kind: 'line', attrs: { x1: 12, y1: 37.33, x2: 88, y2: 37.33 } },
    { kind: 'line', attrs: { x1: 12, y1: 62.66, x2: 88, y2: 62.66 } },
  ];

  if (subRecipe === 'isometric-cube') {
    const cx = 50;
    const cy = 50;
    const R = opt.isMicro ? 42 : 41;
    const gap = clamp(2.6 + (1 - mass01) * 1.8 + opt.gapBoost * 0.7, 2.5, 6.2);
    const fillet = (1 - sharp01) * 5.5 * opt.cornerMul;
    const rot = tension01 > 0.62 ? 15 : 0;

    // 6 outer vertices of regular hexagon
    const hex = regularPolygonPoints(cx, cy, R, 6, -90 + rot);
    // 3 isometric faces pulled outward by `gap` along their bisector normals
    const faceIndices: [number, number, number][] = [
      [5, 0, 1], // top
      [1, 2, 3], // bottom-right
      [3, 4, 5], // bottom-left
    ];

    faceIndices.forEach(([a, b, c], idx) => {
      const bisectorAngle = ((-90 + rot + idx * 120) * Math.PI) / 180;
      const dx = Math.cos(bisectorAngle) * gap;
      const dy = Math.sin(bisectorAngle) * gap;
      const quad = [
        { x: cx + dx, y: cy + dy },
        { x: hex[a].x + dx * 0.35, y: hex[a].y + dy * 0.35 },
        { x: hex[b].x + dx * 0.35, y: hex[b].y + dy * 0.35 },
        { x: hex[c].x + dx * 0.35, y: hex[c].y + dy * 0.35 },
      ];
      // Give subtle visual hierarchy via architectural cutout on one face (not opacity so mono stays 100% crisp!)
      const d = roundedPolygonPath(quad, fillet);
      if (idx === 0 && !opt.isMicro && comp01 > 0.35) {
        // Hollow top face for airy architectural contrast
        const innerScale = 0.48;
        const center = {
          x: (quad[0].x + quad[2].x) / 2,
          y: (quad[0].y + quad[2].y) / 2,
        };
        const innerQuad = quad.map((p) => ({
          x: center.x + (p.x - center.x) * innerScale,
          y: center.y + (p.y - center.y) * innerScale,
        }));
        const innerD = roundedPolygonPath(innerQuad, fillet * 0.5);
        elements.push({
          tag: 'path',
          attrs: { d: `${d} ${innerD}`, fill: 'currentColor', 'fill-rule': 'evenodd' },
          motionGroup: idx,
        });
      } else {
        elements.push({
          tag: 'path',
          attrs: { d, fill: 'currentColor' },
          motionGroup: idx,
        });
      }
    });

    guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: R }, label: 'Iso Circumcircle' });
    return { elements, guides, strokeUnit: round(gap * 2.2, 2) };
  }

  if (subRecipe === 'pinwheel-frame') {
    const cx = 50;
    const cy = 50;
    const outer = opt.isMicro ? 40 : 39;
    const armThick = clamp(12 + mass01 * 6 + opt.strokeBoost * 0.8, 11, 20);
    const gap = clamp(3.5 + opt.gapBoost * 0.9, 3.2, 7.5);
    const fillet = (1 - sharp01) * 6 * opt.cornerMul;
    const baseRot = tension01 > 0.55 ? 45 : 0;

    // 4-fold rotational interlocking blades (Chase / Vignelli / architectural shutter feel)
    const bladeLen = outer - gap * 0.5;
    for (let i = 0; i < 4; i++) {
      const deg = baseRot + i * 90;
      const rawPts = [
        { x: cx - outer, y: cy - outer },
        { x: cx + bladeLen - armThick - gap, y: cy - outer },
        { x: cx + bladeLen - armThick - gap, y: cy - outer + armThick },
        { x: cx - outer + armThick, y: cy - outer + armThick },
        { x: cx - outer + armThick, y: cy - gap * 0.7 },
        { x: cx - outer, y: cy - gap * 0.7 },
      ];
      const pts = rawPts.map((p) => rotatePt(p, cx, cy, deg));
      elements.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(pts, fillet), fill: 'currentColor' },
        motionGroup: i,
      });
    }

    guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: round(outer - armThick, 1) }, label: 'Core Void' });
    return { elements, guides, strokeUnit: round(armThick, 2) };
  }

  if (subRecipe === 'stepped-monolith') {
    const cols = opt.isMicro ? 3 : comp01 > 0.48 ? 4 : 3;
    const pad = opt.isMicro ? 11 : 12;
    const totalW = 100 - pad * 2;
    const gap = clamp(4.2 + (1 - mass01) * 3 + opt.gapBoost * 0.8, 4, 9);
    const colW = (totalW - gap * (cols - 1)) / cols;
    const r = (1 - sharp01) * (colW * 0.45) * opt.cornerMul;
    const mirrored = params.variantIndex % 2 === 1;

    for (let i = 0; i < cols; i++) {
      const stepT = i / (cols - 1); // 0..1
      const h = 34 + stepT * 42;
      const x = pad + i * (colW + gap);
      const y = mirrored ? 12 + (1 - stepT) * 20 : 88 - h;
      const corners: [number, number, number, number] =
        sharp01 < 0.35
          ? [r, r, r, r]
          : [r, 0, r, 0];
      elements.push({
        tag: 'path',
        attrs: { d: roundedRectPath(x, y, colW, h, corners), fill: 'currentColor' },
        motionGroup: i,
      });
    }

    return { elements, guides, strokeUnit: round(colW, 2) };
  }

  // 'modular-blocks': 2x2 or 3x3 Bauhaus / Swiss modular quarter-circle & square construction
  const n = opt.isMicro ? 2 : params.gridN === 3 && comp01 > 0.25 ? 3 : 2;
  const pad = opt.isMicro ? 11 : 12;
  const gap = clamp(3.6 + (1 - mass01) * 2.4 + opt.gapBoost * 0.8, 3.2, 8);
  const cell = (100 - pad * 2 - gap * (n - 1)) / n;

  // Deterministic, balanced modular pattern (always fills >= 60% of cells and stays optically balanced)
  const presets2x2: readonly (readonly ('full' | 'tl' | 'tr' | 'br' | 'bl' | 'dot' | 'empty')[])[] = [
    ['tl', 'full', 'full', 'br'],
    ['full', 'tr', 'bl', 'dot'],
    ['tl', 'tr', 'full', 'br'],
    ['dot', 'full', 'bl', 'full'],
  ];
  const presets3x3: readonly (readonly ('full' | 'tl' | 'tr' | 'br' | 'bl' | 'dot' | 'empty')[])[] = [
    ['tl', 'full', 'tr', 'full', 'dot', 'empty', 'bl', 'full', 'br'],
    ['full', 'tr', 'empty', 'full', 'full', 'tr', 'bl', 'full', 'full'],
    ['tl', 'full', 'dot', 'empty', 'full', 'full', 'dot', 'bl', 'br'],
  ];

  const pattern = n === 2 ? rng.pick(presets2x2) : rng.pick(presets3x3);
  const baseCorner = (1 - sharp01) * cell * 0.22 * opt.cornerMul;

  pattern.forEach((kind, idx) => {
    if (kind === 'empty') return;
    const row = Math.floor(idx / n);
    const col = idx % n;
    const x = pad + col * (cell + gap);
    const y = pad + row * (cell + gap);

    let d = '';
    if (kind === 'dot') {
      d = circlePath(x + cell / 2, y + cell / 2, cell * 0.46);
    } else if (kind === 'full') {
      d = roundedRectPath(x, y, cell, cell, baseCorner);
    } else {
      // Quarter-circle / leaf Bauhaus tile
      const big = cell * (0.85 - sharp01 * 0.35);
      const sm = baseCorner;
      const radii: [number, number, number, number] =
        kind === 'tl'
          ? [big, sm, sm, sm]
          : kind === 'tr'
            ? [sm, big, sm, sm]
            : kind === 'br'
              ? [sm, sm, big, sm]
              : [sm, sm, sm, big];
      d = roundedRectPath(x, y, cell, cell, radii);
    }

    elements.push({
      tag: 'path',
      attrs: { d, fill: 'currentColor' },
      motionGroup: idx % 4,
    });
  });

  guides.push({ kind: 'line', attrs: { x1: 12, y1: 12, x2: 88, y2: 88 }, label: `${n}×${n} Bauhaus` });
  return { elements, guides, strokeUnit: round(cell * 0.5, 2) };
}
