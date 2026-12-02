import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, round } from '../../prng';
import {
  annularSectorPath,
  circlePath,
  f,
  opticalStarPath,
  regularPolygonPoints,
  rotatePt,
  rotatedBarPath,
  roundedPolygonPath,
  roundedRectPath,
} from '../bezier';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 5: Semantic Metaphor Grammar
 * 10 embedding-retrieved parametric analytical archetypes that continuously morph across all 8 Brand DNA axes:
 * apex | aperture | beacon | prism | compass | keystone | orbit | pulse | nexus | weave
 */
export function buildMetaphorMark(genome: MarkGenome, opt: OpticalParams): TerritoryBuildResult {
  const { axes, metaphor } = genome;
  const sharp01 = norm01(axes.sharpness);
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);
  const comp01 = norm01(axes.complexity);
  const fillet = (1 - sharp01) * 6.5 * opt.cornerMul;

  const elements: SVGElementSpec[] = [];
  const cutouts: SVGElementSpec[] = [];
  const guides: ConstructionGuide[] = [
    { kind: 'circle', attrs: { cx: 50, cy: 50, r: 40 }, label: `Metaphor: ${metaphor}` },
    { kind: 'line', attrs: { x1: 50, y1: 6, x2: 50, y2: 94 } },
    { kind: 'line', attrs: { x1: 6, y1: 50, x2: 94, y2: 50 } },
  ];

  switch (metaphor) {
    case 'apex': {
      // Sculpted architectural delta / mountain apex with inner floating core or slit
      const outerPts = [
        { x: 50, y: 11 },
        { x: 89, y: 85 },
        { x: 11, y: 85 },
      ];
      elements.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(outerPts, fillet * 1.1), fill: 'currentColor' },
        motionGroup: 0,
      });

      const innerScale = clamp(0.42 + (1 - mass01) * 0.16 + opt.gapBoost * 0.02, 0.38, 0.6);
      const innerPts = [
        { x: 50, y: 85 - 74 * innerScale },
        { x: 50 + 39 * innerScale, y: 88 },
        { x: 50 - 39 * innerScale, y: 88 },
      ];
      cutouts.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(innerPts, fillet * 0.5) },
        motionGroup: 1,
      });

      if (!opt.isMicro && tension01 > 0.42) {
        // Kinetic diagonal ascension slice
        cutouts.push({
          tag: 'path',
          attrs: { d: rotatedBarPath(61, 56, 54, clamp(5 + opt.gapBoost * 0.8, 5, 9), -32, 0) },
          motionGroup: 2,
        });
      }
      return { elements, cutouts, guides, strokeUnit: round(11 + mass01 * 5, 2) };
    }

    case 'aperture': {
      // 6-blade or 4-blade precision optical shutter / camera iris
      const blades = opt.isMicro ? 4 : comp01 > 0.45 ? 6 : 4;
      const rOuter = 40;
      const rInner = clamp(15 + (1 - mass01) * 7 + opt.gapBoost * 0.7, 14, 24);
      const gap = clamp(3.2 + opt.gapBoost * 0.7, 3, 6.5);

      elements.push({
        tag: 'path',
        attrs: {
          d: `${circlePath(50, 50, rOuter)} ${circlePath(50, 50, rInner, true)}`,
          fill: 'currentColor',
          'fill-rule': 'evenodd',
        },
        motionGroup: 0,
      });

      for (let i = 0; i < blades; i++) {
        const a = (i * 360) / blades + 15;
        const rad = (a * Math.PI) / 180;
        const tx = 50 + Math.cos(rad) * rInner;
        const ty = 50 + Math.sin(rad) * rInner;
        // Tangent shutter seam extending outward
        cutouts.push({
          tag: 'path',
          attrs: {
            d: rotatedBarPath(
              tx + Math.cos(rad + Math.PI / 2) * 20,
              ty + Math.sin(rad + Math.PI / 2) * 20,
              46,
              gap,
              a + 90,
              0
            ),
          },
          motionGroup: (i % 3) + 1,
        });
      }
      guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: round(rInner, 1) }, label: 'Iris Aperture' });
      return { elements, cutouts, guides, strokeUnit: round(rOuter - rInner, 2) };
    }

    case 'beacon': {
      // Optical 4- or 6-point radiant star with balanced focal core
      const pts = opt.isMicro ? 4 : comp01 > 0.55 ? 6 : 4;
      const pull = clamp(0.2 + mass01 * 0.16, 0.16, 0.4);
      const rot = tension01 > 0.55 ? 45 / (pts / 4) : 0;
      elements.push({
        tag: 'path',
        attrs: { d: opticalStarPath(50, 50, 42, pull, pts, rot), fill: 'currentColor' },
        motionGroup: 0,
      });
      if (!opt.isMicro && comp01 > 0.25) {
        const coreR = clamp(7 + (1 - mass01) * 4, 6.5, 11.5);
        cutouts.push({
          tag: 'path',
          attrs: { d: circlePath(50, 50, coreR) },
          motionGroup: 1,
        });
      }
      return { elements, cutouts, guides, strokeUnit: round(10 + mass01 * 5, 2) };
    }

    case 'prism': {
      // Diamond / faceted crystal monolith with precision refractive split
      const outer = regularPolygonPoints(50, 50, 41, 4, -90);
      elements.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(outer, fillet), fill: 'currentColor' },
        motionGroup: 0,
      });
      const cutW = clamp(4.8 + opt.gapBoost * 0.9, 4.5, 9);
      // Refractive Y-split creating 3 crisp optical facets
      cutouts.push({
        tag: 'path',
        attrs: { d: rotatedBarPath(50, 29, 46, cutW, 90, 0) },
        motionGroup: 1,
      });
      cutouts.push({
        tag: 'path',
        attrs: { d: rotatedBarPath(33, 61, 48, cutW, 148, 0) },
        motionGroup: 2,
      });
      cutouts.push({
        tag: 'path',
        attrs: { d: rotatedBarPath(67, 61, 48, cutW, 32, 0) },
        motionGroup: 2,
      });
      return { elements, cutouts, guides, strokeUnit: round(12 + mass01 * 4, 2) };
    }

    case 'compass': {
      // Aerodynamic directional vector / compass needle inside precision ring arc
      const needle = [
        { x: 50, y: 10 },
        { x: 76, y: 84 },
        { x: 50, y: 67 },
        { x: 24, y: 84 },
      ].map((p) => rotatePt(p, 50, 50, tension01 > 0.35 ? 35 : 0));

      elements.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(needle, fillet * 0.7), fill: 'currentColor' },
        motionGroup: 0,
      });

      if (!opt.isMicro) {
        const cut = rotatePt({ x: 50, y: 48 }, 50, 50, tension01 > 0.35 ? 35 : 0);
        cutouts.push({
          tag: 'path',
          attrs: {
            d: rotatedBarPath(cut.x, cut.y, 44, clamp(4.2 + opt.gapBoost * 0.8, 4, 8), tension01 > 0.35 ? 125 : 90, 0),
          },
          motionGroup: 1,
        });
      }
      return { elements, cutouts, guides, strokeUnit: round(11 + mass01 * 4, 2) };
    }

    case 'keystone': {
      // Architectural trapezoidal keystone & grounded pillars
      const pillarW = clamp(18 + mass01 * 5, 16, 24);
      const gap = clamp(5 + opt.gapBoost * 0.9, 4.8, 9.5);
      // Top keystone trapezoid
      const topPts = [
        { x: 14, y: 14 },
        { x: 86, y: 14 },
        { x: 76, y: 43 },
        { x: 24, y: 43 },
      ];
      elements.push({
        tag: 'path',
        attrs: { d: roundedPolygonPath(topPts, fillet * 0.8), fill: 'currentColor' },
        motionGroup: 0,
      });
      // Left and right architectural columns
      elements.push({
        tag: 'path',
        attrs: {
          d: roundedRectPath(20, 43 + gap, pillarW, 86 - (43 + gap), fillet * 0.6),
          fill: 'currentColor',
        },
        motionGroup: 1,
      });
      elements.push({
        tag: 'path',
        attrs: {
          d: roundedRectPath(80 - pillarW, 43 + gap, pillarW, 86 - (43 + gap), fillet * 0.6),
          fill: 'currentColor',
        },
        motionGroup: 2,
      });
      return { elements, guides, strokeUnit: round(pillarW, 2) };
    }

    case 'orbit': {
      // Tilted planetary orbital ring + crisp central sphere with clean halo cutout
      const planetR = clamp(16 + mass01 * 5, 15, 22);
      const ringW = clamp(8.5 + mass01 * 3.5 + opt.strokeBoost * 0.7, 8, 13.5);
      const tilt = -28;
      // Outer elliptical orbit built via SVG path transform (crisp 2-arc ellipse ring)
      elements.push({
        tag: 'path',
        attrs: {
          d: annularSectorPath(50, 50, 41 - ringW, 41, 20, 320, sharp01 < 0.45),
          fill: 'currentColor',
          transform: `rotate(${tilt} 50 50) scale(1 0.56) translate(0 39.3)`,
        },
        motionGroup: 0,
      });
      // Clean negative halo behind central orb
      cutouts.push({
        tag: 'path',
        attrs: { d: circlePath(50, 50, planetR + clamp(4 + opt.gapBoost * 0.7, 3.8, 7)) },
        motionGroup: 1,
      });
      // Central orb (added as second non-masked? Wait: cutouts mask all elements! So use compound evenodd or clean offset core!)
      // Better: draw solid planet and split the ring into front/back sectors with no mask collision!
      elements.length = 0;
      cutouts.length = 0;
      // Solid center orb
      elements.push({
        tag: 'path',
        attrs: { d: circlePath(50, 50, planetR), fill: 'currentColor' },
        motionGroup: 0,
      });
      // Two balanced orbital arcs embracing the sphere cleanly
      elements.push({
        tag: 'path',
        attrs: {
          d: annularSectorPath(50, 50, 40 - ringW, 40, -145 + tilt, -15 + tilt, sharp01 < 0.45),
          fill: 'currentColor',
        },
        motionGroup: 1,
      });
      elements.push({
        tag: 'path',
        attrs: {
          d: annularSectorPath(50, 50, 40 - ringW, 40, 35 + tilt, 165 + tilt, sharp01 < 0.45),
          fill: 'currentColor',
        },
        motionGroup: 2,
      });
      return { elements, guides, strokeUnit: round(ringW, 2) };
    }

    case 'pulse': {
      // Harmonic acoustic / signal equalizer bars with balanced silhouette envelope
      const bars = opt.isMicro ? 4 : 5;
      const pad = 12;
      const gap = clamp(4.6 + opt.gapBoost * 0.7, 4.5, 8);
      const barW = (100 - pad * 2 - gap * (bars - 1)) / bars;
      const heights = bars === 4 ? [36, 72, 54, 28] : [30, 58, 76, 48, 26];
      const r = sharp01 > 0.65 ? 1.5 : barW / 2;

      heights.forEach((h, idx) => {
        const x = pad + idx * (barW + gap);
        const y = 50 - h / 2 + (tension01 > 0.5 ? (idx % 2 === 0 ? -3 : 3) : 0);
        elements.push({
          tag: 'path',
          attrs: { d: roundedRectPath(x, y, barW, h, r), fill: 'currentColor' },
          motionGroup: idx % 3,
        });
      });
      return { elements, guides, strokeUnit: round(barW, 2) };
    }

    case 'nexus': {
      // 4-node connected architectural hub with thick crisp bridges & bold focal nodes
      const nodeR = clamp(10.5 + mass01 * 3.5 + opt.strokeBoost * 0.4, 10, 15);
      const barT = clamp(6.5 + mass01 * 2.5 + opt.strokeBoost * 0.6, 6, 11);
      const dist = 27;
      const rot = tension01 > 0.45 ? 45 : 0;
      const nodes = [0, 90, 180, 270].map((a) => {
        const rad = ((a + rot) * Math.PI) / 180;
        return { x: 50 + Math.cos(rad) * dist, y: 50 + Math.sin(rad) * dist };
      });

      // Connecting cross-bars
      elements.push({
        tag: 'path',
        attrs: { d: rotatedBarPath(50, 50, dist * 2, barT, rot, 0), fill: 'currentColor' },
        motionGroup: 0,
      });
      elements.push({
        tag: 'path',
        attrs: { d: rotatedBarPath(50, 50, dist * 2, barT, rot + 90, 0), fill: 'currentColor' },
        motionGroup: 0,
      });

      // Outer satellite nodes
      nodes.forEach((n, idx) => {
        const d =
          sharp01 > 0.65
            ? roundedRectPath(n.x - nodeR, n.y - nodeR, nodeR * 2, nodeR * 2, 2.5)
            : circlePath(n.x, n.y, nodeR);
        elements.push({ tag: 'path', attrs: { d, fill: 'currentColor' }, motionGroup: (idx % 2) + 1 });
      });

      // Center hollow eye for precision clarity
      cutouts.push({
        tag: 'path',
        attrs: { d: circlePath(50, 50, clamp(6.5 + opt.gapBoost * 0.5, 6, 10)) },
        motionGroup: 2,
      });

      return { elements, cutouts, guides, strokeUnit: round(barT, 2) };
    }

    case 'weave':
    default: {
      // Interlocking architectural basket-weave / lattice (Bottega / Vignelli / modern craft)
      const thick = clamp(14 + mass01 * 4 + opt.strokeBoost * 0.6, 13, 19);
      const gap = clamp(4.5 + opt.gapBoost * 0.8, 4.2, 8.5);
      const r = (1 - sharp01) * 5 * opt.cornerMul;

      // 4 balanced interlocking rectangular bands leaving a crisp square center window
      const bands = [
        { x: 12, y: 12, w: 56, h: thick },
        { x: 88 - thick, y: 12, w: thick, h: 56 },
        { x: 32, y: 88 - thick, w: 56, h: thick },
        { x: 12, y: 32, w: thick, h: 56 },
      ];
      bands.forEach((b, idx) => {
        // Trim slightly at overlap corners for clean woven gap
        const trim = idx === 0 || idx === 2 ? gap : 0;
        const x = idx === 0 ? b.x : idx === 2 ? b.x + trim : b.x;
        const w = idx === 0 || idx === 2 ? b.w - trim : b.w;
        const y = idx === 1 ? b.y : idx === 3 ? b.y + gap : b.y;
        const h = idx === 1 || idx === 3 ? b.h - gap : b.h;
        elements.push({
          tag: 'path',
          attrs: { d: roundedRectPath(x, y, w, h, r), fill: 'currentColor' },
          motionGroup: idx,
        });
      });

      guides.push({ kind: 'rect', attrs: { x: 12 + thick, y: 12 + thick, width: 76 - thick * 2, height: 76 - thick * 2 }, label: 'Weave Window' });
      return { elements, guides, strokeUnit: round(thick, 2) };
    }
  }
}
