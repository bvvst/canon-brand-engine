import type { BrandDNA, ColorSwatch, ColorSystem, ContrastPair, OklchColor } from '../types';
import { clamp, norm01, round } from '../prng';

/* ============================================================================
 * Exact Björn Ottosson OKLab / OKLCH <-> sRGB Conversion (with chroma gamut map)
 * ============================================================================ */

function srgbChannelToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgbChannel(c: number): number {
  const v = clamp(c, 0, 1);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

export function srgbToOklch(r: number, g: number, b: number): OklchColor {
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);

  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.hypot(a, bk);
  let H = (Math.atan2(bk, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return { l: clamp(L, 0, 1), c: Math.max(0, C), h: H };
}

function oklchToLinearRgbRaw(l: number, c: number, hDeg: number): [number, number, number] {
  const hRad = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
  return [r, g, bl];
}

function inGamut(rgb: [number, number, number]): boolean {
  return rgb[0] >= -0.0005 && rgb[0] <= 1.0005 && rgb[1] >= -0.0005 && rgb[1] <= 1.0005 && rgb[2] >= -0.0005 && rgb[2] <= 1.0005;
}

/**
 * Convert OKLCH to gamut-mapped sRGB hex by preserving L and H while binary-searching C into sRGB gamut.
 */
export function oklchToHex(l: number, c: number, h: number): { hex: string; clipped: OklchColor } {
  const L = clamp(l, 0, 1);
  const H = ((h % 360) + 360) % 360;
  let C = Math.max(0, c);

  let raw = oklchToLinearRgbRaw(L, C, H);
  if (!inGamut(raw)) {
    let lo = 0;
    let hi = C;
    for (let iter = 0; iter < 14; iter++) {
      const mid = (lo + hi) * 0.5;
      if (inGamut(oklchToLinearRgbRaw(L, mid, H))) lo = mid;
      else hi = mid;
    }
    C = lo;
    raw = oklchToLinearRgbRaw(L, C, H);
  }

  const r = Math.round(linearToSrgbChannel(raw[0]) * 255);
  const g = Math.round(linearToSrgbChannel(raw[1]) * 255);
  const b = Math.round(linearToSrgbChannel(raw[2]) * 255);
  const hex = `#${[r, g, b].map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('')}`;

  return {
    hex,
    clipped: { l: round(L, 3), c: round(C, 3), h: round(H, 1) },
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* ============================================================================
 * Exact APCA-W3 (0.0.98G-4g) Perceptual Contrast & WCAG 2.1 Contrast Ratio
 * ============================================================================ */

function apcaLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  const y =
    0.2126729 * (r / 255) ** 2.4 +
    0.7151522 * (g / 255) ** 2.4 +
    0.072175 * (b / 255) ** 2.4;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
}

/**
 * Compute APCA Lc (Lightness Contrast, range roughly -108 to +106).
 * Positive = dark text on light bg; Negative = light text on dark bg.
 * Target: |Lc| >= 75 for body text, >= 60 for UI/headings, >= 45 for large display.
 */
export function computeApcaLc(textHex: string, bgHex: string): number {
  const txtY = apcaLuminance(textHex);
  const bgY = apcaLuminance(bgHex);
  if (Math.abs(bgY - txtY) < 0.0005) return 0;

  let sapc = 0;
  let output = 0;
  if (bgY > txtY) {
    // Dark text on light background (normal polarity)
    sapc = (bgY ** 0.56 - txtY ** 0.57) * 1.14;
    output = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    // Light text on dark background (reverse polarity)
    sapc = (bgY ** 0.65 - txtY ** 0.62) * 1.14;
    output = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return round(output * 100, 1);
}

function wcagLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => srgbChannelToLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeWcagContrast(fgHex: string, bgHex: string): number {
  const l1 = wcagLuminance(fgHex);
  const l2 = wcagLuminance(bgHex);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return round((bright + 0.05) / (dark + 0.05), 2);
}

function makeSwatch(token: string, label: string, l: number, c: number, h: number): ColorSwatch {
  const { hex, clipped } = oklchToHex(l, c, h);
  return {
    token,
    label,
    hex,
    oklch: clipped,
    oklchCss: `oklch(${(clipped.l * 100).toFixed(1)}% ${clipped.c.toFixed(3)} ${clipped.h.toFixed(1)})`,
    apcaOnLight: computeApcaLc(hex, '#fafafa'),
    apcaOnDark: computeApcaLc(hex, '#0b0b0e'),
    wcagOnLight: computeWcagContrast(hex, '#fafafa'),
    wcagOnDark: computeWcagContrast(hex, '#0b0b0e'),
  };
}

function buildContrastPair(label: string, fg: ColorSwatch, bg: ColorSwatch): ContrastPair {
  const apcaLc = computeApcaLc(fg.hex, bg.hex);
  const wcagRatio = computeWcagContrast(fg.hex, bg.hex);
  const absLc = Math.abs(apcaLc);
  const passLevel: ContrastPair['passLevel'] =
    wcagRatio >= 7 || absLc >= 75
      ? 'AAA'
      : wcagRatio >= 4.5 || absLc >= 60
        ? 'AA'
        : wcagRatio >= 3 || absLc >= 45
          ? 'Large'
          : 'Fail';
  return {
    label,
    fgToken: fg.token,
    bgToken: bg.token,
    fgHex: fg.hex,
    bgHex: bg.hex,
    apcaLc,
    wcagRatio,
    passLevel,
  };
}

/**
 * Compile a complete perceptual OKLCH + APCA-certified Color System bound directly to Brand DNA.
 */
export function compileColorSystem(dna: BrandDNA): ColorSystem {
  const { axes } = dna;
  const warm01 = norm01(axes.warmth);
  const chroma01 = norm01(axes.chroma);
  const mass01 = norm01(axes.mass);
  const era01 = norm01(axes.era);

  const seedHue = dna.hueOverride !== null ? ((dna.hueOverride % 360) + 360) % 360 : dna.derivedHue;
  // Harmonized secondary hue: split-analogous for calm/editorial, triad/complementary tension for kinetic/expressive
  const hueOffset = axes.tension > 0.35 ? 145 : axes.era < -0.25 ? 38 : 52;
  const secondaryHue = Math.round((seedHue + hueOffset) % 360);

  // Neutral surface tint hue: warm parchment/stone (75°) when warm, cool titanium/slate (255°) when clinical
  const neutralHue = warm01 > 0.5 ? 72 : 255;
  const neutralChroma = 0.004 + Math.abs(axes.warmth) * 0.011;

  // Accent chroma scales continuously with DNA chroma axis (-1 achromatic/muted -> +1 electric OKLCH)
  const isStarkMono = axes.chroma < -0.78;
  const accentC = isStarkMono ? 0.012 : clamp(0.055 + chroma01 * 0.185, 0.04, 0.24);
  const accentLightL = isStarkMono ? 0.22 : clamp(0.56 - mass01 * 0.08 + (seedHue > 65 && seedHue < 120 ? 0.08 : 0), 0.44, 0.68);
  const accentDarkL = isStarkMono ? 0.92 : clamp(0.68 + (1 - mass01) * 0.06, 0.62, 0.78);

  // Light Mode semantic tokens
  const lightBg = makeSwatch('surface.canvas', 'Canvas (Light)', warm01 > 0.55 ? 0.975 : 0.985, neutralChroma * 0.85, neutralHue);
  const lightSurface = makeSwatch('surface.card', 'Surface (Light)', warm01 > 0.55 ? 0.95 : 0.962, neutralChroma, neutralHue);
  const lightSurfaceElev = makeSwatch('surface.elevated', 'Elevated (Light)', 0.994, neutralChroma * 0.4, neutralHue);
  const lightBorder = makeSwatch('border.subtle', 'Border (Light)', 0.87, neutralChroma * 1.1, neutralHue);
  const lightInk = makeSwatch('ink.primary', 'Ink Primary (Light)', 0.165 + (1 - mass01) * 0.04, neutralChroma * 0.8, neutralHue);
  const lightInkMuted = makeSwatch('ink.muted', 'Ink Muted (Light)', 0.46, neutralChroma * 0.9, neutralHue);
  const lightAccent = makeSwatch('accent.primary', 'Brand Accent (Light)', accentLightL, accentC, seedHue);
  // Choose accentInk with maximum APCA Lc against lightAccent
  const lightOnAccentCandidate = makeSwatch('accent.ink', 'On Accent (Light)', 0.985, 0.004, neutralHue);
  const darkOnAccentCandidate = makeSwatch('accent.ink', 'On Accent (Light)', 0.15, 0.006, neutralHue);
  const lightAccentInk =
    Math.abs(computeApcaLc(lightOnAccentCandidate.hex, lightAccent.hex)) >=
    Math.abs(computeApcaLc(darkOnAccentCandidate.hex, lightAccent.hex))
      ? lightOnAccentCandidate
      : darkOnAccentCandidate;
  const lightSecondary = makeSwatch('accent.secondary', 'Secondary (Light)', clamp(accentLightL + 0.04, 0.48, 0.7), accentC * 0.78, secondaryHue);

  // Dark Mode semantic tokens
  const darkBaseL = era01 > 0.55 ? 0.125 : 0.145;
  const darkBg = makeSwatch('surface.canvas.dark', 'Canvas (Dark)', darkBaseL, neutralChroma * 1.1, neutralHue);
  const darkSurface = makeSwatch('surface.card.dark', 'Surface (Dark)', darkBaseL + 0.045, neutralChroma * 1.15, neutralHue);
  const darkSurfaceElev = makeSwatch('surface.elevated.dark', 'Elevated (Dark)', darkBaseL + 0.085, neutralChroma * 1.2, neutralHue);
  const darkBorder = makeSwatch('border.subtle.dark', 'Border (Dark)', 0.29, neutralChroma * 1.2, neutralHue);
  const darkInk = makeSwatch('ink.primary.dark', 'Ink Primary (Dark)', 0.955, neutralChroma * 0.5, neutralHue);
  const darkInkMuted = makeSwatch('ink.muted.dark', 'Ink Muted (Dark)', 0.69, neutralChroma * 0.85, neutralHue);
  const darkAccent = makeSwatch('accent.primary.dark', 'Brand Accent (Dark)', accentDarkL, accentC * 0.96, seedHue);
  const darkAccentLightTxt = makeSwatch('accent.ink.dark', 'On Accent (Dark)', 0.985, 0.004, neutralHue);
  const darkAccentDarkTxt = makeSwatch('accent.ink.dark', 'On Accent (Dark)', 0.14, 0.006, neutralHue);
  const darkAccentInk =
    Math.abs(computeApcaLc(darkAccentDarkTxt.hex, darkAccent.hex)) >=
    Math.abs(computeApcaLc(darkAccentLightTxt.hex, darkAccent.hex))
      ? darkAccentDarkTxt
      : darkAccentLightTxt;
  const darkSecondary = makeSwatch('accent.secondary.dark', 'Secondary (Dark)', clamp(accentDarkL - 0.03, 0.58, 0.78), accentC * 0.8, secondaryHue);

  // 10-step perceptual Neutral Ramp (50..950)
  const neutralSteps: [string, number][] = [
    ['50', 0.982],
    ['100', 0.948],
    ['200', 0.888],
    ['300', 0.805],
    ['400', 0.69],
    ['500', 0.56],
    ['600', 0.44],
    ['700', 0.34],
    ['800', 0.245],
    ['900', 0.175],
    ['950', 0.12],
  ];
  const neutralRamp = neutralSteps.map(([step, l]) =>
    makeSwatch(`neutral.${step}`, `Neutral ${step}`, l, neutralChroma * (l > 0.85 || l < 0.2 ? 0.75 : 1.15), neutralHue)
  );

  // 7-step Accent Ramp (100..700)
  const accentSteps: [string, number, number][] = [
    ['100', 0.93, 0.28],
    ['200', 0.84, 0.55],
    ['300', 0.74, 0.82],
    ['400', 0.65, 0.96],
    ['500', accentLightL, 1.0],
    ['600', 0.46, 0.92],
    ['700', 0.34, 0.72],
  ];
  const accentRamp = accentSteps.map(([step, l, cMul]) =>
    makeSwatch(`accent.${step}`, `Accent ${step}`, l, accentC * cMul, seedHue)
  );

  // Harmonized semantic status colors matching brand chroma discipline
  const statusC = clamp(0.11 + chroma01 * 0.06, 0.1, 0.17);
  const semantic = {
    success: makeSwatch('status.success', 'Success', 0.66, statusC, 152),
    warning: makeSwatch('status.warning', 'Warning', 0.75, statusC, 78),
    danger: makeSwatch('status.danger', 'Danger', 0.61, statusC * 1.1, 25),
    info: makeSwatch('status.info', 'Info', 0.66, statusC, 248),
  };

  // Certified APCA + WCAG contrast pairs
  const contrastMatrix: ContrastPair[] = [
    buildContrastPair('Light Body Copy', lightInk, lightBg),
    buildContrastPair('Light Muted UI', lightInkMuted, lightSurface),
    buildContrastPair('Light Brand CTA', lightAccentInk, lightAccent),
    buildContrastPair('Dark Body Copy', darkInk, darkBg),
    buildContrastPair('Dark Muted UI', darkInkMuted, darkSurface),
    buildContrastPair('Dark Brand CTA', darkAccentInk, darkAccent),
  ];

  const temperatureLabel =
    axes.warmth > 0.3 ? 'Warm Tactile' : axes.warmth < -0.3 ? 'Cool Architectural' : 'Neutral Balanced';
  const chromaLabel =
    isStarkMono ? 'Achromatic Swiss' : axes.chroma > 0.35 ? 'High-Chroma OKLCH' : axes.chroma < -0.25 ? 'Restrained Pigment' : 'Balanced Chroma';

  return {
    seedHue,
    secondaryHue,
    temperatureLabel,
    chromaLabel,
    light: {
      bg: lightBg,
      surface: lightSurface,
      surfaceElevated: lightSurfaceElev,
      border: lightBorder,
      ink: lightInk,
      inkMuted: lightInkMuted,
      accent: lightAccent,
      accentInk: lightAccentInk,
      secondary: lightSecondary,
    },
    dark: {
      bg: darkBg,
      surface: darkSurface,
      surfaceElevated: darkSurfaceElev,
      border: darkBorder,
      ink: darkInk,
      inkMuted: darkInkMuted,
      accent: darkAccent,
      accentInk: darkAccentInk,
      secondary: darkSecondary,
    },
    neutralRamp,
    accentRamp,
    semantic,
    contrastMatrix,
  };
}
