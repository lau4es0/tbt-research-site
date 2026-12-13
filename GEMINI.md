# TBT Research Group (tbtresearch.org) — Workspace Constitution

## Repo Layout & Verification
- Astro 5 source lives in `site/`; deployed static files live in root `public/` (`wrangler.jsonc`).
- After every edit, run `npm run build` inside `site/` (must exit 0 with zero TS/Astro/SSR errors), visually verify via built-in browser at `http://127.0.0.1:4325`, and sync `site/dist/` into root `public/`.
- All WebGL/R3F islands MUST use `client:only="react"` so Node SSR never imports Three.js or `detect-gpu`.

## Visual System (Zero Exceptions)
- Palette ONLY: `--paper: #F5F3EE`, `--vellum: #FAF9F6`, `--stone: #ECE9E1`, `--ink: #111110`, `--ink-muted: #575550`, `--copper: #9A4A2E`, `--rule: rgba(17, 17, 16, 0.13)`.
- Hard bans: No blues/greens/purples/neons, no gradients, no drop shadows, no pill buttons, no `border-radius > 2px`, no faux-dashboard labels ("SCHEMATIC TELEMETRY", pulsing circuit diagrams, boxed charts), no cliché science icons.
- Zero procedural biology: NEVER generate SVG dot-cloud/cartoon cells (`site/artwork/illustrations.mjs`, `public/img/models/*.svg`, `*Art.astro`) or procedural Three.js biology blobs (`SphereGeometry` clusters, metaballs, `TorusKnot`). Use ONLY verified `.glb` meshes (`public/models/hero.glb` = `3WN7`) or lazy `molstar`.
- R3F materials & AA: Warm glazed stoneware (`#D5CEC2`, `roughness: 0.16`, `clearcoat: 1.0`, `clearcoatRoughness: 0.05`) + mineral copper (`#A64B2C`, `roughness: 0.22`, `metalness: 0.35`, `clearcoat: 0.9`), `<Environment>` with bright `<Lightformer>` softboxes + dark `#181818` negative-fill bounce cards, `<EffectComposer multisampling={4}><N8AO /><SMAA /></EffectComposer>`, and `IntersectionObserver` `frameloop` pausing for off-screen canvases.

## Privacy & Integrity
- Never expose grant budgets, draft/unaccepted proposals, internal inventories, or unpublished internal compound codes.
- Preserve EN/TR i18n (`site/src/i18n/dict.ts`), `MolstarDrawer`, `llms.txt`, `og-card.jpg`, and `sitemap.xml`.
