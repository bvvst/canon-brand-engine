import type { BrandDNAAxes } from '../types';
import { clamp } from '../prng';
import { srgbToOklch } from '../systems/color';

export interface MoodboardExtraction {
  dominantHex: string;
  paletteHex: string[];
  primaryHue: number;
  axesPatch: Partial<BrandDNAAxes>;
  summary: string;
}

/**
 * Extracts perceptual OKLCH palette, warmth, chroma, contrast, and visual mass
 * directly from a user-uploaded moodboard or reference screenshot on an offscreen canvas.
 */
export async function extractDNAFromImageFile(file: File): Promise<MoodboardExtraction> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = url;
    });

    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    // Sample pixels -> OKLCH statistics + 12 hue buckets
    let sumL = 0;
    let sumL2 = 0;
    let sumC = 0;
    let warmScore = 0;
    let count = 0;
    let edgeEnergy = 0;

    const hueBins = Array.from({ length: 18 }, () => ({ weight: 0, l: 0, c: 0, sin: 0, cos: 0, r: 0, g: 0, b: 0 }));

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const a = data[i + 3];
        if (a < 128) continue;
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;
        const oklch = srgbToOklch(r, g, b);

        sumL += oklch.l;
        sumL2 += oklch.l * oklch.l;
        sumC += oklch.c;
        count++;

        // Warmth: red/orange/yellow hues (15..100 deg) are warm; cyan/blue/indigo (190..295 deg) are cool
        const hRad = ((oklch.h - 55) * Math.PI) / 180;
        warmScore += Math.cos(hRad) * (0.3 + oklch.c * 4.5);

        // Edge/complexity proxy via neighbor luminance gradient
        if (x > 0 && y > 0) {
          const left = data[i - 4] * 0.299 + data[i - 3] * 0.587 + data[i - 2] * 0.114;
          const up = data[i - size * 4] * 0.299 + data[i - size * 4 + 1] * 0.587 + data[i - size * 4 + 2] * 0.114;
          const cur = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          edgeEnergy += Math.abs(cur - left) + Math.abs(cur - up);
        }

        // Accumulate chromatic bins for dominant accent hue
        const binIdx = Math.floor(((oklch.h % 360) + 360) % 360 / 20) % 18;
        const w = 0.05 + oklch.c * oklch.c * 25;
        const bin = hueBins[binIdx];
        bin.weight += w;
        bin.l += oklch.l * w;
        bin.c += oklch.c * w;
        bin.sin += Math.sin((oklch.h * Math.PI) / 180) * w;
        bin.cos += Math.cos((oklch.h * Math.PI) / 180) * w;
        bin.r += data[i] * w;
        bin.g += data[i + 1] * w;
        bin.b += data[i + 2] * w;
      }
    }

    if (count === 0) throw new Error('Image contains no opaque pixels');

    const avgL = sumL / count;
    const stdL = Math.sqrt(Math.max(0, sumL2 / count - avgL * avgL));
    const avgC = sumC / count;
    const avgWarm = warmScore / count;
    const avgEdge = edgeEnergy / (count * 255);

    const sortedBins = hueBins
      .filter((b) => b.weight > 0)
      .sort((a, b) => b.weight - a.weight);

    const topBin = sortedBins[0];
    const primaryHue = topBin
      ? Math.round(((Math.atan2(topBin.sin, topBin.cos) * 180) / Math.PI + 360) % 360)
      : 240;

    const toHex = (bin: typeof hueBins[0]) => {
      const r = Math.round(bin.r / bin.weight);
      const g = Math.round(bin.g / bin.weight);
      const b = Math.round(bin.b / bin.weight);
      return `#${[r, g, b].map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('')}`;
    };

    const paletteHex = sortedBins.slice(0, 5).map(toHex);
    const dominantHex = paletteHex[0] ?? '#6366f1';

    // Map perceptual image statistics onto our 8 Brand DNA axes
    const axesPatch: Partial<BrandDNAAxes> = {
      chroma: clamp((avgC - 0.065) * 14, -0.9, 0.95),
      warmth: clamp(avgWarm * 1.4, -0.9, 0.9),
      mass: clamp((0.55 - avgL) * 1.6 + (stdL - 0.2) * 1.2, -0.7, 0.85),
      complexity: clamp((avgEdge - 0.14) * 4.5, -0.8, 0.8),
      sharpness: clamp((stdL - 0.22) * 2.8, -0.6, 0.85),
      era: clamp((0.5 - avgL) * 0.9 + (avgC > 0.1 ? 0.35 : -0.1), -0.7, 0.85),
    };

    return {
      dominantHex,
      paletteHex,
      primaryHue,
      axesPatch,
      summary: `Extracted OKLCH hue ${primaryHue}° · avg chroma ${(avgC * 100).toFixed(1)}% · contrast σ=${stdL.toFixed(2)}`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
