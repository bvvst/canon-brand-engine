import type { ConstructionGuide, MarkGenome, SVGElementSpec } from '../../types';
import { clamp, norm01, round } from '../../prng';
import {
  chamferedRectPath,
  circlePath,
  f,
  opticalStarPath,
  regularPolygonPoints,
  rotatedBarPath,
  roundedPolygonPath,
  roundedRectPath,
  superellipsePath,
} from '../bezier';
import type { OpticalParams, TerritoryBuildResult } from './common';

/**
 * Territory 2: Negative-Space & Figure-Ground Emblems
 * Solid analytical outer monoliths carved by mathematically exact geometric voids:
 *  - eclipse-void: celestial/optical overlapping circle carved from circle/squircle
 *  - portal-arch: architectural vault/doorway negative space with precision keystone
 *  - split-beam: bold monolith sliced by kinetic parallel or stepped diagonal beam
 *  - aperture-iris: geometric outer polygon with offset luminous inner star/rhombus void
 */
export function buildNegativeSpaceMark(genome: MarkGenome, opt: OpticalParams): TerritoryBuildResult {
  const { axes, params, subRecipe } = genome;
  const sharp01 = norm01(axes.sharpness);
  const geom01 = norm01(axes.geometry);
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);
  const comp01 = norm01(axes.complexity);

  const elements: SVGElementSpec[] = [];
  const cutouts: SVGElementSpec[] = [];
  const guides: ConstructionGuide[] = [
    { kind: 'circle', attrs: { cx: 50, cy: 50, r: 40 }, label: 'Primary Radius' },
    { kind: 'line', attrs: { x1: 50, y1: 6, x2: 50, y2: 94 } },
    { kind: 'line', attrs: { x1: 6, y1: 50, x2: 94, y2: 50 } },
  ];

  const outerPad = opt.isMicro ? 8 : 10;
  const outerSize = 100 - outerPad * 2;
  const outerR = outerSize / 2;

  const makeOuterMonolith = (): string => {
    if (subRecipe === 'eclipse-void' || (geom01 < 0.35 && sharp01 < 0.35)) {
      return circlePath(50, 50, outerR);
    }
    if (sharp01 > 0.72 && params.variantIndex % 2 === 1) {
      return chamferedRectPath(outerPad, outerPad, outerSize, outerSize, outerSize * 0.2);
    }
    if (sharp01 < 0.45) {
      return superellipsePath(50, 50, outerR, outerR, 3 + sharp01 * 3);
    }
    return roundedRectPath(outerPad, outerPad, outerSize, outerSize, (1 - sharp01) * 24 * opt.cornerMul);
  };

  if (subRecipe === 'eclipse-void') {
    const outerD = sharp01 > 0.65
      ? superellipsePath(50, 50, outerR, outerR, 4.5)
      : circlePath(50, 50, outerR);
    elements.push({ tag: 'path', attrs: { d: outerD, fill: 'currentColor' }, motionGroup: 0 });

    const angleRad = ((params.rotationDeg - 35) * Math.PI) / 180;
    const voidR = clamp(21 + (1 - mass01) * 9 + opt.gapBoost * 0.8, 19, 32);
    const offset = clamp(15 + tension01 * 11, 13, 27);
    const vx = 50 + Math.cos(angleRad) * offset;
    const vy = 50 + Math.sin(angleRad) * offset;

    cutouts.push({
      tag: 'path',
      attrs: { d: circlePath(vx, vy, voidR) },
      motionGroup: 1,
    });

    // Optional inner orbiting focal core when complexity > 0 and not micro
    if (!opt.isMicro && comp01 > 0.42) {
      const coreR = clamp(7 + mass01 * 4.5, 6.5, 11.5);
      elements.push({
        tag: 'path',
        attrs: { d: circlePath(vx + Math.cos(angleRad) * 3, vy + Math.sin(angleRad) * 3, coreR), fill: 'currentColor' },
        motionGroup: 2,
      });
    }

    guides.push({ kind: 'circle', attrs: { cx: round(vx, 1), cy: round(vy, 1), r: round(voidR, 1) }, label: 'Void Axis' });
    return { elements, cutouts, guides, strokeUnit: round(outerR - voidR * 0.65, 2) };
  }

  if (subRecipe === 'portal-arch') {
    const outerD = makeOuterMonolith();
    elements.push({ tag: 'path', attrs: { d: outerD, fill: 'currentColor' }, motionGroup: 0 });

    // Clean architectural portal arch cutout grounded to bottom edge
    const archW = clamp(28 + (1 - mass01) * 14 + opt.gapBoost, 26, 44);
    const archR = archW / 2;
    const archTopY = clamp(28 + mass01 * 8, 25, 38);
    const archBottomY = 100 - outerPad + 2;
    const archCenterX = 50 + (tension01 > 0.65 ? 5 : 0);

    const archPath = [
      `M ${f(archCenterX - archR)} ${f(archBottomY)}`,
      `L ${f(archCenterX - archR)} ${f(archTopY + archR)}`,
      `A ${f(archR)} ${f(archR)} 0 0 1 ${f(archCenterX + archR)} ${f(archTopY + archR)}`,
      `L ${f(archCenterX + archR)} ${f(archBottomY)}`,
      'Z',
    ].join(' ');

    cutouts.push({ tag: 'path', attrs: { d: archPath }, motionGroup: 1 });

    // Inner floating pillar or dot inside portal for architectural depth
    if (!opt.isMicro && comp01 > 0.32) {
      const pillW = clamp(archW * 0.34, 8, 15);
      const pillH = clamp(24 + mass01 * 10, 20, 34);
      elements.push({
        tag: 'path',
        attrs: {
          d: roundedRectPath(
            archCenterX - pillW / 2,
            100 - outerPad - pillH,
            pillW,
            pillH,
            sharp01 > 0.55 ? 0 : pillW / 2
          ),
          fill: 'currentColor',
        },
        motionGroup: 2,
      });
    }

    guides.push({ kind: 'circle', attrs: { cx: archCenterX, cy: round(archTopY + archR, 1), r: round(archR, 1) }, label: 'Portal Vault' });
    return { elements, cutouts, guides, strokeUnit: round((outerSize - archW) / 2, 2) };
  }

  if (subRecipe === 'split-beam') {
    const outerD = makeOuterMonolith();
    elements.push({ tag: 'path', attrs: { d: outerD, fill: 'currentColor' }, motionGroup: 0 });

    const angle = params.cutAngleDeg;
    const beamCount = opt.isMicro ? 1 : comp01 > 0.52 ? 2 : 1;
    const beamW = clamp(9 + (1 - mass01) * 5 + opt.gapBoost * 1.1, 8, 16);

    if (beamCount === 1) {
      // Stepped architectural lightning/Z-cut or pure diagonal slash
      if (tension01 > 0.45) {
        const shift = 11 + tension01 * 7;
        cutouts.push({
          tag: 'path',
          attrs: { d: rotatedBarPath(50 - shift * 0.35, 36, 120, beamW, angle, 0) },
          motionGroup: 1,
        });
        cutouts.push({
          tag: 'path',
          attrs: { d: rotatedBarPath(50 + shift * 0.35, 64, 120, beamW * 0.72, angle, 0) },
          motionGroup: 2,
        });
      } else {
        cutouts.push({
          tag: 'path',
          attrs: { d: rotatedBarPath(50, 50, 125, beamW * 1.25, angle, 0) },
          motionGroup: 1,
        });
      }
    } else {
      const spacing = beamW * 1.75;
      const rad = ((angle + 90) * Math.PI) / 180;
      for (const dir of [-0.5, 0.5]) {
        cutouts.push({
          tag: 'path',
          attrs: {
            d: rotatedBarPath(
              50 + Math.cos(rad) * spacing * dir,
              50 + Math.sin(rad) * spacing * dir,
              125,
              beamW * 0.85,
              angle,
              0
            ),
          },
          motionGroup: dir < 0 ? 1 : 2,
        });
      }
    }

    guides.push({ kind: 'rect', attrs: { x: outerPad, y: outerPad, width: outerSize, height: outerSize }, label: `Beam ${Math.round(angle)}°` });
    return { elements, cutouts, guides, strokeUnit: round(beamW, 2) };
  }

  // 'aperture-iris': geometric monolith with crisp central star / diamond / hexagonal negative void
  const sides = geom01 > 0.6 ? (params.variantIndex % 2 === 0 ? 6 : 8) : 4;
  const outerPoly =
    sides === 4
      ? makeOuterMonolith()
      : roundedPolygonPath(
          regularPolygonPoints(50, 50, 42, sides, sides === 6 ? -90 : -67.5),
          (1 - sharp01) * 12 * opt.cornerMul
        );

  elements.push({ tag: 'path', attrs: { d: outerPoly, fill: 'currentColor' }, motionGroup: 0 });

  const voidR = clamp(21 + (1 - mass01) * 8 + opt.gapBoost, 19, 30);
  const voidPath =
    sharp01 > 0.45 && geom01 > 0.45
      ? opticalStarPath(50, 50, voidR * 1.15, 0.22 + (1 - sharp01) * 0.16, 4, params.rotationDeg)
      : roundedPolygonPath(
          regularPolygonPoints(50, 50, voidR, 4, 45 + (tension01 > 0.6 ? 15 : 0)),
          (1 - sharp01) * 6
        );

  cutouts.push({ tag: 'path', attrs: { d: voidPath }, motionGroup: 1 });
  guides.push({ kind: 'circle', attrs: { cx: 50, cy: 50, r: round(voidR, 1) }, label: 'Aperture Core' });

  return { elements, cutouts, guides, strokeUnit: round(40 - voidR, 2) };
}
