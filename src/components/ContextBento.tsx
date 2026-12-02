import React, { useState } from 'react';
import { Play, Globe, Smartphone, Layout, Share2, CreditCard, Activity } from 'lucide-react';
import type { CompiledBrandPackage } from '../engine/types';

interface ContextBentoProps {
  pkg: CompiledBrandPackage;
}

export const ContextBento: React.FC<ContextBentoProps> = ({ pkg }) => {
  const { dna, mark, color, typography, motion, assets } = pkg;
  const [animKey, setAnimKey] = useState(0);

  const displayName =
    typography.wordmarkCase === 'upper'
      ? dna.name.toUpperCase()
      : typography.wordmarkCase === 'lower'
        ? dna.name.toLowerCase()
        : dna.name;

  const isWide = mark.variants.standard.width > 120;

  return (
    <section className="space-y-3">
      <style>{motion.cssKeyframes}</style>

      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono-tech uppercase tracking-[0.14em] text-zinc-400">
          Design in Context · Live Stress-Test Bento
        </span>
        <span className="text-[11px] text-zinc-500">
          Never judge a mark on a blank square
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {/* 1. Browser Tab (Real 16px Micro Favicon) + Dark SaaS Navbar */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <Globe className="h-3 w-3" /> 16px Browser Tab &amp; Navbar
            </span>
            <span className="font-mono-tech text-[10px] text-emerald-400">
              Micro {mark.metrics.microLegibility}/100
            </span>
          </div>

          <div className="p-3.5 space-y-3">
            {/* Realistic Browser Chrome */}
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#18181d]">
              <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#121216] px-2.5 pt-2">
                <div className="flex gap-1 pb-2">
                  <span className="h-2 w-2 rounded-full bg-zinc-700" />
                  <span className="h-2 w-2 rounded-full bg-zinc-700" />
                  <span className="h-2 w-2 rounded-full bg-zinc-700" />
                </div>
                <div className="flex items-center gap-1.5 rounded-t-md border-x border-t border-white/10 bg-[#1c1c22] px-2.5 py-1 text-[11px] text-zinc-200">
                  <div
                    className="h-3.5 w-3.5 shrink-0"
                    dangerouslySetInnerHTML={{ __html: assets.faviconSvg }}
                  />
                  <span className="max-w-[130px] truncate">{dna.name} — Home</span>
                </div>
              </div>

              {/* Live Brand Navbar */}
              <div
                className="flex items-center justify-between px-3.5 py-3"
                style={{ backgroundColor: color.dark.bg.hex, color: color.dark.ink.hex }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={isWide ? 'w-16' : 'h-5 w-5'}
                    dangerouslySetInnerHTML={{ __html: mark.variants.standard.svg }}
                  />
                  {!isWide && (
                    <span
                      className="text-xs font-semibold"
                      style={{
                        fontFamily: `'${typography.display.family}', sans-serif`,
                        letterSpacing: `${typography.wordmarkTrackingEm}em`,
                      }}
                    >
                      {displayName}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 text-[10px]" style={{ color: color.dark.inkMuted.hex }}>
                  <span>System</span>
                  <span>Docs</span>
                  <span
                    className="rounded px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: color.dark.accent.hex,
                      color: color.dark.accentInk.hex,
                    }}
                  >
                    Launch
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. iOS App Icon Squircle */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <Smartphone className="h-3 w-3" /> iOS Home Screen Icon
            </span>
            <span className="font-mono-tech text-[10px] text-zinc-500">512px Squircle</span>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center gap-5 p-5"
            style={{
              background: `radial-gradient(circle at 30% 25%, ${color.dark.accent.hex}24, ${color.dark.bg.hex} 75%)`,
            }}
          >
            {/* Ghost neighbor icons for real homescreen contrast */}
            <div className="hidden flex-col items-center gap-1.5 opacity-30 sm:flex">
              <div className="h-12 w-12 rounded-[11px] bg-white/15 backdrop-blur" />
              <span className="text-[9px] text-zinc-400">Notes</span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <div
                className="h-16 w-16 overflow-hidden rounded-[15px] shadow-2xl ring-1 ring-white/15"
                dangerouslySetInnerHTML={{ __html: assets.appIconSvg }}
              />
              <span className="text-[11px] font-medium text-zinc-100">{dna.name.slice(0, 12)}</span>
            </div>

            <div className="hidden flex-col items-center gap-1.5 opacity-30 sm:flex">
              <div className="h-12 w-12 rounded-[11px] bg-white/15 backdrop-blur" />
              <span className="text-[9px] text-zinc-400">Mail</span>
            </div>
          </div>
        </div>

        {/* 3. Social OG Card (1200x630) */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <Share2 className="h-3 w-3" /> Social OG Card
            </span>
            <span className="font-mono-tech text-[10px] text-zinc-500">1200×630</span>
          </div>
          <div className="flex flex-1 items-center justify-center p-3">
            <div
              className="w-full overflow-hidden rounded-lg border border-white/10 shadow-lg [&>svg]:h-auto [&>svg]:w-full [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: assets.ogCardSvg }}
            />
          </div>
        </div>

        {/* 4. Physical Monochrome Business Card / Packaging Emboss */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <CreditCard className="h-3 w-3" /> Print / Tactile Card (Mono)
            </span>
            <span className="font-mono-tech text-[10px] text-zinc-500">Single-Ink Safe</span>
          </div>
          <div className="flex flex-1 items-center justify-center p-4">
            <div
              className="flex aspect-[1.75/1] w-full max-w-[270px] flex-col justify-between rounded-lg p-4 shadow-xl ring-1 ring-black/10"
              style={{ backgroundColor: color.light.bg.hex, color: color.light.ink.hex }}
            >
              <div className="flex items-start justify-between">
                <div
                  className={isWide ? 'w-20' : 'h-8 w-8'}
                  dangerouslySetInnerHTML={{ __html: mark.variants.mono.svg }}
                />
                <span
                  className="font-mono-tech text-[8px] uppercase tracking-widest"
                  style={{ color: color.light.inkMuted.hex }}
                >
                  EST. 2026
                </span>
              </div>
              <div>
                <div
                  className="text-xs font-bold"
                  style={{
                    fontFamily: `'${typography.display.family}', sans-serif`,
                    letterSpacing: `${typography.wordmarkTrackingEm}em`,
                  }}
                >
                  {displayName}
                </div>
                <div
                  className="mt-0.5 truncate text-[9px]"
                  style={{
                    fontFamily: `'${typography.body.family}', sans-serif`,
                    color: color.light.inkMuted.hex,
                  }}
                >
                  {dna.tagline}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. UI Surface / Component Preview (Light Mode Contrast Check) */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <Layout className="h-3 w-3" /> Light UI Card &amp; Tokens
            </span>
            <span className="font-mono-tech text-[10px] text-zinc-500">
              {color.temperatureLabel}
            </span>
          </div>
          <div className="flex flex-1 items-center justify-center p-4">
            <div
              className="w-full rounded-lg border p-3.5 space-y-2.5"
              style={{
                backgroundColor: color.light.surface.hex,
                borderColor: color.light.border.hex,
                color: color.light.ink.hex,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-bold"
                  style={{ fontFamily: `'${typography.display.family}', sans-serif` }}
                >
                  {displayName} System
                </span>
                <span
                  className="rounded-full px-2 py-0.5 font-mono-tech text-[9px] font-medium"
                  style={{
                    backgroundColor: color.light.accent.hex,
                    color: color.light.accentInk.hex,
                  }}
                >
                  v1.0
                </span>
              </div>
              <p
                className="text-[11px] leading-snug"
                style={{
                  color: color.light.inkMuted.hex,
                  fontFamily: `'${typography.body.family}', sans-serif`,
                }}
              >
                {dna.tagline}
              </p>
              <div className="flex items-center gap-1.5 pt-0.5">
                {[color.light.ink.hex, color.light.accent.hex, color.light.secondary.hex, color.semantic.success.hex].map(
                  (hex, idx) => (
                    <span
                      key={idx}
                      className="h-3 w-6 rounded-sm border border-black/10"
                      style={{ backgroundColor: hex }}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 6. Procedural Motion Identity Loader / Splash */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
              <Activity className="h-3 w-3" /> Motion Identity
            </span>
            <button
              onClick={() => setAnimKey((k) => k + 1)}
              className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-300 hover:bg-white/15"
            >
              <Play className="h-2.5 w-2.5" /> Replay
            </button>
          </div>
          <div
            className="flex flex-1 flex-col items-center justify-center gap-2.5 p-4"
            style={{ backgroundColor: color.dark.bg.hex, color: color.dark.ink.hex }}
          >
            <div
              key={animKey}
              className={`canon-mark-animated ${isWide ? 'w-28' : 'h-12 w-12'}`}
              dangerouslySetInnerHTML={{ __html: mark.variants.display.svg }}
            />
            <div className="text-center">
              <div className="text-[11px] font-medium text-zinc-300">{motion.easingName}</div>
              <div className="font-mono-tech text-[9px] text-zinc-500">
                {motion.durationMs}ms · {motion.cubicBezierCss}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
