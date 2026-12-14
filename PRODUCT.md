# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The public website of the TBT Research Group (Prof. Dr. Tuğba Boyuneğmez Tümer's lab, Department of Molecular Biology and Genetics, Çanakkale Onsekiz Mart University). Four audiences, all confirmed as primary:

- **Prospective students** (undergraduate, MSc, PhD) deciding whether to join the lab.
- **Collaborators and peers**: researchers and international partners (for example COST Action CA20121 BenBedPhar) judging whether the group fits joint work.
- **Funders and reviewers**: TÜBİTAK, TÜSEB and committee members checking the group's track record.
- **Industry and the public**: pharma and biotech contacts, press, and the wider ÇOMÜ community.

Open decision: none of these audiences has been ranked above the others. When their needs conflict, decide case by case and record the outcome here.

## Product Purpose

The site presents the group's research, evidence and people in English and Turkish. A visit succeeds when the visitor can do any of these three things:

1. Leave with a clear, credible picture of the science and the evidence behind it.
2. Quickly find a publication, a method or a team member.
3. Get in touch with the PI to apply, collaborate or ask a question (tumertb@comu.edu.tr).

## Positioning

The whole drug-discovery pipeline runs in one lab: in silico modelling, docking and ADMET; biophysics; 2D cell work and 3D spheroids; and in vivo models. Natural-product-derived and synthetic small molecules move through that pipeline toward leads against cancer (especially prostate and castration-resistant prostate cancer) and chronic inflammation (NLRP3, NRF2 axis).

## Operating Context

- Visitors usually arrive from Google Scholar, ORCID, PubMed, AVESİS, ResearchGate, DOI links, grant documents, Instagram, or old Wix URLs (redirected in `public/_redirects`).
- Automated readers are served through `public/llms.txt`, `sitemap.xml` and structured data.
- The site is static, built from `site/` (Astro 5, React, React Three Fiber, Mol*) into root `public/` and deployed on Cloudflare (Workers/Pages). The build steps are in `README.md`, and the AI rule file is `GEMINI.md`.

## Capabilities and Constraints

- Single-page site with these sections: Hero, About, Platform, Model systems, Findings, Funding, Leader, People, Publications, News, Memories and Footer. There is also a `/methods/` page and a 404 page.
- Interactive pieces: a 3D hero built from the real structure PDB 3WN7 (`public/models/hero.glb`), shader scenes for spheroids and model systems, a Mol* drawer for atomic structures (1PIN, 7ALV, 4UND), a publications browser with BibTeX export, a command palette and a funding ledger.
- EN/TR on the same URLs, switched in the page, and safe across reloads (`site/src/i18n/dict.ts`, `Lang.astro`). The two languages must stay equal in content.
- WebGL, R3F and Mol* islands load with `client:only="react"`. Scenes pause when they are off screen and fall back to fixed frames under reduced motion.
- Integrity rules:
  - Never expose grant budgets, draft or unaccepted proposals, internal inventories, or unpublished internal compound codes.
  - Journal quartiles are not verified against Clarivate JCR, so they stay hidden (`SHOW_QUARTILES = false`). Never show or invent them; only the group can supply verified values.
  - Numbers in figures come only from published values (`site/src/data/findings.ts`). Illustrative simulations say so on screen.
- Edits go in `site/` only. Root `public/` is build output and is overwritten on every sync.

## Brand Commitments

- Name: TBT Research Group (also TBT Lab). Motto: "Thoughts become things."
- Institutional identity is ÇOMÜ, Department of Molecular Biology and Genetics, ÇOBİLTUM, Terzioğlu Campus. The Turkish institutional names are used in the colophon.
- The visual system is documented in `site/DESIGN.md` (Living Science v6) and mirrored in `GEMINI.md`. When the two disagree, update them together.

## Evidence on Hand

- Publications since 2007, with a curated 2022–2026 selection that has DOIs (`site/src/data/publications.ts`).
- Accepted public grants: TÜBİTAK 1001, COST 2515, ARDEB 3501 and 1002; TÜSEB B, A4 and A; BAP (`site/src/data/grants.ts`). Budgets are excluded.
- PI profile and verified IDs: ORCID, Google Scholar, AVESİS, ResearchGate and PubMed (`site/src/data/site.ts`, `leader.ts`).
- Team portraits and group photos in `public/img/` (people, defense, BBQ, memories), plus an OG card.
- Published findings and structures in `site/src/data/findings.ts` and `structures.ts`.
- Missing, so never fabricate: testimonials, verified journal quartiles, impact metrics or citation counts beyond what the group supplies, and any industry partnerships not listed in the data.

## Product Principles

1. **Evidence before ornament.** Every claim, number and structure on the site traces back to a publication, grant or real model.
2. **Show the whole pipeline.** The lab's strength is going from in silico work to in vivo work under one roof, so the site should make that path legible.
3. **Serve every audience on the same page.** Students, peers, funders and the public should each find their answer and a way to make contact without a separate site.
4. **Bilingual parity.** Turkish and English are equal and complete, not one translated afterward from the other.
5. **Protect what isn't public.** When unsure whether something is public, leave it out.

## Accessibility & Inclusion

- Respect `prefers-reduced-motion` with fixed final states and still frames for every scene.
- Keep line length under 80 characters, and make sure diagrams read in grayscale (labels, shapes or line styles, not color alone).
- Inferred, not yet confirmed: target WCAG 2.1 AA.
