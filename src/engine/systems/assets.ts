import type { BrandAssets, BrandDNA, ColorSystem, CompiledMark, TypographySystem } from '../types';
import { norm01, round } from '../prng';

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripOuterSvg(svg: string): string {
  return svg
    .replace(/^<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');
}

/**
 * Compile Generative Brand Assets directly from the chosen mark genome,
 * Brand DNA, Color System, and Typography System:
 *  - Seamless background tile pattern
 *  - Monumental supergraphic crop
 *  - Production 1200x630 OG social card
 *  - Squircle iOS/macOS App Icon
 *  - 16x16 Micro Favicon SVG
 */
export function compileBrandAssets(
  dna: BrandDNA,
  mark: CompiledMark,
  color: ColorSystem,
  typography: TypographySystem
): BrandAssets {
  const std = mark.variants.standard;
  const micro = mark.variants.micro;
  const innerStd = stripOuterSvg(std.svg);
  const innerMicro = stripOuterSvg(micro.svg);
  const sharp01 = norm01(dna.axes.sharpness);
  const tension01 = norm01(dna.axes.tension);

  // 1. Seamless geometric brand pattern derived from the mark's geometry
  const tileRot = tension01 > 0.5 ? 15 : 0;
  const seamlessPatternSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <rect width="160" height="160" fill="${color.dark.bg.hex}"/>
  <g stroke="${color.dark.border.hex}" stroke-width="0.6" opacity="0.55">
    <line x1="0" y1="80" x2="160" y2="80"/>
    <line x1="80" y1="0" x2="80" y2="160"/>
  </g>
  <g color="${color.dark.accent.hex}" opacity="0.22" transform="translate(20 20) scale(0.4) rotate(${tileRot} 50 50)">
    <svg viewBox="${std.viewBox}" width="100" height="100">${innerStd}</svg>
  </g>
  <g color="${color.dark.ink.hex}" opacity="0.14" transform="translate(100 100) scale(0.4) rotate(${tileRot} 50 50)">
    <svg viewBox="${std.viewBox}" width="100" height="100">${innerStd}</svg>
  </g>
  <circle cx="80" cy="80" r="1.8" fill="${color.dark.accent.hex}" opacity="0.55"/>
</svg>`;

  // 2. Supergraphic architectural hero composition
  const supergraphicSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">
  <defs>
    <radialGradient id="sg-glow" cx="76%" cy="35%" r="65%">
      <stop offset="0%" stop-color="${color.dark.accent.hex}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${color.dark.bg.hex}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="400" fill="${color.dark.bg.hex}"/>
  <rect width="800" height="400" fill="url(#sg-glow)"/>
  <g stroke="${color.dark.border.hex}" stroke-width="1" opacity="0.4">
    <line x1="0" y1="100" x2="800" y2="100"/>
    <line x1="0" y1="200" x2="800" y2="200"/>
    <line x1="0" y1="300" x2="800" y2="300"/>
    <line x1="200" y1="0" x2="200" y2="400"/>
    <line x1="400" y1="0" x2="400" y2="400"/>
    <line x1="600" y1="0" x2="600" y2="400"/>
  </g>
  <g color="${color.dark.accent.hex}" opacity="0.16" transform="translate(390 -90) scale(5.4) rotate(${round(tension01 * 14 - 7, 1)} 50 50)">
    <svg viewBox="${std.viewBox}" width="100" height="100">${innerStd}</svg>
  </g>
  <g color="${color.dark.ink.hex}" opacity="0.95" transform="translate(56 268) scale(0.76)">
    <svg viewBox="${std.viewBox}" width="100" height="100">${innerStd}</svg>
  </g>
  <text x="56" y="72" fill="${color.dark.inkMuted.hex}" font-family="${escapeXml(typography.mono.family)}, monospace" font-size="13" letter-spacing="2">${escapeXml(dna.name.toUpperCase())} // IDENTITY SYSTEM</text>
</svg>`;

  // 3. Production 1200x630 Open Graph Social Card
  const displayName =
    typography.wordmarkCase === 'upper'
      ? dna.name.toUpperCase()
      : typography.wordmarkCase === 'lower'
        ? dna.name.toLowerCase()
        : dna.name;

  const isWideMark = std.width > 120;
  const ogMarkW = isWideMark ? 180 : 88;

  const ogCardSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <radialGradient id="og-rad" cx="85%" cy="18%" r="72%">
      <stop offset="0%" stop-color="${color.dark.accent.hex}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${color.dark.bg.hex}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="${color.dark.bg.hex}"/>
  <rect width="1200" height="630" fill="url(#og-rad)"/>
  <rect x="44" y="44" width="1112" height="542" rx="${Math.round((1 - sharp01) * 24)}" fill="none" stroke="${color.dark.border.hex}" stroke-width="1.5"/>
  <g color="${color.dark.accent.hex}" opacity="0.1" transform="translate(720 40) scale(5.6)">
    <svg viewBox="${std.viewBox}" width="100" height="100">${innerStd}</svg>
  </g>
  <g color="${color.dark.ink.hex}" transform="translate(92 98)">
    <svg viewBox="${std.viewBox}" width="${ogMarkW}" height="88">${innerStd}</svg>
  </g>
  <text x="92" y="346" fill="${color.dark.ink.hex}" font-family="${escapeXml(typography.display.family)}, sans-serif" font-weight="${typography.display.weight}" font-size="84" letter-spacing="${round(typography.wordmarkTrackingEm * 84, 1)}">${escapeXml(displayName)}</text>
  <text x="92" y="416" fill="${color.dark.inkMuted.hex}" font-family="${escapeXml(typography.body.family)}, sans-serif" font-size="28">${escapeXml(dna.tagline.slice(0, 64))}</text>
  <rect x="92" y="492" width="160" height="4" rx="2" fill="${color.dark.accent.hex}"/>
  <text x="92" y="534" fill="${color.dark.inkMuted.hex}" font-family="${escapeXml(typography.mono.family)}, monospace" font-size="16" letter-spacing="1.5">BRAND SYSTEM · ${escapeXml(mark.genome.territoryLabel.toUpperCase())} · OKLCH ${color.seedHue}°</text>
</svg>`;

  // 4. App Icon SVG (512x512 squircle badge using optically balanced micro/standard mark)
  const useAccentBg = dna.axes.chroma > -0.25;
  const iconBg = useAccentBg ? color.light.accent.hex : color.dark.bg.hex;
  const iconFg = useAccentBg ? color.light.accentInk.hex : color.dark.ink.hex;
  const iconInner = isWideMark ? innerMicro : innerStd;
  const iconVb = isWideMark ? micro.viewBox : std.viewBox;

  const appIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="114" fill="${iconBg}"/>
  <rect width="512" height="512" rx="114" fill="url(#icon-grad)"/>
  <g color="${iconFg}" transform="translate(106 106)">
    <svg viewBox="${iconVb}" width="300" height="300">${iconInner}</svg>
  </g>
</svg>`;

  // 5. Production Micro Favicon SVG (32x32 viewBox backed by 16px-tuned micro variant)
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <rect width="32" height="32" rx="7" fill="${iconBg}"/>
  <g color="${iconFg}" transform="translate(5 5)">
    <svg viewBox="${micro.viewBox}" width="22" height="22">${innerMicro}</svg>
  </g>
</svg>`;

  return {
    seamlessPatternSvg,
    supergraphicSvg,
    ogCardSvg,
    appIconSvg,
    faviconSvg,
  };
}
