# TBT Research Group website

Static site for the TBT Research Group (Department of Biochemistry, Çanakkale Onsekiz Mart University). It is built with Astro 5, React islands and TypeScript, and deploys to Cloudflare Pages as plain files.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | Astro (or None) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 22 (set `NODE_VERSION=22` under Environment variables) |

`npm run build` runs `astro check` first, so a type error stops the deploy instead of shipping a broken page. `public/_headers` and `public/_redirects` are copied into `dist/` and Cloudflare applies them as is.

Optional variable: `PUBLIC_MODEL_URL` overrides the hero model address, for example a CDN copy of `hero.glb`. Leave it unset to use `/models/hero.glb`.

## Local work

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # type check + static build into dist/
npm run preview   # serve dist/ locally
```

## Stack

- Astro 5 with `output: 'static'`, React 19 islands, Tailwind CSS 4 (tokens in `src/styles/global.css`)
- three.js, @react-three/fiber and drei for the interactive models with shared studio lighting and baked ribbon shading
- Mol* (molstar) for the structure inspector, loaded only when someone opens it
- framer-motion for interface motion, Lenis for smooth scrolling (off when the visitor asks for reduced motion)

## Where things live

```
src/
  data/          all site content, typed (edit these files to change text)
    site.ts            name, address, contact, mission, research areas, nav
    people.ts          current and former members
    leader.ts          group leader bio and career timeline
    publications.ts    the 11 selected papers with DOIs, journals list
    grants.ts          funded projects for the ledger
    news.ts            featured stories, news list, memories photo
    methods.ts         four illustrated questions and links to documented findings
    platform.ts        Discovery Engine scale stops, circuit, tracks, plots
    structures.ts      PDB entries shown in the Mol* inspector
  components/    React islands (hero scene, engine, ledger, publications, palette, drawer)
    sections/    Astro sections in page order
  layouts/       Base.astro (head, SEO, JSON-LD)
  styles/        global.css (tokens, shared parts), sections.css (per section)
public/          images, models/hero.glb, favicon, _headers, _redirects, robots.txt, sitemap.xml
```

To add a paper, append an entry to `src/data/publications.ts`. The command palette (⌘K or Ctrl+K), the theme filters, BibTeX copy and the Discovery Engine links all read from that file, so nothing else needs editing. People, grants and news work the same way.

## Interaction notes

- Hero: the KEAP1–NRF2 complex from PDB 3WN7, drawn from `public/models/hero.glb`. Drag or use the arrow keys to turn it. The canvas stops rendering when it scrolls out of view, and renders only on demand under reduced motion.
- Discovery Engine: the scale ruler snaps to four stops; the track tabs re-route the circuit and light the linked grants and papers. The plots on the right are schematic shapes and carry no measured values.
- Inspect 3D: opens Mol* with 3WN7, 1PIN, 7ALV or 4UND, fetched from files.rcsb.org at view time.
- ⌘K / Ctrl+K: searches sections, papers, DOIs, targets, grants and people. Enter on a paper copies its BibTeX; ⌘/Ctrl+Enter opens the DOI.

## Content rules

- Text comes from the group's former Wix site and from the group's own statements. Nothing is invented.
- Keep out of the public site: budgets, internal timelines, draft proposals, internal cell-line inventories and unpublished compound codes. Use general chemical classes and published names only.

## Known content gaps

- Three papers (Functional & Integrative Genomics, Letters in Applied Microbiology, Algal Research) are not indexed in PubMed, so their full author lists are not filled in. Their BibTeX shows the group leader and "others".
- Grant years are not listed, and status is shown only where it is known. Other grants read "Funded".
- The TÜSEB A4 project has no project code on record.
- The Google Scholar, ORCID and PubMed buttons point to searches. Replace them with the exact profile addresses when you have them.

## Scientific illustrations

The standalone page at `/methods/` renders its diagrams and captions in Astro. Edit the questions and stages in `src/data/methods.ts`, the diagrams in `src/components/sections/MethodArt.astro` and the translations in `src/i18n/dict.ts`. The diagrams are explanatory illustrations. Only reports documenting the method appear under “Used in”. Western blot and spheroid examples link to related findings separately.

At `/#models`, select a model and drag the circle, pick a named detail or change magnification from 2× to 6×. Each lens shows the same drawing as its source, including moving parts. The six base SVGs in `public/img/models/` are generated by `node artwork/illustrations.mjs`. The focus points are in `src/data/models.ts`, the lens geometry in `src/lib/modelLens.ts` and the animated layers in `ModelArt.astro`.

At `/#findings`, the seven diagrams start on their conclusions. Select a step, tap the diagram to advance or play a sequence. Playback pauses offscreen, when the tab is hidden or when another diagram starts. With reduced motion enabled all steps are available without animation. Arrow keys, Home and End navigate the models, focus points and finding steps. Without JavaScript all model plates and the final finding diagrams remain visible.

Edit the findings and references in `src/data/findings.ts`, the step captions in `src/data/findingSteps.ts` and the Turkish text in `src/i18n/dict.ts`. The drawings are in `FindingArt.astro`, the controls in `FindingPlayer.astro` and the HTML keys and paper links in `Findings.astro`. The steps are visual explanations, not experimental time points.

The scale scene renders on demand. The hero uses baked shading and a single contact shadow pass. Its slow idle movement pauses offscreen and with reduced motion. Flow indicators on the research tracks use the same SVG paths as the connecting lines, including on narrow screens.
