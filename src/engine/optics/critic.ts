import type {
  BrandDNAAxes,
  CompiledMarkVariant,
  MarkGenome,
  OpticalMetrics,
  OpticalSize,
  SVGElementSpec,
} from '../types';
import { clamp, norm01, round } from '../prng';
import { axesDistance } from '../dna/axes';

interface PolyPt {
  x: number;
  y: number;
}

/**
 * Lightweight, zero-dependency analytical SVG path flattener for fast, deterministic
 * rasterization into 32x32 and 16x16 optical evaluation buffers (works in browser & Node).
 */
function flattenPathD(d: string): PolyPt[][] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];

  const subpaths: PolyPt[][] = [];
  let current: PolyPt[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let cmd = '';
  let i = 0;

  const num = () => Number(tokens[i++] ?? 0);

  while (i < tokens.length) {
    const t = tokens[i];
    if (/^[a-zA-Z]$/.test(t)) {
      cmd = t;
      i++;
      if (cmd === 'Z' || cmd === 'z') {
        if (current.length > 0) {
          current.push({ x: sx, y: sy });
          subpaths.push(current);
          current = [];
        }
        cx = sx;
        cy = sy;
      }
      continue;
    }

    switch (cmd) {
      case 'M':
      case 'm': {
        const nx = num();
        const ny = num();
        if (current.length > 0) subpaths.push(current);
        cx = cmd === 'm' ? cx + nx : nx;
        cy = cmd === 'm' ? cy + ny : ny;
        sx = cx;
        sy = cy;
        current = [{ x: cx, y: cy }];
        cmd = cmd === 'm' ? 'l' : 'L';
        break;
      }
      case 'L':
      case 'l': {
        const nx = num();
        const ny = num();
        cx = cmd === 'l' ? cx + nx : nx;
        cy = cmd === 'l' ? cy + ny : ny;
        current.push({ x: cx, y: cy });
        break;
      }
      case 'H':
      case 'h': {
        const nx = num();
        cx = cmd === 'h' ? cx + nx : nx;
        current.push({ x: cx, y: cy });
        break;
      }
      case 'V':
      case 'v': {
        const ny = num();
        cy = cmd === 'v' ? cy + ny : ny;
        current.push({ x: cx, y: cy });
        break;
      }
      case 'Q':
      case 'q': {
        const x1 = cmd === 'q' ? cx + num() : num();
        const y1 = cmd === 'q' ? cy + num() : num();
        const x2 = cmd === 'q' ? cx + num() : num();
        const y2 = cmd === 'q' ? cy + num() : num();
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const m = 1 - u;
          current.push({
            x: m * m * cx + 2 * m * u * x1 + u * u * x2,
            y: m * m * cy + 2 * m * u * y1 + u * u * y2,
          });
        }
        cx = x2;
        cy = y2;
        break;
      }
      case 'C':
      case 'c': {
        const x1 = cmd === 'c' ? cx + num() : num();
        const y1 = cmd === 'c' ? cy + num() : num();
        const x2 = cmd === 'c' ? cx + num() : num();
        const y2 = cmd === 'c' ? cy + num() : num();
        const x3 = cmd === 'c' ? cx + num() : num();
        const y3 = cmd === 'c' ? cy + num() : num();
        const steps = 8;
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const m = 1 - u;
          current.push({
            x: m * m * m * cx + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3,
            y: m * m * m * cy + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3,
          });
        }
        cx = x3;
        cy = y3;
        break;
      }
      case 'A':
      case 'a': {
        let rx = Math.abs(num());
        let ry = Math.abs(num());
        const rotDeg = num();
        const largeArc = num();
        const sweep = num();
        const x2 = cmd === 'a' ? cx + num() : num();
        const y2 = cmd === 'a' ? cy + num() : num();

        if (rx < 1e-4 || ry < 1e-4) {
          current.push({ x: x2, y: y2 });
          cx = x2;
          cy = y2;
          break;
        }
        // Center parameterization of SVG elliptical arc
        const phi = (rotDeg * Math.PI) / 180;
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);
        const dx2 = (cx - x2) / 2;
        const dy2 = (cy - y2) / 2;
        const x1p = cosP * dx2 + sinP * dy2;
        const y1p = -sinP * dx2 + cosP * dy2;

        const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
        if (lambda > 1) {
          const s = Math.sqrt(lambda);
          rx *= s;
          ry *= s;
        }
        const numSq = Math.max(0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p);
        const denSq = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
        const coef = (largeArc === sweep ? -1 : 1) * Math.sqrt(numSq / Math.max(denSq, 1e-9));
        const cxp = (coef * rx * y1p) / ry;
        const cyp = (-coef * ry * x1p) / rx;

        const acx = cosP * cxp - sinP * cyp + (cx + x2) / 2;
        const acy = sinP * cxp + cosP * cyp + (cy + y2) / 2;

        const vecAngle = (ux: number, uy: number, vx: number, vy: number) => {
          const dot = clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1);
          const sign = ux * vy - uy * vx < 0 ? -1 : 1;
          return sign * Math.acos(dot);
        };

        const theta1 = vecAngle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
        let dTheta = vecAngle(
          (x1p - cxp) / rx,
          (y1p - cyp) / ry,
          (-x1p - cxp) / rx,
          (-y1p - cyp) / ry
        );
        if (!sweep && dTheta > 0) dTheta -= Math.PI * 2;
        if (sweep && dTheta < 0) dTheta += Math.PI * 2;

        const steps = Math.max(6, Math.ceil((Math.abs(dTheta) / Math.PI) * 10));
        for (let s = 1; s <= steps; s++) {
          const ang = theta1 + (dTheta * s) / steps;
          const ex = rx * Math.cos(ang);
          const ey = ry * Math.sin(ang);
          current.push({
            x: cosP * ex - sinP * ey + acx,
            y: sinP * ex + cosP * ey + acy,
          });
        }
        cx = x2;
        cy = y2;
        break;
      }
      default:
        i++;
        break;
    }
  }
  if (current.length > 0) subpaths.push(current);
  return subpaths;
}

/** Point-in-multipolygon using even-odd parity ray casting */
function pointInSubpaths(px: number, py: number, subpaths: readonly PolyPt[][]): boolean {
  let inside = false;
  for (const poly of subpaths) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
  }
  return inside;
}

function rasterizeVariant(variant: CompiledMarkVariant, gridSize: number): Uint8Array {
  const buf = new Uint8Array(gridSize * gridSize);
  const posPolys: PolyPt[][][] = [];
  const cutPolys: PolyPt[][][] = [];

  for (const el of variant.elements) {
    if (el.tag !== 'path' || typeof el.attrs.d !== 'string') continue;
    const flattened = flattenPathD(el.attrs.d);
    if (flattened.length === 0) continue;
    if (el.isCutout) cutPolys.push(flattened);
    else posPolys.push(flattened);
  }

  const vbW = variant.width;
  const vbH = variant.height;
  // Evaluate directly across the mark's own aspect-normalized viewBox so wide wordmarks
  // are judged on their actual frame rather than empty square letterbox padding.
  for (let gy = 0; gy < gridSize; gy++) {
    const py = ((gy + 0.5) / gridSize) * vbH;
    for (let gx = 0; gx < gridSize; gx++) {
      const px = ((gx + 0.5) / gridSize) * vbW;
      let filled = false;
      for (const poly of posPolys) {
        if (pointInSubpaths(px, py, poly)) {
          filled = true;
          break;
        }
      }
      if (filled) {
        for (const cut of cutPolys) {
          if (pointInSubpaths(px, py, cut)) {
            filled = false;
            break;
          }
        }
      }
      if (filled) buf[gy * gridSize + gx] = 1;
    }
  }
  return buf;
}

function analyzeComponents(buf: Uint8Array, size: number): { components: number; straySpecks: number } {
  const visited = new Uint8Array(size * size);
  let components = 0;
  let straySpecks = 0;
  const queue = new Int32Array(size * size);

  for (let idx = 0; idx < size * size; idx++) {
    if (buf[idx] === 0 || visited[idx]) continue;
    components++;
    let head = 0;
    let tail = 0;
    queue[tail++] = idx;
    visited[idx] = 1;
    let area = 0;

    while (head < tail) {
      const cur = queue[head++];
      area++;
      const x = cur % size;
      const y = (cur / size) | 0;
      const neighbors = [
        x > 0 ? cur - 1 : -1,
        x < size - 1 ? cur + 1 : -1,
        y > 0 ? cur - size : -1,
        y < size - 1 ? cur + size : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && buf[n] === 1 && !visited[n]) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }
    if (area <= 2) straySpecks++;
  }
  return { components, straySpecks };
}

/**
 * Multi-scale optical & geometric critic.
 * Scores a compiled responsive mark family across 5 real dimensions:
 *  1. 16x16 Micro-Legibility Survival
 *  2. Optical Center of Mass Balance
 *  3. Ink Coverage / Figure-Ground Ratio (calibrated to DNA mass)
 *  4. Geometry Hygiene & Vector Node Economy
 *  5. Brand DNA Alignment
 */
export function evaluateMarkOptics(
  variants: Record<OpticalSize, CompiledMarkVariant>,
  genome: MarkGenome,
  targetDna: BrandDNAAxes
): OpticalMetrics {
  const std = variants.standard;
  const micro = variants.micro;

  const grid32 = rasterizeVariant(std, 32);
  const grid16Micro = rasterizeVariant(micro, 16);
  const grid16Std = rasterizeVariant(std, 16);

  // 1. Ink coverage & Center of Mass on 32x32
  let inkPixels = 0;
  let sumX = 0;
  let sumY = 0;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      if (grid32[y * 32 + x]) {
        inkPixels++;
        sumX += (x + 0.5) / 32;
        sumY += (y + 0.5) / 32;
      }
    }
  }

  const inkCoveragePct = round((inkPixels / 1024) * 100, 1);
  const comX = inkPixels > 0 ? sumX / inkPixels - 0.5 : 0;
  const comY = inkPixels > 0 ? sumY / inkPixels - 0.5 : 0;
  const comDist = Math.hypot(comX, comY);

  // Optical balance: 100 when centered, smoothly decays as center of mass drifts
  const opticalBalance = Math.round(clamp(100 - comDist * 260, 42, 99));

  // Target ink density adapts to Brand DNA mass (-1 -> 26%, +1 -> 54%)
  const isWordmark = genome.territory === 'wordmark';
  const targetInk = isWordmark ? 22 + norm01(genome.axes.mass) * 14 : 28 + norm01(genome.axes.mass) * 26;
  const inkDelta = Math.abs(inkCoveragePct - targetInk);
  const inkBalanceScore = Math.round(clamp(100 - inkDelta * 1.9, 40, 99));

  // 2. Micro-legibility at 16x16: ink preservation + edge contrast + negative space retention
  let microInk = 0;
  let microEdges = 0;
  let overlap = 0;
  let union = 0;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const idx = y * 16 + x;
      const m = grid16Micro[idx];
      const s = grid16Std[idx];
      if (m) microInk++;
      if (m && s) overlap++;
      if (m || s) union++;
      if (x < 15 && m !== grid16Micro[idx + 1]) microEdges++;
      if (y < 15 && m !== grid16Micro[idx + 16]) microEdges++;
    }
  }
  const microInkRatio = microInk / 256;
  const microCoverageOk = microInkRatio >= 0.16 && microInkRatio <= 0.72 ? 1 : 0.65;
  const microEdgeQuality = clamp(microEdges / 42, 0.35, 1.0);
  const microConsistency = isWordmark ? 0.88 : union > 0 ? clamp(overlap / union + 0.22, 0.45, 1) : 0.5;
  const microLegibility = Math.round(
    clamp((microCoverageOk * 42 + microEdgeQuality * 34 + microConsistency * 24), 52, 99)
  );

  // 3. Connected components & stray speck hygiene
  const { components, straySpecks } = analyzeComponents(grid32, 32);
  const nodeBudget = genome.territory === 'monogram' || isWordmark ? 180 : 64;
  const nodePenalty = Math.max(0, (std.nodeCount - nodeBudget) * 0.25);
  const speckPenalty = straySpecks * 9;
  const fragmentPenalty = isWordmark ? 0 : Math.max(0, (components - 6) * 5);
  const vectorEconomy = Math.round(clamp(98 - nodePenalty - speckPenalty - fragmentPenalty, 50, 99));

  // 4. DNA Alignment
  const dnaDist = axesDistance(genome.axes, targetDna);
  const dnaAlignment = Math.round(clamp(99 - dnaDist * 55, 55, 99));

  // Composite Studio Score
  const overall = Math.round(
    microLegibility * 0.28 +
      opticalBalance * 0.2 +
      inkBalanceScore * 0.2 +
      vectorEconomy * 0.17 +
      dnaAlignment * 0.15
  );

  // Compact 16x16 silhouette embedding vector for perceptual diversity deduplication
  const silhouetteVec = Array.from(grid16Std);

  const verdicts: string[] = [];
  if (microLegibility >= 85) verdicts.push('16px Crisp');
  else if (microLegibility >= 72) verdicts.push('Favicon Ready');
  if (opticalBalance >= 88) verdicts.push('Optically Centered');
  if (vectorEconomy >= 90) verdicts.push('Ultra-Clean Paths');
  if (straySpecks === 0 && components <= 5) verdicts.push('Zero Stray Specks');
  if (inkCoveragePct >= 26 && inkCoveragePct <= 58) verdicts.push('Balanced Ink Mass');

  return {
    overall,
    microLegibility,
    opticalBalance,
    inkCoveragePct,
    inkBalanceScore,
    connectedComponents: components,
    straySpecks,
    vectorEconomy,
    dnaAlignment,
    centerOfMass: { x: round(comX, 3), y: round(comY, 3) },
    silhouetteVec,
    verdicts: verdicts.slice(0, 3),
  };
}

/**
 * Compute perceptual silhouette distance (1 - IoU) between two marks for farthest-point diversity.
 */
export function silhouetteDistance(a: readonly number[], b: readonly number[]): number {
  let inter = 0;
  let union = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] && b[i]) inter++;
    if (a[i] || b[i]) union++;
  }
  if (union === 0) return 1;
  return 1 - inter / union;
}
