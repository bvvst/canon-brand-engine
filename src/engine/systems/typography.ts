import type { BrandDNA, FontSpec, TypeScaleStep, TypographySystem } from '../types';
import { BUNDLED_FONTS, computeWordmarkTracking, getFontSpecById, selectBestDisplayFontId } from '../geometry/fontEngine';
import { round } from '../prng';

/**
 * Compile a complete DNA-matched Typography Pairing, Modular Type Scale,
 * and Bespoke Wordmark Echo specification using real bundled fonts.
 */
export function compileTypographySystem(dna: BrandDNA): TypographySystem {
  const { axes } = dna;

  const displayId = selectBestDisplayFontId(axes, 0);
  const display = getFontSpecById(displayId);

  // Pair an optically complementary body font (never heavy display for body copy!)
  let body: FontSpec;
  if (display.classification === 'editorial-serif') {
    body = getFontSpecById(axes.warmth > 0.25 ? 'plus-jakarta-regular' : 'inter-regular');
  } else if (display.classification === 'expressive-display') {
    body = getFontSpecById(axes.warmth > 0.2 ? 'outfit-regular' : 'inter-regular');
  } else if (display.family === 'Space Grotesk') {
    body = getFontSpecById('inter-regular');
  } else if (display.family === 'Outfit') {
    body = getFontSpecById('outfit-regular');
  } else if (display.family === 'Plus Jakarta Sans') {
    body = getFontSpecById('plus-jakarta-regular');
  } else {
    body = getFontSpecById('inter-regular');
  }

  const mono = BUNDLED_FONTS.find((f) => f.id === 'jetbrains-mono') ?? BUNDLED_FONTS[0];

  // Modular scale ratio driven by Era & Tension
  let scaleRatio = 1.25;
  let scaleName = 'Major Third (1.250)';
  if (axes.era < -0.35 || axes.chroma > 0.55) {
    scaleRatio = 1.333;
    scaleName = 'Perfect Fourth (1.333)';
  } else if (axes.geometry > 0.7 && axes.era > 0.55) {
    scaleRatio = 1.2;
    scaleName = 'Minor Third (1.200)';
  }

  const basePx = 16;
  const r = scaleRatio;
  const displayTracking = round(display.trackingBase - (axes.mass > 0.4 ? 0.01 : 0), 3);

  const steps: TypeScaleStep[] = [
    {
      token: 'type.display',
      role: 'Display Hero',
      sizePx: Math.round(basePx * r ** 4),
      sizeRem: `${round(r ** 4, 2)}rem`,
      lineHeight: 1.02,
      trackingEm: round(displayTracking - 0.01, 3),
      weight: display.weight,
      familyRole: 'display',
    },
    {
      token: 'type.h1',
      role: 'Heading 1',
      sizePx: Math.round(basePx * r ** 3),
      sizeRem: `${round(r ** 3, 2)}rem`,
      lineHeight: 1.08,
      trackingEm: displayTracking,
      weight: display.weight,
      familyRole: 'display',
    },
    {
      token: 'type.h2',
      role: 'Heading 2',
      sizePx: Math.round(basePx * r ** 2),
      sizeRem: `${round(r ** 2, 2)}rem`,
      lineHeight: 1.16,
      trackingEm: round(displayTracking * 0.7, 3),
      weight: display.weight,
      familyRole: 'display',
    },
    {
      token: 'type.h3',
      role: 'Heading 3',
      sizePx: Math.round(basePx * r),
      sizeRem: `${round(r, 2)}rem`,
      lineHeight: 1.25,
      trackingEm: -0.015,
      weight: Math.min(700, display.weight),
      familyRole: 'display',
    },
    {
      token: 'type.body',
      role: 'Body Copy',
      sizePx: basePx,
      sizeRem: '1rem',
      lineHeight: axes.era < -0.2 ? 1.65 : 1.55,
      trackingEm: 0,
      weight: 400,
      familyRole: 'body',
    },
    {
      token: 'type.caption',
      role: 'UI Label / Caption',
      sizePx: 12,
      sizeRem: '0.75rem',
      lineHeight: 1.4,
      trackingEm: 0.04,
      weight: 500,
      familyRole: 'body',
    },
    {
      token: 'type.mono',
      role: 'Spec / Technical Mono',
      sizePx: 12,
      sizeRem: '0.75rem',
      lineHeight: 1.45,
      trackingEm: 0.02,
      weight: 500,
      familyRole: 'mono',
    },
  ];

  const wordmarkCase: TypographySystem['wordmarkCase'] =
    axes.era > 0.5 && axes.sharpness > 0.45
      ? 'upper'
      : axes.warmth > 0.5 && axes.era > 0.1
        ? 'lower'
        : 'title';

  const wordmarkTrackingEm = round(
    computeWordmarkTracking(axes) + (wordmarkCase === 'upper' ? 0.08 : 0),
    3
  );

  const echoStyle: TypographySystem['echoStyle'] =
    axes.sharpness > 0.55
      ? 'angled-terminal'
      : axes.tension > 0.45
        ? 'stencil-notch'
        : axes.era < -0.35
          ? 'editorial-ligature'
          : axes.geometry > 0.55
            ? 'geometric-accent'
            : 'optical-tight';

  const pairingRationale = `${display.family} anchors display headlines with ${display.classification.replace('-', ' ')} clarity, paired with ${body.family} for high-legibility interfaces and ${mono.family} for technical specs on a ${scaleName} ratio.`;

  return {
    display,
    body,
    mono,
    scaleRatio,
    scaleName,
    wordmarkTrackingEm,
    wordmarkCase,
    echoStyle,
    steps,
    pairingRationale,
  };
}
