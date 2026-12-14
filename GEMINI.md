# TBT Research Group (tbtresearch.org) — Workspace Constitution

## Repo Layout & Verification
- Astro 5 source lives in `site/`; deployed static files live in root `public/` (`wrangler.jsonc`).
- After every edit, run `npm run build` inside `site/` (must exit 0 with zero TS/Astro/SSR errors), visually verify via built-in browser at `http://127.0.0.1:4325`, and sync `site/dist/` into root `public/`.
- All WebGL/R3F/Mol* islands MUST use `client:only="react"` so Node SSR never imports Three.js or `detect-gpu`.

## Visual System — Living Science (Dark Microscopy Cinema + Crisp Gallery Light)
- **Dual-Surface Rhythm:**
  - **Deep Microscopy Dark (`.band-dark`):** `--void: #0B0E14`, `--void-surface: #121722`, `--void-elevated: #182030`, `--void-ink: #F3F5F8`, `--void-muted: #98A3B8`, `--void-rule: rgba(243, 245, 248, 0.12)` — used for Hero, Platform, Model Systems, `/methods/` instrument frames, and Footer.
  - **Crisp Gallery Light (`.band-light`):** `--paper: #F8F9FA`, `--vellum: #FFFFFF`, `--stone: #EEF1F5`, `--ink: #111418`, `--ink-muted: #525B6B`, `--rule: rgba(17, 20, 24, 0.09)`, `--rule-strong: rgba(17, 20, 24, 0.22)` — used for About, Findings, Funding, Leader, People, Publications, News, Memories.
- **Contemporary Biotech Accent System (Max 2 semantic accents per viewport/figure):**
  - `--verdigris`: `#0F766E` (light) / `#2DD4BF` (dark) — Antioxidant `NRF2–Mox` axis, natural products, endothelium, `Q1`.
  - `--copper`: `#C2410C` (light) / `#FB923C` (dark) — Translational anchor, covalent disruption (`KPT-6566`), `NRF2` peptide, hypoxic core.
  - `--cobalt`: `#1D4ED8` (light) / `#60A5FA` (dark) — In silico docking, ADMET, atomic structures (`4UND`), CRPC, `Q2`.
  - `--ochre`: `#B45309` (light) / `#FBBF24` (dark) — Ferroptosis/LPO (`SelB-1`), slow `H₂S`, microglia `NLRP3`, `Q3`.
  - `--wine`: `#9D174D` (light) / `#F472B6` (dark) — Immuno-oncology (`T-cell`, `anti-PD-1`, `3D TNBC`), glioma cell-cycle arrest.
- **Typography & Modern Form Language:**
  - Primary display and body font: modern neo-grotesk sans-serif (`Albert Sans Variable`, tight `-0.03em` display tracking).
  - Use `IBM Plex Mono` sparingly for PDB identifiers, scale markers, and quantitative readouts — avoid 1970s museum catalog / rigid monograph styling.
  - Refined soft geometry (`6px`–`20px` radii, clean pills for filters and WoS JCR quartiles), subtle translucent glass navigation bars (`rgba(11, 14, 20, 0.72)` on dark, `rgba(248, 249, 250, 0.84)` on light), and smooth scroll-reveal choreography respecting `prefers-reduced-motion`.
- **Prohibited:** Rainbow/jet colormaps, cartoon SVG dot-clouds (`illustrations.mjs`), opaque beige poster boxes flashing over dark WebGL scenes, faux-telemetry noise labels ("SCHEMATIC TELEMETRY"), ungrounded numeric claims.
- **Also prohibited (homepage critique, Dec 2026):** kicker/eyebrow labels above section headings; a coloured stripe down one side of a rounded card (show the axis as a dot instead); dashboard KPI tiles with leading zeros or count-ups; accent-coloured text on accent washes (keep labels ink, colour the dot); monospace on anything that is not a code, ID, DOI or measurement; free sliders on Findings plates (they snap to the published reading steps, and a plate prints only published values, labelled "Schematic").
- **Contact paths:** `Contact` stays in the nav, the menu and the command palette ("Email the PI"); the `#join` section gives students, collaborators and press a prefilled `mailto` each. Every section has a stop in the nav scale pill.

## Real-Time 3D, Shaders & Interactive Infographics
- **True Biological Visualizations:** Use verified `public/models/hero.glb` (`PDB: 3WN7`) with studio dark-ground porcelain (`#DCE3EE`) and coral-copper (`#EC6A37`) materials + real-time GLSL volumetric particle/Fresnel/membrane 3D shaders (`SpheroidScene3D`, `ModelSystems3D`) for cellular, spheroid, vascular, microglial, and tumor xenograft scales.
- **Performance & Accessibility:** Use `useSceneVisibility` (`IntersectionObserver` pausing) for all 3D WebGL and 60fps Canvas stages, `client:only="react"` for WebGL islands, `client:idle` for interactive Canvas/React islands, and provide deterministic fallback frames under `prefers-reduced-motion: reduce`.

## Privacy, Scientific Integrity & Bilingual Parity
- Never expose grant budgets, draft/unaccepted proposals, internal inventories, or unpublished internal compound codes.
- Journal quartiles in `site/src/data/publications.ts` are NOT verified against Clarivate JCR and stay hidden (`SHOW_QUARTILES = false`). Do not show them or invent quartile values; only the group may supply verified ones.
- Preserve EN/TR reload-safe i18n (`site/src/i18n/dict.ts` & `Lang.astro`), `MolstarDrawer`, `llms.txt`, `img/og-card.jpg`, and `sitemap.xml`.
