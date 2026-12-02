import { clamp, round } from '../prng';

export interface Pt {
  x: number;
  y: number;
}

export const f = (n: number) => round(n, 2);

/**
 * Analytical rounded polygon path with exact tangent-locked circular arcs at each vertex.
 * Never produces blobby outlines; every corner is mathematically C1 tangent continuous.
 */
export function roundedPolygonPath(points: readonly Pt[], radius: number): string {
  const n = points.length;
  if (n < 3) return '';
  if (radius <= 0.05) {
    return (
      `M ${f(points[0].x)} ${f(points[0].y)} ` +
      points
        .slice(1)
        .map((p) => `L ${f(p.x)} ${f(p.y)}`)
        .join(' ') +
      ' Z'
    );
  }

  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 < 1e-4 || len2 < 1e-4) continue;

    const u1x = v1x / len1;
    const u1y = v1y / len1;
    const u2x = v2x / len2;
    const u2y = v2y / len2;

    const dot = clamp(u1x * u2x + u1y * u2y, -0.9999, 0.9999);
    const angle = Math.acos(dot);
    const halfTan = Math.tan(angle / 2);
    const maxDist = Math.min(len1, len2) * 0.46;
    const dist = Math.min(radius / Math.max(halfTan, 0.05), maxDist);
    const actualR = dist * halfTan;

    const p1x = curr.x + u1x * dist;
    const p1y = curr.y + u1y * dist;
    const p2x = curr.x + u2x * dist;
    const p2y = curr.y + u2y * dist;

    // Cross product determines arc sweep direction
    const cross = u1x * u2y - u1y * u2x;
    const sweep = cross < 0 ? 1 : 0;

    if (i === 0) {
      parts.push(`M ${f(p1x)} ${f(p1y)}`);
    } else {
      parts.push(`L ${f(p1x)} ${f(p1y)}`);
    }

    if (actualR > 0.1) {
      parts.push(`A ${f(actualR)} ${f(actualR)} 0 0 ${sweep} ${f(p2x)} ${f(p2y)}`);
    } else {
      parts.push(`L ${f(p2x)} ${f(p2y)}`);
    }
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Analytical rounded rectangle with per-corner radii [tl, tr, br, bl].
 */
export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  radii: number | [number, number, number, number]
): string {
  const maxR = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = (
    typeof radii === 'number' ? [radii, radii, radii, radii] : radii
  ).map((r) => clamp(r, 0, maxR));

  return [
    `M ${f(x + tl)} ${f(y)}`,
    `L ${f(x + w - tr)} ${f(y)}`,
    tr > 0.05 ? `A ${f(tr)} ${f(tr)} 0 0 1 ${f(x + w)} ${f(y + tr)}` : '',
    `L ${f(x + w)} ${f(y + h - br)}`,
    br > 0.05 ? `A ${f(br)} ${f(br)} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : '',
    `L ${f(x + bl)} ${f(y + h)}`,
    bl > 0.05 ? `A ${f(bl)} ${f(bl)} 0 0 1 ${f(x)} ${f(y + h - bl)}` : '',
    `L ${f(x)} ${f(y + tl)}`,
    tl > 0.05 ? `A ${f(tl)} ${f(tl)} 0 0 1 ${f(x + tl)} ${f(y)}` : '',
    'Z',
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * Smooth Lamé superellipse (squircle) using cubic Bézier approximation (Apple/iOS curvature style).
 * n = 2 -> circle, n = 4.2 -> refined squircle, n = 8 -> architectural soft square.
 */
export function superellipsePath(cx: number, cy: number, rx: number, ry: number, exponent = 4): string {
  const n = clamp(exponent, 2, 12);
  // 4-quadrant analytical cubic Bézier fit to superellipse (high C2 precision, only 4 cubics!)
  // kappa = 0.5522847 for circle (n=2), approaches 1.0 as n increases
  const kappa = clamp(0.55228 + (1 - 2 / n) * 0.42, 0.55228, 0.96);
  const kx = rx * kappa;
  const ky = ry * kappa;

  return [
    `M ${f(cx)} ${f(cy - ry)}`,
    `C ${f(cx + kx)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ky)} ${f(cx + rx)} ${f(cy)}`,
    `C ${f(cx + rx)} ${f(cy + ky)} ${f(cx + kx)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)}`,
    `C ${f(cx - kx)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ky)} ${f(cx - rx)} ${f(cy)}`,
    `C ${f(cx - rx)} ${f(cy - ky)} ${f(cx - kx)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)}`,
    'Z',
  ].join(' ');
}

/**
 * Exact circle as two semicircular SVG arcs (works seamlessly with fill-rule="evenodd").
 */
export function circlePath(cx: number, cy: number, r: number, ccw = false): string {
  const sweep = ccw ? 0 : 1;
  return `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 ${sweep} ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 ${sweep} ${f(cx - r)} ${f(cy)} Z`;
}

/**
 * Exact annular sector (ring slice / orbital arc) between rInner and rOuter from startDeg to endDeg.
 */
export function annularSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
  roundCaps = false
): string {
  const a0 = (startDeg * Math.PI) / 180;
  const a1 = (endDeg * Math.PI) / 180;
  const delta = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = delta > 180 ? 1 : 0;

  const ox0 = cx + Math.cos(a0) * rOuter;
  const oy0 = cy + Math.sin(a0) * rOuter;
  const ox1 = cx + Math.cos(a1) * rOuter;
  const oy1 = cy + Math.sin(a1) * rOuter;

  const ix1 = cx + Math.cos(a1) * rInner;
  const iy1 = cy + Math.sin(a1) * rInner;
  const ix0 = cx + Math.cos(a0) * rInner;
  const iy0 = cy + Math.sin(a0) * rInner;

  if (roundCaps) {
    const capR = (rOuter - rInner) / 2;
    return [
      `M ${f(ox0)} ${f(oy0)}`,
      `A ${f(rOuter)} ${f(rOuter)} 0 ${largeArc} 1 ${f(ox1)} ${f(oy1)}`,
      `A ${f(capR)} ${f(capR)} 0 0 1 ${f(ix1)} ${f(iy1)}`,
      `A ${f(rInner)} ${f(rInner)} 0 ${largeArc} 0 ${f(ix0)} ${f(iy0)}`,
      `A ${f(capR)} ${f(capR)} 0 0 1 ${f(ox0)} ${f(oy0)}`,
      'Z',
    ].join(' ');
  }

  return [
    `M ${f(ox0)} ${f(oy0)}`,
    `A ${f(rOuter)} ${f(rOuter)} 0 ${largeArc} 1 ${f(ox1)} ${f(oy1)}`,
    `L ${f(ix1)} ${f(iy1)}`,
    `A ${f(rInner)} ${f(rInner)} 0 ${largeArc} 0 ${f(ix0)} ${f(iy0)}`,
    'Z',
  ].join(' ');
}

/**
 * Regular polygon vertices centered at (cx, cy).
 */
export function regularPolygonPoints(
  cx: number,
  cy: number,
  r: number,
  sides: number,
  startDeg = -90
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const a = ((startDeg + (i * 360) / sides) * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

/**
 * Chamfered octagon / monolith rectangle (Porsche Design / Swiss industrial style).
 */
export function chamferedRectPath(x: number, y: number, w: number, h: number, chamfer: number): string {
  const c = clamp(chamfer, 0, Math.min(w, h) * 0.42);
  const pts: Pt[] = [
    { x: x + c, y },
    { x: x + w - c, y },
    { x: x + w, y: y + c },
    { x: x + w, y: y + h - c },
    { x: x + w - c, y: y + h },
    { x: x + c, y: y + h },
    { x, y: y + h - c },
    { x, y: y + c },
  ];
  return roundedPolygonPath(pts, 0);
}

/**
 * Rotate a point around (cx, cy) by deg degrees.
 */
export function rotatePt(p: Pt, cx: number, cy: number, deg: number): Pt {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = p.x - cx;
  const dy = p.y - cy;
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos,
  };
}

/**
 * Build a rotated capsule / architectural bar path centered at (cx, cy).
 */
export function rotatedBarPath(
  cx: number,
  cy: number,
  length: number,
  thickness: number,
  angleDeg: number,
  cornerRadius = 0
): string {
  const hw = length / 2;
  const hh = thickness / 2;
  const raw: Pt[] = [
    { x: cx - hw, y: cy - hh },
    { x: cx + hw, y: cy - hh },
    { x: cx + hw, y: cy + hh },
    { x: cx - hw, y: cy + hh },
  ];
  const pts = raw.map((p) => rotatePt(p, cx, cy, angleDeg));
  return roundedPolygonPath(pts, Math.min(cornerRadius, hh));
}

/**
 * Count geometric command nodes in an SVG path string (for Vector Economy scoring).
 */
export function countPathNodes(d: string): number {
  const matches = d.match(/[MLHVCSQTAZ]/gi);
  return matches ? matches.length : 0;
}

/**
 * Four-point optical star / spark (astroid-like concave cubic Bézier curves).
 */
export function opticalStarPath(
  cx: number,
  cy: number,
  outerR: number,
  innerPull = 0.24,
  points = 4,
  rotationDeg = 0
): string {
  const segs: string[] = [];
  const step = (Math.PI * 2) / points;
  const rot = (rotationDeg * Math.PI) / 180;

  for (let i = 0; i < points; i++) {
    const a0 = rot + i * step - Math.PI / 2;
    const a1 = rot + (i + 1) * step - Math.PI / 2;
    const aMid = (a0 + a1) / 2;

    const p0x = cx + Math.cos(a0) * outerR;
    const p0y = cy + Math.sin(a0) * outerR;
    const p1x = cx + Math.cos(a1) * outerR;
    const p1y = cy + Math.sin(a1) * outerR;

    const ctrlR = outerR * clamp(innerPull, 0.08, 0.72);
    const cpx = cx + Math.cos(aMid) * ctrlR;
    const cpy = cy + Math.sin(aMid) * ctrlR;

    if (i === 0) segs.push(`M ${f(p0x)} ${f(p0y)}`);
    segs.push(`Q ${f(cpx)} ${f(cpy)} ${f(p1x)} ${f(p1y)}`);
  }
  segs.push('Z');
  return segs.join(' ');
}
