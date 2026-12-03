# SHS Exit — Updated Source Project

This archive contains the editable source for **SHS Exit**, the QR-accessible college pathways and university directory for Mother Margherita De Brincat Catholic School, Inc.

## Curriculum structure

- `src/data/curriculum.ts` contains the Strengthened SHS structure: the Academic and Technical-Professional (TechPro) tracks and their elective clusters.
- The home page offers separate choices for the Strengthened SHS Curriculum and the previous-curriculum pathways. The latter can also be opened from Tracks & Clusters.
- `src/data/directory.ts` contains the course profiles and the six selected legacy pathway filters retained for students under the previous SHS curriculum.
- The six legacy filters are not six official strands: ABM, HUMSS, and STEM were Academic strands; HE and ICT were TVL specializations; Sports was a separate track. GAS and Arts & Design are not currently represented in this directory.
- In SY 2026–2027, Grade 12 learners outside designated pilot schools continue under the previous SHS curriculum; incoming Grade 11 learners follow the strengthened curriculum. Check with the school for the cohort-specific transition.

## University and course data

- `src/data/institutions.ts` contains Bataan and Pampanga institution profiles, official links, CHED registry status, and verification notes.
- `src/data/directory.ts` contains course descriptions and institution-to-course mappings.
- `src/data/tesda.ts` contains TESDA training-program records.
- Institutions marked **Official Program Page Verified** have current campus program pages checked. Other course matches are visibly flagged for campus-level confirmation. A CHED institution/program registry listing does not, by itself, prove that a specific course is currently offered at a particular campus.
- Records with no verified local campus or historical/closed college listings are excluded from the active institution directory.

## Running locally

\`\`\`bash
npm install
npm run dev
\`\`\`

## Production build

\`\`\`bash
npm run build
npm run lint
\`\`\`
