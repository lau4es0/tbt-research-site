# TBT Research Group (tbtresearch.org) — Workspace Constitution

## Repo Layout & Verification
- Astro 5 source lives in `site/`; deployed static files live in root `public/` (`wrangler.jsonc`).
- After every edit, run `npm run build` inside `site/` (must exit 0 with zero TS/Astro/SSR errors), visually verify via built-in browser at `http://127.0.0.1:4325`, and sync `site/dist/` into root `public/`.
- All WebGL/R3F islands MUST use `client:only="react"` so Node SSR never imports Three.js or `detect-gpu`.

## Visual & Color System (Dried Mineral Pigments on Archival Paper)
- **Neutrals (Archival Paper Spine):** `--paper: #F5F3EE`, `--vellum: #FAF9F6`, `--stone: #ECE9E1`, `--ink: #111110`, `--ink-muted: #575550`, `--rule: rgba(17, 17, 16, 0.13)`, `--rule-strong: rgba(17, 17, 16, 0.32)`.
- **Semantic Mineral Pigments (WCAG 2.1 AA >= 4.5:1 & Machado-2009 CVD verified, `min ΔE >= 10.2` across protan/deutan/tritan):**
  - `--copper: #9A4A2E` / `--copper-wash: #F3E4DC` — Primary CTA, active lead compounds, covalent disruption (`KPT-6566`), `NRF2` peptide, translational anchor.
  - `--verdigris: #1D6B66` / `--verdigris-wash: #E2EEEC` — Antioxidant / `NRF2–Mox` axis, natural & fermented products, vascular protection, viability, active status.
  - `--cobalt: #2A4B7C` / `--cobalt-wash: #E4EBF3` — Computational / in silico docking, ADMET screening, atomic structure (`PDB`), nucleic / `PARP-1` axis.
  - `--ochre: #8F5E10` / `--ochre-wash: #F4EAD6` — Metabolic/oxidative stress, lipid peroxidation / ferroptosis (`SelB-1`), slow `H₂S` kinetics, hypoxic spheroid core.
  - `--wine: #6E264D` / `--wine-wash: #F0E3EA` — Immuno-oncology (`T-cell`, `anti-PD-1`, `3D TNBC`), microglial `NLRP3` / `IL-1β` neuroinflammation, glioma cell-cycle arrest.
- **Restraint Law:** Use at most 2 semantic accents per viewport or figure. Color MUST encode scientific meaning (molecule class, pathway axis, biological layer, state)—never rainbow decoration. All graphics must remain legible in grayscale via direct labels, geometry, or line styles.
- **Anti-AI-Slop Hard Bans:** No `#000`/`#FFF` grounds, no dark neon/cyber themes, no jet/rainbow colormaps, no glowing bloom, no heavy SaaS drop shadows, no glassmorphism, no pill-button clutter, no `border-radius > 2px` on structural containers (data marks like scatter dots/circles/spheroid layers inside scientific figures are exempt), no faux-dashboard labels ("SCHEMATIC TELEMETRY", decorative circuits), no generic stock icons or cartoon biology blobs (`illustrations.mjs` dot-clouds, `TorusKnot`, lumpy `SphereGeometry` clusters).

## Scientific Infographics, Motion & Contextual 3D
- **Experience-First Science Communication:** Permit and standardize Nature/Quanta/NYT Graphics–grade interactive SVG/Canvas infographics, quantitative animated charts built strictly from verified published values (`findings.ts`), animated pathway/mechanism schematics (with translatable HTML labels outside SVG where practical), logarithmic biological scale explorers, and interactive lab simulators (`/methods/`: Flow Cytometry, Western Blot, 3D Spheroid penetration, Molecular Docking).
- **Contextual 3D Fidelity:** NEVER recycle a single PDB mesh (`3WN7`) out of context over unrelated chapters; match every visual stage to its true biological target or scale (`3WN7`, `1PIN`, `7ALV`, `4UND` via verified `.glb` or lazy `MolstarDrawer` for atomic scales; accurate scientific schematics for cellular/spheroid/preclinical scales).
- **Motion & R3F Craft:** Purposeful damped transitions (`cubic-bezier(0.25, 1, 0.5, 1)`), full `prefers-reduced-motion: reduce` support, and `IntersectionObserver` pausing for off-screen canvases. R3F material standard: warm glazed stoneware (`#D5CEC2`, `roughness: 0.16`, `clearcoat: 1.0`, `clearcoatRoughness: 0.05`) + semantic mineral accents (default copper `#A64B2C`, `roughness: 0.22`, `metalness: 0.35`, `clearcoat: 0.9`), `<Environment>` softboxes + dark `#181818` negative-fill bounce cards, and `<EffectComposer multisampling={4}><N8AO /><SMAA /></EffectComposer>`.

## Privacy & Integrity
- Never expose grant budgets, draft/unaccepted proposals, internal inventories, or unpublished internal compound codes.
- Preserve EN/TR i18n (`site/src/i18n/dict.ts`), `MolstarDrawer`, `llms.txt`, `og-card.jpg`, and `sitemap.xml`.
