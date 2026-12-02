import type {
  BrandDNAAxes,
  CompiledMarkVariant,
  ConstructionGuide,
  MarkGenome,
  OpticalSize,
  SVGElementSpec,
} from '../../types';
import { clamp, norm01, round } from '../../prng';
import { countPathNodes } from '../bezier';

export interface OpticalParams {
  size: OpticalSize;
  /** Extra stroke width added for micro legibility */
  strokeBoost: number;
  /** Extra void/gap width added so channels stay open at 16px */
  gapBoost: number;
  /** True when compiling 16x16 micro favicon variant */
  isMicro: boolean;
  /** True when compiling monochrome stencil/stamp variant */
  isMono: boolean;
  /** Corner softness multiplier */
  cornerMul: number;
}

export function getOpticalParams(size: OpticalSize, axes: BrandDNAAxes): OpticalParams {
  switch (size) {
    case 'display':
      return {
        size,
        strokeBoost: 0,
        gapBoost: 0,
        isMicro: false,
        isMono: false,
        cornerMul: 1,
      };
    case 'standard':
      return {
        size,
        strokeBoost: 0.7,
        gapBoost: 0.7,
        isMicro: false,
        isMono: false,
        cornerMul: 1,
      };
    case 'micro':
      return {
        size,
        strokeBoost: 2.6 + (1 - norm01(axes.mass)) * 1.4,
        gapBoost: 2.8,
        isMicro: true,
        isMono: false,
        cornerMul: 0.85,
      };
    case 'mono':
      return {
        size,
        strokeBoost: 1.1,
        gapBoost: 1.2,
        isMicro: false,
        isMono: true,
        cornerMul: 0.95,
      };
  }
}

export interface TerritoryBuildResult {
  elements: SVGElementSpec[];
  cutouts?: SVGElementSpec[];
  guides: ConstructionGuide[];
  strokeUnit: number;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
}

function renderAttrs(attrs: Record<string, string | number>): string {
  return Object.entries(attrs)
    .map(([k, v]) => `${k}="${String(v)}"`)
    .join(' ');
}

function renderEl(el: SVGElementSpec, extraAttrs = ''): string {
  const base = renderAttrs(el.attrs);
  const groupAttr = el.motionGroup !== undefined ? ` data-mg="${el.motionGroup}"` : '';
  return `<${el.tag} ${base}${extraAttrs}${groupAttr}/>`;
}

/**
 * Assemble clean, standalone analytical SVG with guaranteed unique mask IDs
 * (when negative-space cutouts are present) and accurate vector node count.
 */
export function assembleMarkVariant(
  genome: MarkGenome,
  size: OpticalSize,
  result: TerritoryBuildResult
): CompiledMarkVariant {
  const vbW = result.viewBoxWidth ?? 100;
  const vbH = result.viewBoxHeight ?? 100;
  const viewBox = `0 0 ${vbW} ${vbH}`;
  const maskId = `cm-${genome.id.replace(/[^a-zA-Z0-9_-]/g, '')}-${size}`;

  const hasCutouts = Boolean(result.cutouts && result.cutouts.length > 0);
  const defs = hasCutouts
    ? `<defs><mask id="${maskId}"><rect x="0" y="0" width="${vbW}" height="${vbH}" fill="white"/>${result.cutouts!
        .map((c) => renderEl({ ...c, attrs: { ...c.attrs, fill: 'black' } }))
        .join('')}</mask></defs>`
    : '';

  const bodyElements = result.elements.map((el) => renderEl(el)).join('');
  const wrappedBody = hasCutouts ? `<g mask="url(#${maskId})">${bodyElements}</g>` : bodyElements;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">${defs}${wrappedBody}</svg>`;

  let nodeCount = 0;
  for (const el of [...result.elements, ...(result.cutouts ?? [])]) {
    if (el.tag === 'path' && typeof el.attrs.d === 'string') {
      nodeCount += countPathNodes(el.attrs.d);
    } else {
      nodeCount += 4;
    }
  }

  // Dark-mode optical bleed compensation: thicker marks radiate more on dark backgrounds
  const mass01 = norm01(genome.axes.mass);
  const darkBleedDelta = round(-(0.35 + mass01 * 0.65), 2);

  return {
    size,
    viewBox,
    width: vbW,
    height: vbH,
    svg,
    elements: [
      ...result.elements,
      ...(result.cutouts ?? []).map((c) => ({ ...c, isCutout: true })),
    ],
    nodeCount,
    strokeUnit: round(clamp(result.strokeUnit, 3, 18), 2),
    opticalOffset: { x: 0, y: 0 },
    darkBleedDelta,
  };
}
