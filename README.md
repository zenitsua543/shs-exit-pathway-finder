# SHS Exit — Next.js App Router Project

This repository contains the **Next.js App Router** source for **SHS Exit**, the QR-accessible college pathways and university directory for Mother Margherita De Brincat Catholic School, Inc.

## Architecture

- `src/app/layout.tsx`, `src/app/page.tsx`, and `src/app/globals.css`: Next.js App Router shell, metadata, fonts, and Tailwind CSS v4 styles.
- `src/app/api/project-export/route.ts`: Server-side API route used to bundle downloadable project source archives.
- `src/components/`: Interactive client components preserving the constellation hero, pathway directories, commute planner, shortlist comparison, and feedback system.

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

## Production build & verification

```bash
npm run build
npm run lint
npm test
npm run start
```

