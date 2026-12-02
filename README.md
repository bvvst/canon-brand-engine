# CANON — Compiled Brand Identity Engine

A deterministic, analytical, studio-grade logo and full brand package compiler running client-side at 60fps.

## Architecture

Instead of hashing names into a single blurred-and-traced shape family, CANON treats brand identity as a **compiled design system**:

1. **Layer 1 — Structured Perceptual Brand DNA (`src/engine/dna/`)**
   - 8 continuous orthogonal axes (`geometry`, `mass`, `tension`, `era`, `warmth`, `chroma`, `complexity`, `sharpness`) drive every subsystem simultaneously at 60fps.
   - **Local Semantic Projection (`embeddings.ts`)**: Projects freeform brand briefs into continuous Brand DNA coordinates and ranks 10 parametric visual metaphor prototypes via cosine similarity—zero API key required.
   - **Reference-Driven DNA Blending (`references.ts`)**: Blend 1–3 of 18 curated iconic design systems (*Dieter Rams / Braun*, *Linear*, *Aesop*, *Teenage Engineering*, *Massimo Vignelli*, *Vercel*, *Stripe*, *A24*, *Nothing*, *Muji*, *Studio Dumbar*, *Porsche Design*, *Monocle*, *Figma*, *NASA Worm*, *Vitra*, *Bottega Veneta*, *Bauhaus 1925*).
   - **Moodboard Extractor (`imageExtractor.ts`)**: Extracts dominant OKLCH palette, warmth, chroma, contrast, and visual density directly from uploaded reference images.
   - **Optional Live LLM Bridge (`aiBridge.ts`)**: Connect OpenAI, Anthropic, or Gemini directly from the browser for live brief-to-DNA extraction.

2. **Layer 2 — Analytical Vector & Real Font Glyph Engine (`src/engine/geometry/`)**
   - Pure analytical SVG geometry (tangent-locked corner fillets, Lamé superellipses, exact annular arcs, negative-space masks, Swiss construction grids)—never blur-and-trace.
   - Real `opentype.js` glyph outline extraction across 14 bundled open-source `.ttf` fonts (`Space Grotesk`, `Inter`, `Syne`, `Fraunces`, `Instrument Serif`, `Outfit`, `Plus Jakarta Sans`, `Unbounded`, `JetBrains Mono`) powering Structural Monograms and Modified Wordmarks.
   - **6 Distinct Visual Territories**: Structural Monogram, Negative-Space Emblem, Swiss Grid System, Continuous Geometry, Semantic Archetype, and Modified Wordmark.
   - **Automatic Optical Sizing**: Every genome compiles into `display`, `standard`, `micro` (16×16 favicon-compensated), and `mono` (print/emboss-safe) variants plus mathematical construction grid & clear-space specs.

3. **Layer 3 — Closed-Loop Optical Critic & Directed Evolution (`src/engine/optics/`)**
   - Deterministic multi-scale optical evaluation: 16×16 micro-legibility survival, visual center-of-mass balance + auto-centering nudge, ink coverage ratio, connected component & stray-speck hygiene, vector node economy, dark-mode bleed compensation, and farthest-point perceptual diversity.
   - **Directed Evolution & Crossover Breeding**: Steer with studio intent (*More Architectural*, *More Sculpted*, *More Monolithic*, *Simplify for Micro*, *More Kinetic*) or **Breed A × B** to cross-pollinate two directions.

4. **Layer 4 — Full Brand Package Compiler (`src/engine/systems/`)**
   - **Perceptual Color System (`color.ts`)**: Exact Björn Ottosson OKLCH ↔ sRGB gamut-mapped ramps + exact APCA-W3 Lc & WCAG 2.1 contrast certification matrix.
   - **Typography & Lockups (`typography.ts`)**: DNA-matched font pairings, modular scale, and optically tuned Horizontal, Stacked, Wordmark, and Badge lockups.
   - **Procedural Motion (`motion.ts`)**: DNA-derived `cubic-bezier` physics, staggered reveal, and pulse loader CSS keyframes.
   - **Generative Brand Assets (`assets.ts`)**: Seamless tile pattern, supergraphic, 1200×630 OG card, app icon squircle, and micro favicon.
   - **Production `.zip` Export (`exporter.ts`)**: All optical SVGs, lockups, rasterized PNGs (`16px`–`1024px`), W3C Design Tokens JSON, Tailwind v4 `@theme` CSS, Figma Variables JSON, `<BrandMark />` React TSX component, PWA manifest, standalone interactive HTML Brand Guidelines, and reproducible `brand-dna.json`.

## Running Locally

```bash
pnpm install
pnpm dev      # Start studio at http://localhost:5173
pnpm test     # Run Vitest engine verification suite
pnpm build    # Type-check and build production bundle
```
