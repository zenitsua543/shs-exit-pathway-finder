# SHS Exit — Next.js App Router Project

This repository contains the **Next.js App Router** source for **SHS Exit**, the QR-accessible college pathways and university directory for Mother Margherita De Brincat Catholic School, Inc.

## Architecture

- `src/app/layout.tsx`, `src/app/page.tsx`, and `src/app/globals.css`: Next.js App Router shell, metadata, fonts, and Tailwind CSS v4 styles including the warm iOS 26 Liquid Glass button and lens surfaces.
- `src/components/SiteShell.tsx` and `src/utils/liquidGlass.ts`: Adaptive optical glass engine providing Blink/Chromium capability detection, SVG meniscus refraction (`#ios26-liquid-refract`), edge-localized RGB chromatic dispersion (`#ios26-liquid-refract-prism`), pointer-responsive hover sheen on desktop fine pointers, and automatic fallbacks for Safari/WebKit, Firefox, constrained hardware, reduced motion, and reduced transparency.
- `src/app/api/project-export/route.ts` and `scripts/build-project-zip.ts`: Server-side export route and CLI packager (`npm run build:zip`) for bundling the complete project archive into `public/downloads/shs-exit-website-source.zip`.
- `src/components/`: Interactive client components preserving the constellation hero, pathway directories, commute planner, shortlist comparison, and feedback system.

## iOS 26 Liquid Glass Optical Design

- **Analytical meniscus lens + subtle liquid swell**: Uses `SourceAlpha` morphological erosion + dual Gaussian blur normals (`feConvolveMatrix`) blended lightly with low-frequency `feTurbulence` so curved edges and arcs bend smoothly around pill borders without obscuring typography.
- **Subtle rim chromatic dispersion**: `#ios26-liquid-refract-prism` applies staggered R/G/B `feDisplacementMap` offsets concentrated strictly along curved refractive edges on focal lenses while keeping flat button centers neutral and legible.
- **Mobile 120 Hz & battery-safe design**: Zero continuous `requestAnimationFrame` loops, zero scroll listeners, pointer specular tracking restricted strictly to `@media (hover: hover) and (pointer: fine)` desktops, and automatic single-pass or CSS blur fallback on constrained devices and non-Blink browsers.

## Curriculum structure

- `src/data/curriculum.ts` contains the Strengthened SHS structure: the Academic and Technical-Professional (TechPro) tracks and their elective clusters.
- The home page offers separate choices for the Strengthened SHS Curriculum and the previous-curriculum pathways. The latter can also be opened from Tracks & Clusters.
- `src/data/directory.ts` contains the course profiles and the legacy pathway filters retained for students under the previous SHS curriculum.
- In SY 2026–2027, Grade 12 learners outside designated pilot schools continue under the previous SHS curriculum; incoming Grade 11 learners follow the strengthened curriculum. Check with the school for the cohort-specific transition.

## University and course data

- `src/data/institutions.ts` contains Bataan and Pampanga institution profiles, official links, CHED registry status, and verification notes.
- `src/data/directory.ts` contains course descriptions and institution-to-course mappings.
- `src/data/tesda.ts` contains TESDA training-program records.
- Institutions marked **Official Program Page Verified** have current campus program pages checked. Other course matches are visibly flagged for campus-level confirmation.

## Running locally

```bash
npm install
npm run dev
```

## Production build, verification & ZIP packaging

```bash
npm run build:zip
npm test
npm run lint
npm run build
npm run start
```
