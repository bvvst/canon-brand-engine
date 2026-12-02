/**
 * Deterministic PRNG & hashing utilities (FNV-1a + Mulberry32).
 * Guarantees bit-identical brand compilation for the same seed and DNA.
 */

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export class PRNG {
  private state: number;

  constructor(seed: number | string) {
    this.state = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
    if (this.state === 0) this.state = 0x6d2b79f5;
  }

  /** Uniform float in [0, 1) */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Float in [min, max) */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Integer in [min, max] inclusive */
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /** Pick one item from an array */
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length) % items.length];
  }

  /** Weighted pick */
  weightedPick<T>(items: readonly { item: T; weight: number }[]): T {
    const total = items.reduce((s, x) => s + Math.max(0, x.weight), 0);
    if (total <= 0) return items[0].item;
    let r = this.next() * total;
    for (const entry of items) {
      r -= Math.max(0, entry.weight);
      if (r <= 0) return entry.item;
    }
    return items[items.length - 1].item;
  }

  /** Boolean with probability p */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** Fork a child PRNG deterministically */
  fork(salt: string | number): PRNG {
    const s = typeof salt === 'string' ? hashString(salt) : salt >>> 0;
    return new PRNG((this.state ^ Math.imul(s, 0x9e3779b1)) >>> 0);
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function norm01(axisVal: number): number {
  return clamp((axisVal + 1) * 0.5, 0, 1);
}

export function round(v: number, decimals = 3): number {
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}
