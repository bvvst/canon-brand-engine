import type { CompiledBrandPackage } from '../types';
import { DNA_AXES_META } from '../dna/axes';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates a gorgeous, standalone, self-contained HTML Living Brand Guidelines document
 * that works 100% offline with interactive light/dark theme toggle, one-click token copy,
 * construction specs, optical sizes, color/APCA matrix, type specimen, and Do/Don't misuse cards.
 */
export function generateStandaloneGuidelinesHtml(pkg: CompiledBrandPackage): string {
  const { dna, mark, color, typography, motion } = pkg;
  const displayName =
    typography.wordmarkCase === 'upper'
      ? dna.name.toUpperCase()
      : typography.wordmarkCase === 'lower'
        ? dna.name.toLowerCase()
        : dna.name;

  const axisRows = DNA_AXES_META.map((a) => {
    const val = dna.axes[a.key];
    const pct = Math.round(((val + 1) / 2) * 100);
    return `<div class="axis-row">
      <div class="axis-meta"><span>${esc(a.lowLabel)}</span><strong>${esc(a.label)} (${val >= 0 ? '+' : ''}${val.toFixed(2)})</strong><span>${esc(a.highLabel)}</span></div>
      <div class="axis-track"><div class="axis-dot" style="left:${pct}%"></div></div>
    </div>`;
  }).join('');

  const swatchesHtml = [
    ...color.neutralRamp.slice(0, 6),
    color.light.accent,
    color.dark.accent,
    color.light.secondary,
    color.semantic.success,
    color.semantic.warning,
    color.semantic.danger,
  ]
    .map(
      (s) => `<button class="swatch" onclick="copyText('${esc(s.hex)}', this)">
        <div class="swatch-chip" style="background:${esc(s.hex)}"></div>
        <div class="swatch-info">
          <div class="swatch-name">${esc(s.label)}</div>
          <code>${esc(s.hex)}</code>
          <span class="muted">${esc(s.oklchCss)}</span>
        </div>
      </button>`
    )
    .join('');

  const contrastRows = color.contrastMatrix
    .map(
      (p) => `<tr>
        <td>${esc(p.label)}</td>
        <td><span class="dot" style="background:${esc(p.fgHex)}"></span><code>${esc(p.fgHex)}</code> on <span class="dot" style="background:${esc(p.bgHex)}"></span><code>${esc(p.bgHex)}</code></td>
        <td><strong>Lc ${Math.abs(p.apcaLc).toFixed(1)}</strong></td>
        <td>${p.wcagRatio.toFixed(2)}:1</td>
        <td><span class="badge">${esc(p.passLevel)}</span></td>
      </tr>`
    )
    .join('');

  const typeRows = typography.steps
    .map((step) => {
      const fam =
        step.familyRole === 'display'
          ? typography.display.family
          : step.familyRole === 'mono'
            ? typography.mono.family
            : typography.body.family;
      return `<div class="type-row">
        <div class="type-meta"><span>${esc(step.role)}</span><code>${step.sizePx}px / ${step.lineHeight} / ${step.trackingEm}em</code></div>
        <div style="font-family:'${esc(fam)}',sans-serif;font-size:${Math.min(step.sizePx, 48)}px;font-weight:${step.weight};line-height:${step.lineHeight};letter-spacing:${step.trackingEm}em;">${esc(displayName)} — ${esc(dna.tagline)}</div>
      </div>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(dna.name)} — Brand Guidelines</title>
<style>
  :root {
    --bg: ${color.dark.bg.hex};
    --surface: ${color.dark.surface.hex};
    --border: ${color.dark.border.hex};
    --ink: ${color.dark.ink.hex};
    --muted: ${color.dark.inkMuted.hex};
    --accent: ${color.dark.accent.hex};
    --accent-ink: ${color.dark.accentInk.hex};
  }
  body.light {
    --bg: ${color.light.bg.hex};
    --surface: ${color.light.surface.hex};
    --border: ${color.light.border.hex};
    --ink: ${color.light.ink.hex};
    --muted: ${color.light.inkMuted.hex};
    --accent: ${color.light.accent.hex};
    --accent-ink: ${color.light.accentInk.hex};
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--bg); color: var(--ink);
    font-family: '${esc(typography.body.family)}', -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.55; transition: background 0.25s, color 0.25s;
  }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 48px 24px 96px; }
  header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 32px; border-bottom: 1px solid var(--border); gap: 16px; }
  .brand-lockup { display: flex; align-items: center; gap: 16px; }
  .mark-box { width: 52px; height: 52px; color: var(--ink); }
  .mark-box svg { width: 100%; height: 100%; display: block; }
  h1 { font-family: '${esc(typography.display.family)}', sans-serif; font-size: 40px; margin: 0; letter-spacing: ${typography.wordmarkTrackingEm}em; }
  h2 { font-family: '${esc(typography.display.family)}', sans-serif; font-size: 24px; margin: 56px 0 16px; padding-top: 24px; border-top: 1px solid var(--border); }
  .muted { color: var(--muted); font-size: 13px; }
  button.toggle { background: var(--surface); color: var(--ink); border: 1px solid var(--border); padding: 8px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 24px; }
  .specimen-stage { display: flex; align-items: center; justify-content: center; height: 180px; color: var(--ink); }
  .specimen-stage svg { max-width: 120px; max-height: 120px; }
  .axis-row { margin-bottom: 12px; }
  .axis-meta { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--muted); }
  .axis-meta strong { color: var(--ink); }
  .axis-track { position: relative; height: 4px; background: var(--border); border-radius: 99px; }
  .axis-dot { position: absolute; top: -4px; width: 12px; height: 12px; border-radius: 99px; background: var(--accent); transform: translateX(-50%); }
  .swatch { text-align: left; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 10px; cursor: pointer; color: var(--ink); display: flex; flex-direction: column; gap: 8px; }
  .swatch-chip { height: 56px; border-radius: 8px; border: 1px solid rgba(128,128,128,0.2); }
  .swatch-name { font-size: 12px; font-weight: 600; }
  code { font-family: '${esc(typography.mono.family)}', monospace; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 99px; vertical-align: middle; margin-right: 4px; border: 1px solid var(--border); }
  .badge { background: var(--accent); color: var(--accent-ink); padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; }
  .type-row { padding: 14px 0; border-bottom: 1px solid var(--border); }
  .type-meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); margin-bottom: 6px; }
  .dont-box { position: relative; overflow: hidden; }
  .tag-ok { color: #22c55e; font-weight: 600; font-size: 12px; }
  .tag-no { color: #ef4444; font-weight: 600; font-size: 12px; }
  ${motion.cssKeyframes}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="brand-lockup">
      <div class="mark-box canon-mark-animated">${mark.variants.standard.svg}</div>
      <div>
        <h1>${esc(displayName)}</h1>
        <div class="muted">${esc(dna.tagline)}</div>
      </div>
    </div>
    <button class="toggle" onclick="document.body.classList.toggle('light')">Toggle Light / Dark</button>
  </header>

  <p style="margin-top:24px;max-width:720px;color:var(--muted)">${esc(dna.rationale)}</p>

  <h2>01 / Responsive Mark Family</h2>
  <div class="grid-4">
    <div class="card"><div class="specimen-stage">${mark.variants.display.svg}</div><div class="muted">Display Mark (${mark.variants.display.nodeCount} nodes)</div></div>
    <div class="card"><div class="specimen-stage">${mark.variants.standard.svg}</div><div class="muted">Standard UI (${mark.metrics.overall}/100 Optical Score)</div></div>
    <div class="card"><div class="specimen-stage"><div style="width:32px;height:32px">${mark.variants.micro.svg}</div></div><div class="muted">16px Micro / Favicon (Min ${mark.minSizePx}px)</div></div>
    <div class="card"><div class="specimen-stage">${mark.variants.mono.svg}</div><div class="muted">Monochrome / Emboss Safe</div></div>
  </div>

  <h2>02 / Brand DNA Parameters</h2>
  <div class="card">${axisRows}</div>

  <h2>03 / Perceptual Color System (OKLCH + APCA)</h2>
  <div class="grid-4" style="margin-bottom:24px">${swatchesHtml}</div>
  <div class="card">
    <table>
      <thead><tr><th>Context</th><th>Pair</th><th>APCA Lc</th><th>WCAG 2.1</th><th>Cert</th></tr></thead>
      <tbody>${contrastRows}</tbody>
    </table>
  </div>

  <h2>04 / Typography System</h2>
  <p class="muted">${esc(typography.pairingRationale)}</p>
  <div class="card">${typeRows}</div>

  <h2>05 / Usage — Do &amp; Don't</h2>
  <div class="grid-4">
    <div class="card"><div class="tag-ok">DO · Clear Space ≥ ${mark.clearSpaceUnit}u</div><div class="specimen-stage" style="padding:28px">${mark.variants.standard.svg}</div></div>
    <div class="card dont-box"><div class="tag-no">DON'T · Non-Uniform Stretch</div><div class="specimen-stage" style="transform:scaleX(1.55) scaleY(0.68)">${mark.variants.standard.svg}</div></div>
    <div class="card dont-box"><div class="tag-no">DON'T · Low Contrast Wash</div><div class="specimen-stage" style="opacity:0.18">${mark.variants.standard.svg}</div></div>
    <div class="card dont-box"><div class="tag-no">DON'T · Heavy Drop Shadow / Blur</div><div class="specimen-stage" style="filter:drop-shadow(0 8px 10px #ff00aa) blur(1.5px)">${mark.variants.standard.svg}</div></div>
  </div>

  <h2>06 / Motion Identity</h2>
  <div class="card">
    <strong>${esc(motion.easingName)}</strong> · <code>${esc(motion.cubicBezierCss)}</code> · ${motion.durationMs}ms duration / ${motion.staggerMs}ms stagger
    <p class="muted">${esc(motion.rationale)}</p>
  </div>
</div>
<script>
function copyText(txt, btn) {
  navigator.clipboard?.writeText(txt);
  const orig = btn.style.borderColor;
  btn.style.borderColor = 'var(--accent)';
  setTimeout(() => btn.style.borderColor = orig, 600);
}
</script>
</body>
</html>`;
}
