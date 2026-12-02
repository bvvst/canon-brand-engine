import type { BrandDNA, MotionSystem } from '../types';
import { clamp, norm01, round } from '../prng';

/**
 * Compile a Procedural Motion Identity directly from Brand DNA.
 * Easing physics, reveal cadence, stagger timing, and runnable CSS keyframes all derive
 * from tension, mass, sharpness, and era.
 */
export function compileMotionSystem(dna: BrandDNA): MotionSystem {
  const { axes } = dna;
  const mass01 = norm01(axes.mass);
  const tension01 = norm01(axes.tension);
  const sharp01 = norm01(axes.sharpness);

  let archetype: MotionSystem['archetype'] = 'snappy-precision';
  let easingName = 'Swiss Precision Snap';
  let cubicBezier: [number, number, number, number] = [0.19, 1, 0.22, 1];
  let rationale = 'Zero overshoot, instant acceleration, razor-sharp settling.';

  if (axes.tension > 0.45 && axes.sharpness < 0.35) {
    archetype = 'kinetic-spring';
    easingName = 'Kinetic Overshoot Spring';
    cubicBezier = [0.22, 1.24, 0.36, 1];
    rationale = 'Expressive forward impulse with subtle tactile spring settle.';
  } else if (axes.mass > 0.45 && axes.tension < 0.2) {
    archetype = 'monolithic-weight';
    easingName = 'Architectural Mass';
    cubicBezier = [0.25, 0.9, 0.25, 1];
    rationale = 'Deliberate, grounded inertia reflecting monolithic weight.';
  } else if (axes.era < -0.35 || axes.tension < -0.4) {
    archetype = 'calm-editorial';
    easingName = 'Quiet Editorial Glide';
    cubicBezier = [0.33, 0.0, 0.2, 1];
    rationale = 'Unrushed deceleration with dignified editorial poise.';
  } else if (axes.warmth > 0.4) {
    archetype = 'tactile-glide';
    easingName = 'Humanist Tactile Curve';
    cubicBezier = [0.22, 1, 0.36, 1];
    rationale = 'Smooth organic easing tuned for warm physical tactility.';
  }

  const durationMs = Math.round(clamp(540 + mass01 * 280 - tension01 * 180 - sharp01 * 80, 340, 920));
  const staggerMs = Math.round(clamp(65 + (1 - tension01) * 55, 45, 140));
  const pulseDurationMs = Math.round(clamp(2200 + mass01 * 900 - tension01 * 600, 1500, 3200));

  const cubicBezierCss = `cubic-bezier(${cubicBezier.map((n) => round(n, 2)).join(', ')})`;

  const cssKeyframes = `@keyframes canon-mark-assemble {
  0% { opacity: 0; transform: translateY(${Math.round(5 + tension01 * 5)}px) scale(${round(0.92 - mass01 * 0.04, 2)}); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes canon-mark-pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(${round(0.95 + (1 - tension01) * 0.02, 3)}); opacity: 0.78; }
}
.canon-mark-animated [data-mg] {
  transform-box: fill-box;
  transform-origin: center;
  animation: canon-mark-assemble ${durationMs}ms ${cubicBezierCss} both;
}
.canon-mark-animated [data-mg="1"] { animation-delay: ${staggerMs}ms; }
.canon-mark-animated [data-mg="2"] { animation-delay: ${staggerMs * 2}ms; }
.canon-mark-animated [data-mg="3"] { animation-delay: ${staggerMs * 3}ms; }
.canon-mark-pulse {
  animation: canon-mark-pulse ${pulseDurationMs}ms ${cubicBezierCss} infinite;
}`;

  return {
    archetype,
    easingName,
    cubicBezier,
    cubicBezierCss,
    durationMs,
    staggerMs,
    pulseDurationMs,
    rationale,
    cssKeyframes,
  };
}
