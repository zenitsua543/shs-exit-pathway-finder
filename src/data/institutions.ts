import type { CampusBranch, InstitutionProfile } from '../types/directory';

export const INSTITUTIONS: Record<string, InstitutionProfile> = {
  // =========================================================================
  // BATAAN INSTITUTIONS
  // =========================================================================
  bpsu: {
    id: 'bpsu',
    facebookUrl: 'https://www.facebook.com/158820544179350',
    name: 'Bataan Peninsula State University (BPSU)',
    province: 'Bataan',
    sector: 'Public',
    location: 'Balanga (Main & Capitol), Dinalupihan, Orani, Abucay, and Bagac, Bataan',
    websiteUrl: 'https://bpsu.edu.ph/',
    websiteLabel: 'bpsu.edu.ph',
    contactInfo: {
      phone: '(047) 237-2350 / (047) 237-6180',
      email: 'dinalupihan@bpsu.edu.ph',
      admissionsUrl: 'https://bpsu.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 Eligible) · Standard school & lab fees often covered under RA 10931 / UniFAST',
    admissionsNotes:
      'Requires BPSU College Admission Test (BPSU-CAT) registration via bpsu.edu.ph + Form 138 grade review.',
    usefulInfo: [
      'Under Republic Act 10931, qualified Filipino undergrads pay ₱0 tuition across all 5 Bataan campuses.',
      'Combine with Iskolar ng Bataan (Bataan residents) or CHED TES for stipend/allowance support.',
      'Each branch houses distinct flagship degrees (e.g., Balanga: Engineering/Health/IT; Abucay: Agri/Forestry; Orani: Food Tech/BTLEd; Dinalupihan: Education; Bagac: Tourism/Bio).',
    ],
    verificationStatus: 'Collected Program Listing',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'TESDA RTC-Mariveles & Bataan TVIs (PQF 5 / ETEEAP)',
      creditNotes:
        'BPSU offers Industrial Technology, BTVTEd/BTLEd, and Engineering Technology pathways where eligible TESDA NC II/III or PQF Level 5 Diploma holders may request registrar credit evaluation.',
    },
    summary:
      'Multi-campus state university serving Bataan across Balanga, Dinalupihan, Orani, Abucay, and Bagac. Each campus offers distinct degree specializations—pick a branch below to see its exact focus and commute fare.',
    campuses: [
      {
        id: 'bpsu-balanga',
        name: 'Balanga & Capitol Main Campuses',
        shortName: 'Balanga (Main)',
        province: 'Bataan',
        location: 'Capitol Compound & Don Manuel Banzon Ave., Balanga City, Bataan',
        verificationStatus: 'Collected Program Listing',
        isMain: true,
        summary:
          'Main administrative and flagship campuses in Balanga City housing Engineering, Architecture, Computing/IT, Allied Health (Nursing, RadTech, Midwifery), Accountancy & Business, Criminology, Communication, and Psychology.',
      },
      {
        id: 'bpsu-dinalupihan',
        name: 'Dinalupihan Campus',
        shortName: 'Dinalupihan',
        province: 'Bataan',
        location: 'San Ramon, Dinalupihan, Bataan',
        verificationStatus: 'Collected Program Listing',
        summary:
          'Northern Bataan campus closest to MMDBCSI commuters via Layac/Dinalupihan. Known for Teacher Education (BEEd / BSEd), Liberal Arts & Sciences, and foundational Health/IT tracks—confirm current campus intake directly.',
      },
      {
        id: 'bpsu-orani',
        name: 'Orani Campus',
        shortName: 'Orani',
        province: 'Bataan',
        location: 'Bayani, Orani, Bataan',
        verificationStatus: 'Collected Program Listing',
        summary:
          'Northern-central Bataan campus specializing in Industrial Technology, Food Technology, Technology & Livelihood / Technical-Vocational Teacher Education (BTLEd / BTVTEd), and Fisheries/ICT.',
      },
      {
        id: 'bpsu-abucay',
        name: 'Abucay Campus',
        shortName: 'Abucay',
        province: 'Bataan',
        location: 'Bangkal, Abucay, Bataan',
        verificationStatus: 'Collected Program Listing',
        summary:
          'Agricultural and life-sciences campus situated right in Abucay near MMDBCSI, offering Agriculture, Agricultural & Biosystems Engineering, Environmental Science, Forestry, and Agribusiness pathways.',
      },
      {
        id: 'bpsu-bagac',
        name: 'Bagac Campus',
        shortName: 'Bagac',
        province: 'Bataan',
        location: 'Parang, Bagac, Bataan',
        verificationStatus: 'Collected Program Listing',
        summary:
          'Southwestern Bataan campus elevated via RA 11969, offering Hospitality & Tourism Management, Entrepreneurship, Biology, Education, and foundational Engineering/Allied Health tracks.',
      },
    ],
  },
  'pup-bataan': {
    id: 'pup-bataan',
    name: 'Polytechnic University of the Philippines – Mariveles, Bataan Campus',
    province: 'Bataan',
    sector: 'Public',
    location: 'AFAB, Mariveles, Bataan',
    websiteUrl: 'https://www.pup.edu.ph/about/campuses',
    websiteLabel: 'pup.edu.ph/about/campuses (Bataan campus listing)',
    contactInfo: {
      phone: '(+63 45) 935-7018 / (+63 45) 935-7019',
      email: 'bataan@pup.edu.ph',
      admissionsUrl: 'https://www.pup.edu.ph/iapply/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 Eligible) · Nominal or ₱0 standard miscellaneous fees for qualifiers',
    admissionsNotes:
      'Qualify through PUPCET / PUP iApply portal (pup.edu.ph/iapply) with Form 138 academic evaluation.',
    usefulInfo: [
      'Situated inside the Freeport Area of Bataan (AFAB), creating strong OJT and local factory/IT job links.',
      'Covered by RA 10931 Free Higher Education for eligible first-time undergraduate qualifiers.',
      'Direct campus lines: (+63 45) 935-7018 (Registrar) · (+63 45) 935-7019 (Director).',
    ],
    verificationStatus: 'Collected Program Listing',
    summary: 'Public state university campus in Mariveles offering BEEd, BSA, BSBA-HRM, BS Entrepreneurship, BSIE, BSIT, and diploma programs. Check the official campus page for the current list.',
  },
  trc: {
    id: 'trc',
    facebookUrl: 'https://www.facebook.com/Tdel.TRC1950',
    name: 'Tomas Del Rosario College',
    province: 'Bataan',
    sector: 'Private',
    location: 'Capitol Drive, San Jose, Balanga City, Bataan',
    websiteUrl: 'https://trc.edu.ph/programs',
    websiteLabel: 'trc.edu.ph/programs (official Programs page)',
    contactInfo: {
      phone: '(047) 237-3115',
      email: 'admin_tdel@trc.edu.ph',
      admissionsUrl: 'https://college.trc.edu.ph/',
    },
    tuitionEstimate:
      'Est. per-unit private assessment via Cashier · Loyalty & honor scholarships (up to 100% tuition discount)',
    admissionsNotes:
      'Online enrollment via college.trc.edu.ph; ask about valedictorian/salutatorian and academic honor grants.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official Programs page currently lists Bachelor of Elementary Education, BS Computer Science, BS Business Administration, and BS Accountancy. The college posted a separate New Program Offering announcement in March 2026, but the accessible public notice does not expose its title; the additional program must be confirmed with the registrar before adding it.',
  },
  'pwu-bataan': {
    id: 'pwu-bataan',
    name: "Philippine Women's University – CDCEC Bataan",
    province: 'Bataan',
    sector: 'Private',
    location: 'Balanga City (also serving Orani area), Bataan',
    websiteUrl: 'https://www.pwu.edu.ph/cdcec/bataan/',
    websiteLabel: 'pwu.edu.ph/cdcec/bataan',
    contactInfo: {
      phone: '(047) 823-5050 / 0917-545-9970',
      email: 'cdcec_bataan@pwu.edu.ph',
    },
    tuitionEstimate:
      'Est. ₱30,000 – ₱45,000 / semester (varies by course/trimester & unit load; Dragonpay & installments accepted)',
    admissionsNotes:
      'Registrar contact: mdgarcia@pwu.edu.ph · Offers ladderized TESDA NC II/III to CHED degree credit.',
    verificationStatus: 'Collected Program Listing',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'PWU-CDCEC TESDA Tech-Voc Wing (Balanga)',
      creditNotes:
        'Runs 2-year Associate in Computer Technology (ACT) and TESDA Cookery / Housekeeping / Bookkeeping NC II–III credentials that stack directly into BSHM, BSTM, BSBA, and BSIS.',
    },
    summary:
      'Private college in Bataan offering CHED degrees (BSHM, BSTM, BSOA, BSIS, ACT) alongside TESDA diploma and NC II/III technical programs.',
  },
  'letran-bataan': {
    id: 'letran-bataan',
    facebookUrl: 'https://www.facebook.com/csjlbataan',
    name: 'Colegio de San Juan de Letran – Bataan',
    province: 'Bataan',
    sector: 'Private',
    location: 'Dominican Ave., Abucay, Bataan',
    websiteUrl: 'https://www.letranbataan.edu.ph/',
    websiteLabel: 'letranbataan.edu.ph',
    contactInfo: {
      email: 'apr@letranbataan.edu.ph',
      admissionsUrl: 'https://www.letranbataan.edu.ph/',
    },
    tuitionEstimate:
      'Est. ₱1,516 – ₱1,740+ / unit (~₱27,000 – ₱75,000+ / sem incl. ~₱5,800 misc & lab fees by course)',
    admissionsNotes:
      'Right inside Abucay near MMDBCSI; finance/tuition inquiries: letranbataan-ar@letranbataan.edu.ph.',
    verificationStatus: 'Collected Program Listing',
    summary:
      'Private Catholic institution located in Abucay, Bataan offering BA Communication, BS Psychology, Education, BSA, BSBA, BSEE, BSECE, BSIT, and Hospitality Management.',
  },
  bhmc: {
    id: 'bhmc',
    name: 'Bataan Heroes College (formerly Bataan Heroes Memorial College)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Roman Superhighway, Balanga City, Bataan',
    websiteUrl: 'https://heroes1979.edu.ph/',
    websiteLabel: 'heroes1979.edu.ph',
    contactInfo: {
      phone: '(047) 237-2383 / 0967-018-1406',
      email: 'info@heroes1979.edu.ph',
    },
    tuitionEstimate:
      'Est. ₱23,000 – ₱26,000+ / semester (engineering installment reference; ask assessment@heroes1979.edu.ph)',
    admissionsNotes:
      'Installment plans available (e.g., low initial down payment + installment blocks); confirm course list first.',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Listed in CHED Region III records. Its official domain currently loads only minimal/template content rather than a usable current program catalogue, so course titles, active campus offerings, and admissions must be confirmed directly with the college before being treated as verified.',
  },
  microcity: {
    id: 'microcity',
    name: 'Microcity College of Business and Technology, Inc.',
    province: 'Bataan',
    sector: 'Private',
    location: 'Narra St., Tenejero, Balanga City, Bataan',
    websiteUrl: null,
    websiteLabel: 'No current official website confirmed',
    contactInfo: {
      phone: '0946-640-8333',
    },
    tuitionEstimate:
      'Private Tuition · Confirm current per-semester fees directly with Balanga campus (0946-640-8333)',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Listed in the CHED Region III Program Registry with four registered program entries. The Balanga City business directory lists Narra St., Tenejero and contact details; individual active course names and an official website still need direct confirmation.',
  },
  aclc: {
    id: 'aclc',
    name: 'ACLC College (Bataan & Pampanga Campuses)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Balanga City (Bataan), Mabalacat & Apalit (Pampanga)',
    websiteUrl: 'https://www.aclc.edu.ph/',
    websiteLabel: 'aclc.edu.ph (AMA Education System)',
    verificationStatus: 'Collected Program Listing',
    summary:
      'AMA Education System member operating branches in Balanga (Bataan), Dau/Mabalacat (Pampanga), and Apalit (Pampanga) focused on computing, IT, interactive media/animation, and TESDA NC qualifications. Confirm exact degree availability per branch.',
    campuses: [
      {
        id: 'aclc-balanga',
        name: 'ACLC College of Balanga (Bataan)',
        shortName: 'Balanga',
        province: 'Bataan',
        location: 'Balanga City, Bataan',
        verificationStatus: 'Collected Program Listing',
        isMain: true,
        summary:
          'Primary Bataan branch focused on BS Computer Science, computing/IT degrees, and TESDA CSS NC II & Visual Graphic Design NC III credentials.',
      },
      {
        id: 'aclc-mabalacat',
        name: 'ACLC College of Mabalacat (Dau, Pampanga)',
        shortName: 'Mabalacat',
        province: 'Pampanga',
        location: 'Dau, Mabalacat City, Pampanga',
        websiteLabel: 'aclc.edu.ph (Mabalacat campus details to confirm)',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'CHED Region III lists five registered program entries for ACLC College of Mabalacat; confirm exact campus-specific degree titles and intake directly.',
      },
      {
        id: 'aclc-apalit',
        name: 'ACLC College – Apalit (Pampanga)',
        shortName: 'Apalit',
        province: 'Pampanga',
        location: 'Sulipan, Apalit, Pampanga',
        verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
        summary:
          'Southern Pampanga branch associated with ICT, computer systems design/programming, and networking programs; confirm current CHED degree intake directly with the Apalit campus.',
      },
    ],
  },
  'ama-sti-bataan': {
    id: 'ama-sti-bataan',
    name: 'AMA Computer Learning Center of Balanga (Historical Listing)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Formerly listed at 2F Reyes-Rodil Bldg., J.P. Rizal St., Poblacion, Balanga City, Bataan',
    websiteUrl: null,
    websiteLabel: 'Historical college listing only; no current official college program page verified',
    verificationStatus: 'Reported Closed / Unverified',
    summary: 'An older CHED memorandum lists AMA Computer Learning Center of Balanga. Current campus operation and any active degree offerings have not been confirmed. STI’s official campus directory lists Angeles and San Fernando in Pampanga, but not Balanga.',
  },
  apcas: {
    id: 'apcas',
    name: 'Asia Pacific College of Advanced Studies (APCAS)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Ibayo, Balanga City, Bataan',
    websiteUrl: 'https://www.apcas.education/',
    websiteLabel: 'apcas.education (official site currently displays a coming-soon page)',
    contactInfo: {
      phone: '(047) 237-4438 / 0917-241-6594',
      email: 'admission@apcas.ph.education',
    },
    tuitionEstimate:
      'Private Tuition · Request current semester fee breakdown via admission@apcas.ph.education',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists 21 registered program entries for APCAS. Its official website currently displays a coming-soon page rather than a usable course catalogue, so the exact active degree titles, campus availability, and current intake must be confirmed directly before treating individual course matches as verified.',
  },
  eastwoods: {
    id: 'eastwoods',
    name: 'Eastwoods Colleges (Balanga & Dinalupihan, Bataan)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Balanga City & Dinalupihan, Bataan',
    websiteUrl: 'https://epcst.edu.ph/',
    websiteLabel: 'epcst.edu.ph (official site; verify campus prospectus)',
    contactInfo: {
      phone: '(047) 237-4334 / (047) 791-2791',
    },
    tuitionEstimate:
      'Est. ₱15,000+ / semester base estimate (varies by degree, computer/hospitality labs & branch)',
    admissionsNotes:
      'Balanga campus on A.H. Banzon St. & Dinalupihan branch; supports CHED degrees and TESDA NC II/III tracks.',
    verificationStatus: 'CHED Region III Registry Listed',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'Eastwoods TESDA TVET & Assessment Centers',
      creditNotes:
        'Houses CHED college degrees alongside TESDA CSS NC II, Visual Graphic Design NC III, and Hospitality TVET tracks for continuous diploma-to-degree progression.',
    },
    summary:
      'CHED Region III lists two Eastwoods institutions in Bataan (Eastwoods Professional College of Science and Technology in Balanga/Bataan and Eastwoods College of Science and Technology in Dinalupihan) alongside TESDA assessment and NC II/III credentials. Confirm active college degree titles directly with each campus.',
    campuses: [
      {
        id: 'eastwoods-balanga',
        name: 'Eastwoods Professional College — Balanga Campus',
        shortName: 'Balanga',
        province: 'Bataan',
        location: 'Balanga City, Bataan (confirm exact street address with campus)',
        websiteUrl: 'https://epcst.edu.ph/',
        websiteLabel: 'epcst.edu.ph',
        verificationStatus: 'CHED Region III Registry Listed',
        isMain: true,
        summary:
          'CHED Region III lists seven registered program entries for Eastwoods Professional College of Science and Technology alongside active TESDA CSS NC II, Bread & Pastry, FBS, Housekeeping, and Visual Graphic Design programs.',
      },
      {
        id: 'eastwoods-dinalupihan',
        name: 'Eastwoods College of Science & Technology — Dinalupihan',
        shortName: 'Dinalupihan',
        province: 'Bataan',
        location: 'Dinalupihan, Bataan (confirm exact campus street address directly)',
        websiteUrl: null,
        websiteLabel: 'No separate official college website confirmed',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Separate northern Bataan entry in Dinalupihan (CHED Region III lists five registered entries; PEAC directory lists Dinalupihan campus). Also hosts TESDA tech-voc offerings—confirm active degree titles and schedules directly.',
      },
    ],
  },
  maap: {
    id: 'maap',
    name: 'Maritime Academy of Asia and the Pacific (MAAP)',
    province: 'Bataan',
    sector: 'Private',
    location: 'Kamaya Point, Mariveles, Bataan',
    websiteUrl: 'https://www.maap.edu.ph/',
    websiteLabel: 'maap.edu.ph',
    contactInfo: {
      phone: '(047) 237-3355 / 0917-533-8263',
      email: 'info@maap.edu.ph',
      admissionsUrl: 'http://app.maap.edu.ph:1234/maap-boa/register',
    },
    tuitionEstimate:
      'Full Cadet Scholarship Sponsorship Available (for qualified passers; confirm service & medical terms)',
    admissionsNotes:
      'Selective national entrance exam, neuro-psychological, medical/vision & interview screening.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'MAAP’s official Academics page lists BS Marine Transportation, BS Marine Engineering, and BS Marine Engineering and Electro-Technology. It is a specialized maritime academy with selective admissions; verify the latest intake requirements and program availability directly with the academy.',
  },
  'sjc-balanga': {
    id: 'sjc-balanga',
    name: "St. Joseph City School (Historical College Programs – Verify)",
    province: 'Bataan',
    sector: 'Private',
    location: 'Balanga City, Bataan',
    websiteUrl: null,
    websiteLabel: 'Historical college listing only; no current official college program page verified',
    verificationStatus: 'Reported Closed / Unverified',
    summary: 'Older records mention BEEd, BSEd, Psychology, Philosophy, and Social Work, but the current school page does not establish active college degree offerings. Do not treat these as confirmed current programs without direct confirmation.',
  },
  'unc-bataan': {
    id: 'unc-bataan',
    name: 'University of Nueva Caceres – Bataan',
    province: 'Bataan',
    sector: 'Private',
    location: 'Rizal St., Dinalupihan, Bataan',
    websiteUrl: 'https://uncbataan.edu.ph/',
    websiteLabel: 'uncbataan.edu.ph',
    verificationStatus: 'CHED Region III Registry Listed',
    summary:
      'CHED Region III lists this Bataan institution with six registered programme entries. The current programme titles and campus-level availability are not sufficiently confirmed in accessible official materials; contact the campus for its updated prospectus.',
  },
  'subic-montessori': {
    id: 'subic-montessori',
    name: 'College of Subic Montessori – Dinalupihan Campus',
    province: 'Bataan',
    sector: 'Private',
    location: 'National Road, Sta. Isabel, Dinalupihan, Bataan',
    websiteUrl: null,
    websiteLabel: 'No verified Bataan-campus website; csmsubicbay.edu.ph identifies the separate Subic Bay campus',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED records list a College of Subic Montessori campus in Dinalupihan, Bataan. The currently indexed csmsubicbay.edu.ph website identifies a separate campus in Subic Bay Freeport, so its link is not assigned to this Bataan entry.',
  },
  'dmmmsu-bataan': {
    id: 'dmmmsu-bataan',
    name: 'Don Mariano Marcos Memorial State University (No Verified Bataan Campus)',
    province: 'Bataan',
    sector: 'Public',
    location: 'No verified campus in Bataan (Main campuses in La Union)',
    websiteUrl: null,
    websiteLabel: 'No verified Bataan branch',
    verificationStatus: 'Reported Closed / Unverified',
    summary:
      'Fact-check note: DMMMSU is a state university based in La Union; it has no verified regular campus in Bataan. Do not list as an active Bataan school without CHED confirmation.',
  },

  // =========================================================================
  // PAMPANGA INSTITUTIONS
  // =========================================================================
  psu: {
    id: 'psu',
    facebookUrl: 'https://www.facebook.com/OfficeofAdmissions.PampangaStateU',
    name: 'Pampanga State University (formerly DHVSU)',
    province: 'Pampanga',
    sector: 'Public',
    location:
      'Bacolor (Main), Lubao, San Fernando, Mexico, Apalit, Porac, Sto. Tomas, Candaba & Floridablanca, Pampanga',
    websiteUrl: 'https://pampangastateu.edu.ph/',
    websiteLabel: 'pampangastateu.edu.ph',
    contactInfo: {
      phone: '(045) 649-8050 loc. 143 / 0921-215-1275',
      email: 'admissions@pampangastateu.edu.ph',
      admissionsUrl: 'https://pampangastateu.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 Eligible) · Standard school/lab fees waived or UniFAST-subsidized',
    admissionsNotes:
      'Requires PSU admission portal registration & Form 138 grade screening (avoid double applications).',
    usefulInfo: [
      'Formerly DHVSU (renamed RA 12148); operates 9 Pampanga campuses including Lubao & Floridablanca closest to Bataan commuters.',
      'Free undergraduate tuition under RA 10931; UniFAST/TES grants can help cover miscellaneous & living costs.',
      'Official Admissions FB: facebook.com/OfficeofAdmissions.PampangaStateU · General info: info@pampangastateu.edu.ph.',
    ],
    verificationStatus: 'Collected Program Listing',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'TESDA Region III Centers & Technical Diploma Tracks',
      creditNotes:
        'Pampanga State University offers Industrial Technology, BTVTEd, and Engineering/IT programs eligible for official registrar unit-evaluation under ladderized / ETEEAP guidelines.',
    },
    summary:
      'Officially renamed from Don Honorio Ventura State University (DHVSU) to Pampanga State University under Republic Act No. 12148 (April 2025). Operates 9 regular campuses across Pampanga—use the branch selector to check satellite campuses closer to Bataan (like Lubao or Floridablanca) and confirm degree availability per campus.',
    campuses: [
      {
        id: 'psu-bacolor',
        name: 'Main Campus (Cabambangan, Bacolor)',
        shortName: 'Bacolor (Main)',
        province: 'Pampanga',
        location: 'Cabambangan, Bacolor, Pampanga',
        verificationStatus: 'Collected Program Listing',
        isMain: true,
        summary:
          'Flagship university campus along JASA offering Engineering, Architecture, Computing/IT, Nursing, Accountancy, Business, Education, Hospitality, Criminology, and Social Sciences.',
      },
      {
        id: 'psu-lubao',
        name: 'Lubao Campus (Sta. Catalina)',
        shortName: 'Lubao',
        province: 'Pampanga',
        location: 'Lubao Diversion Road, Sta. Catalina, Lubao, Pampanga',
        verificationStatus: 'Official Program Page Verified',
        summary:
          'Closest major PSU campus for MMDBCSI and northern Bataan commuters via Layac & JASA. Official campus listings highlight BS Civil Engineering, Bachelor of Elementary Education, BSBA Marketing Management, BS Entrepreneurship, BS Information Technology, BS Psychology, and BS Tourism Management.',
      },
      {
        id: 'psu-san-fernando',
        name: 'City of San Fernando Campus',
        shortName: 'San Fernando',
        province: 'Pampanga',
        location: 'City of San Fernando, Pampanga',
        verificationStatus: 'Official Program Page Verified',
        summary:
          'Central Pampanga annex offering BSBA Marketing Management, BS Tourism Management, BS Information Technology, and public/legal governance pathways; verify current semester openings directly.',
      },
      {
        id: 'psu-mexico',
        name: 'Mexico Campus',
        shortName: 'Mexico',
        province: 'Pampanga',
        location: 'Mexico, Pampanga',
        verificationStatus: 'Collected Program Listing',
        summary:
          'Established extension campus north-east of San Fernando known for Teacher Education and selected undergraduate programs—confirm exact current degree intake with the campus.',
      },
      {
        id: 'psu-apalit',
        name: 'Apalit Campus',
        shortName: 'Apalit',
        province: 'Pampanga',
        location: 'Apalit, Pampanga',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Southern Pampanga campus serving Apalit and neighboring towns; verify current CHED degree offerings and admission slots directly with the campus.',
      },
      {
        id: 'psu-porac',
        name: 'Porac Campus',
        shortName: 'Porac',
        province: 'Pampanga',
        location: 'Porac, Pampanga',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Western-central Pampanga branch serving Porac and Angeles/Bacolor borders; confirm specific active undergraduate courses and intake directly.',
      },
      {
        id: 'psu-sto-tomas',
        name: 'Santo Tomas Campus',
        shortName: 'Sto. Tomas',
        province: 'Pampanga',
        location: 'Santo Tomas, Pampanga',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Pampanga satellite campus adjacent to San Fernando and Minalin; confirm active college courses directly with PSU admissions.',
      },
      {
        id: 'psu-candaba',
        name: 'Candaba Campus',
        shortName: 'Candaba',
        province: 'Pampanga',
        location: 'Candaba, Pampanga',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Eastern Pampanga campus serving Candaba and San Luis commuters; confirm active college courses and admission dates directly.',
      },
      {
        id: 'psu-floridablanca',
        name: 'Floridablanca Campus',
        shortName: 'Floridablanca',
        province: 'Pampanga',
        location: 'Floridablanca, Pampanga',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Newest western Pampanga satellite campus close to Basa Air Base and Dinalupihan; confirm initial active college degrees and enrollment schedules with the PSU Admissions Office.',
      },
    ],
  },
  psau: {
    id: 'psau',
    facebookUrl: 'https://www.facebook.com/PampangaStateAgriU',
    name: 'Pampanga State Agricultural University (PSAU)',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Magalang, Pampanga',
    websiteUrl: 'https://psau.edu.ph/',
    websiteLabel: 'psau.edu.ph (official colleges and program pages)',
    contactInfo: {
      email: 'admissionsoffice@psau.edu.ph',
      admissionsUrl: 'https://psau.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 Eligible) · Agri, VetMed & DOST-SEI scholarships available',
    admissionsNotes:
      'Requires PSAU Admission Test & Form 138 grade evaluation; general email: info@psau.edu.ph.',
    usefulInfo: [
      'Premier Central Luzon state agricultural university in Magalang housing Veterinary Medicine, Agriculture, Forestry & Engineering.',
      'Eligible under RA 10931 Free Higher Education plus DA-ACEF, CHED UniFAST, and DOST-SEI S&T grants.',
      'On-campus dorm/boarding guidance often available via Magalang student affairs.',
    ],
    verificationStatus: 'Official Program Page Verified',
    summary: 'PSAU’s official college pages list programs across agriculture and biosystems engineering, civil/computer/geodetic engineering, information technology, veterinary medicine, biology, mathematics, English Language Studies, Development Communication, animal and crop sciences, fisheries, agroforestry, forestry, business, economics, entrepreneurship, education, physical education, technology and livelihood education, food technology, and hospitality management. Individual department pages should be consulted for the exact current list and intake.',
  },
  mcc: {
    id: 'mcc',
    facebookUrl: 'https://www.facebook.com/TheOfficial.MCC',
    name: 'Mabalacat City College',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Mabalacat City, Pampanga',
    websiteUrl: 'https://mcc.edu.ph/',
    websiteLabel: 'mcc.edu.ph (official Programs page)',
    contactInfo: {
      email: 'guidance.services@mcc.edu.ph',
      admissionsUrl: 'https://mcc.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 & Mabalacat LGU Funded) · Local residency rules often apply',
    admissionsNotes:
      'Requires local college admission test, interview & residency proof; confirm non-resident slot policies.',
    usefulInfo: [
      'Public city college recognized under RA 10931 Free Higher Education.',
      'Check Mabalacat residency/voter documentation requirements before applying.',
      'Ladderized pathways connect TESDA/diploma skills into BSIT, Hospitality, Tourism & Accounting.',
    ],
    verificationStatus: 'Official Program Page Verified',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'Pampanga TVET Providers & Local Hospitality/IT Partners',
      creditNotes:
        'Supports competency-aligned progression across BSIT, BSHM, BSTM, Customs Administration, and Accounting; consult the MCC Registrar for TESDA NC II/III crediting policies.',
    },
    summary: 'CHED Region III lists 21 registered program entries. MCC’s official Programs page currently names BS Information Technology, BS Tourism Management, BS Hospitality Management, BS Accountancy, BS Customs Administration, BS Entrepreneurship, BS Management Accounting, BS Office Administration, and Methods of Teaching. The site does not list a BS Biology or Criminology program; campus offerings and intake should still be reconfirmed with the registrar.',
  },
  cca: {
    id: 'cca',
    facebookUrl: 'https://www.facebook.com/CityCollegeOfAngeles',
    name: 'City College of Angeles',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Angeles City, Pampanga',
    websiteUrl: 'https://www.cca.edu.ph/',
    websiteLabel: 'cca.edu.ph',
    contactInfo: {
      email: 'registrar@cca.edu.ph',
      admissionsUrl: 'https://www.cca.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 & Angeles City Subsidy) · Prioritizes Angeles City residents',
    admissionsNotes:
      'Requires CCA entrance exam & Angeles City residency/voter proof; Office of President: op@cca.edu.ph.',
    usefulInfo: [
      'Local public city college covered by RA 10931 Free Higher Education & Angeles City subsidy.',
      'Bonafide Angeles City residents typically hold admission priority—confirm non-resident policy directly.',
      'Houses specialized programs including BSCS, BSIS, BLIS, BSA, Tourism & Psychology.',
    ],
    verificationStatus: 'Collected Program Listing',
    summary:
      'Local public city college in Angeles City offering BSA, BSAIS, BS Entrepreneurship, BS Tourism Management, BSCS, BSIS, BLIS, ACT, BS Psychology, BA ELS, and Performing Arts.',
  },
  ccsfp: {
    id: 'ccsfp',
    facebookUrl: 'https://www.facebook.com/CCSFPOfficial',
    name: 'City College of San Fernando Pampanga',
    province: 'Pampanga',
    sector: 'Public',
    location: 'City of San Fernando, Pampanga',
    websiteUrl: 'https://citycollegeofsanfernando.edu.ph/',
    websiteLabel: 'citycollegeofsanfernando.edu.ph',
    contactInfo: {
      email: 'info@citycollegeofsanfernando.edu.ph',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 & San Fernando LGU Support) · Local residency rules apply',
    admissionsNotes:
      'San Fernando residency proof & entrance screening required; registrar: ccsfpregistrar2009@gmail.com.',
    usefulInfo: [
      'Public city college supported by San Fernando City LGU and RA 10931 Free Higher Education.',
      'Verify San Fernando barangay residency rules and annual admission schedule.',
    ],
    verificationStatus: 'Collected Program Listing',
    summary:
      'Local city college in San Fernando offering BS in Business Administration, BS Entrepreneurship, IT, and teacher education.',
  },
  auf: {
    id: 'auf',
    facebookUrl: 'https://www.facebook.com/aufconnect',
    name: 'Angeles University Foundation (AUF)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'MacArthur Hwy, Angeles City, Pampanga',
    websiteUrl: 'https://www.auf.edu.ph/home/articles.php?article=31',
    websiteLabel: 'auf.edu.ph (official Academic Programs list)',
    contactInfo: {
      phone: '(045) 625-2888',
      email: 'admissions@auf.edu.ph',
      admissionsUrl: 'https://www.auf.edu.ph/',
    },
    tuitionEstimate:
      'Est. ₱40,000+ / semester (Business/IT/Arts) · ₱50,000 – ₱70,000+ / sem (Nursing & Allied Health labs)',
    admissionsNotes:
      'Apply online via MyAU Student Portal; offers entrance academic honors scholarships & CHED/DOST tie-ins.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'AUF’s official Academic Programs page lists allied medical programs (Medical Technology, Occupational Therapy, Pharmacy, Radiologic Technology, Physical Therapy), Biology and Psychology, Communication, Accountancy, Management Accounting, Business Administration, Hospitality and Tourism Management, Computer Science, Information Technology, Multimedia Arts, Criminology, Architecture, Civil/Computer/Electronics Engineering, Nursing, Elementary and Secondary Education, Human Biology, and graduate/professional programs. Course matches are restricted to published program titles and majors.',
  },
  hau: {
    id: 'hau',
    facebookUrl: 'https://www.facebook.com/holyangel1933',
    name: 'Holy Angel University (HAU)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Sto. Rosario St., Angeles City, Pampanga',
    websiteUrl: 'https://www.hau.edu.ph/',
    websiteLabel: 'hau.edu.ph',
    contactInfo: {
      email: 'admissions@hau.edu.ph',
      admissionsUrl: 'https://www.hau.edu.ph/',
    },
    tuitionEstimate:
      'Est. ₱30,000 – ₱45,000+ / semester (standard undergrad) · Higher for Engineering, Aviation & Nursing labs',
    admissionsNotes:
      'Requires HAU College Entrance Test; finance inquiries: acofinance@hau.edu.ph.',
    verificationStatus: 'Collected Program Listing',
    summary:
      'Private university in Angeles City offering allied health, computing (incl. BS Cybersecurity), forensics (BS Forensic Science), engineering (incl. Chemical & Aeronautical), accountancy, business, HUMSS, and hospitality.',
  },
  olfu: {
    id: 'olfu',
    name: 'Our Lady of Fatima University (OLFU) – Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'MacArthur Highway, Dela Paz Norte, City of San Fernando, Pampanga',
    websiteUrl: 'https://fatima.edu.ph/our-lady-of-fatima-university-pampanga/',
    websiteLabel: 'fatima.edu.ph/our-lady-of-fatima-university-pampanga (official Pampanga campus program list)',
    tuitionEstimate:
      'Est. ₱22,000+ / semester starting rate (higher for Nursing, MedLabSci, Pharmacy & Physical Therapy)',
    admissionsNotes:
      'San Fernando Pampanga branch; initial enrollment down payment starts around ₱1,500.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official Pampanga campus page lists BS Nursing, BS Medical Laboratory Science, BS Pharmacy, BS Physical Therapy, BS Psychology, BS Environmental Science, AB Communication, BS Accountancy, BS Accounting Information System, BSBA, BS International Hospitality Management, BS Culinary Management, BS International Tourism Management, BS Information Technology, BSEd (English, Filipino, and Science majors), BS Criminology, and BS Civil Engineering. Degree offerings shown only on the university-wide menu are not automatically treated as Pampanga-campus offerings.',
  },
  neu: {
    id: 'neu',
    name: 'New Era University – Pampanga Campus',
    province: 'Pampanga',
    sector: 'Private',
    location: 'City of San Fernando / Pampanga Campus',
    websiteUrl: 'https://neu.edu.ph/main/campus/pampanga',
    websiteLabel: 'neu.edu.ph/main/campus/pampanga',
    tuitionEstimate:
      'Est. Private Non-Sectarian Tuition · Confirm current Pampanga branch schedule of fees on neu.edu.ph',
    verificationStatus: 'Collected Program Listing',
    summary: 'Private university branch in San Fernando. Its official campus page lists BS Psychology, BS Accountancy, BSBA majors, and BS Information Systems; verify the current branch-level program list before applying.',
  },
  ua: {
    id: 'ua',
    facebookUrl: 'https://www.facebook.com/universityofdassumption',
    name: 'University of the Assumption',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Unisite Subd., Del Pilar, City of San Fernando, Pampanga',
    websiteUrl: 'https://web.ua.edu.ph/',
    websiteLabel: 'web.ua.edu.ph',
    contactInfo: {
      phone: '(045) 961-3617',
    },
    tuitionEstimate:
      'Est. ₱1,056+ / unit + misc/lab fees (~₱24,000 – ₱38,000+ / sem typical depending on course)',
    admissionsNotes:
      'Guidance & Admissions Office (Ryan Bldg. Rm 102); Catholic/academic entrance scholarships available.',
    verificationStatus: 'Collected Program Listing',
    summary: 'Private Catholic university in San Fernando. Its official website provides current academic programs, admissions, and campus information.',
  },
  hcc: {
    id: 'hcc',
    name: 'Holy Cross College – Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Sta. Lucia, Santa Ana, Pampanga',
    websiteUrl: 'https://holycrosscollegepampanga.edu.ph/',
    websiteLabel: 'holycrosscollegepampanga.edu.ph',
    contactInfo: {
      email: 'info@holycrosscollegepampanga.edu.ph',
      admissionsUrl: 'http://hcconlineregistration.holycrosscollegepampanga.edu.ph/',
    },
    tuitionEstimate:
      'Private Provincial Tuition (request exact assessment via registrar.office@holycrosscollegepampanga.edu.ph)',
    admissionsNotes:
      'Online registration portal live at hcconlineregistration.holycrosscollegepampanga.edu.ph.',
    verificationStatus: 'Collected Program Listing',
    summary:
      'Private college in Santa Ana, Pampanga offering computing/IT, civil/computer engineering, accountancy, business, tourism, and hospitality.',
  },
  gnc: {
    id: 'gnc',
    name: 'Guagua National Colleges',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Sta. Filomena, Guagua, Pampanga',
    websiteUrl: 'https://gnc.edu.ph/',
    websiteLabel: 'gnc.edu.ph (official school website)',
    contactInfo: {
      phone: '(045) 900-4473 / (045) 900-0341',
      email: 'info@gnc.edu.ph',
    },
    tuitionEstimate:
      'Publishes downloadable per-department tuition PDFs & installment options on gnc.edu.ph / registrar@gnc.edu.ph',
    admissionsNotes:
      'Registrar email: registrar@gnc.edu.ph; accessible along JASA from Bataan.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'CHED Region III lists 18 registered program entries. The school’s public website currently displays Bachelor of Science in Nursing, Medical Laboratory Science, Civil Engineering, Secondary and Elementary Education, Accountancy, Hospitality Management, and Tourism Management. Confirm the current prospectus and intake directly with the college.',
  },
  olmcc: {
    id: 'olmcc',
    name: 'College of Our Lady of Mt. Carmel',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Km. 78 MacArthur Hwy, City of San Fernando, Pampanga',
    websiteUrl: 'https://www.colmc.edu.ph/',
    websiteLabel: 'colmc.edu.ph',
    contactInfo: {
      phone: '0907-364-5969',
    },
    tuitionEstimate:
      'Private Allied-Health Tuition (includes clinical/lab fees for Nursing & Rehab tracks; request cashier quote)',
    admissionsNotes:
      'No entrance exam required; walk-in credential evaluation with Form 138 & Good Moral.',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Health-focused private college in San Fernando offering Medical Technology, Pharmacy, Radiologic & Respiratory Therapy, Nutrition and Dietetics, Nursing, and Midwifery.',
  },
  pri: {
    id: 'pri',
    name: 'PRI College of Sciences (Philippine Rehabilitation Institute Foundation)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'JASA, San Matias, Guagua, Pampanga',
    websiteUrl: 'https://pricolleges.ph/',
    websiteLabel: 'pricolleges.ph (official website; Pampanga campus and programs)',
    tuitionEstimate:
      'Private Allied-Health Tuition · Confirm current clinical/semester assessment directly on pricolleges.ph',
    verificationStatus: 'Collected Program Listing',
    summary:
      'Private allied-health institution in Guagua. The official programs page lists the Pampanga campus offerings as BS Physical Therapy, BS Nursing, BS Pharmacy, BS Medical Technology, and BS Radiologic Technology. Confirm which programs are accepting applicants for the current intake.',
  },
  'feu-pampanga': {
    id: 'feu-pampanga',
    facebookUrl: 'https://www.facebook.com/feupampanga',
    name: 'FEU Pampanga (Far Eastern University)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'MacArthur Highway, San Isidro, City of San Fernando, Pampanga',
    websiteUrl: 'https://feupampanga.edu.ph/tertiary-education-program/',
    websiteLabel: 'feupampanga.edu.ph/tertiary-education-program (official degree list)',
    contactInfo: {
      phone: '0917-126-6519',
      email: 'admission@feupampanga.edu.ph',
      admissionsUrl: 'https://feupampanga.edu.ph/',
    },
    tuitionEstimate:
      'Private University Tuition (varies by program & enrolled unit load; installment plans supported)',
    admissionsNotes:
      'Apply via FEU Pampanga admissions office; merit and academic scholarships available.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official campus degree page lists BS Accountancy, BS Criminal Justice Education (Criminology), BS Computer Engineering, BS Civil Engineering, BS Electronics Engineering, BS Psychology, and BS Tourism Management. The admissions FAQ also lists BS Business Administration and BS Hospitality Management as FEU Manila extension programs available through the Pampanga campus. Do not attribute unrelated FEU Manila degrees to this campus.',
  },
  spcf: {
    id: 'spcf',
    facebookUrl: 'https://www.facebook.com/spcfofficial',
    name: 'Systems Plus College Foundation',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Balibago, Angeles City, Pampanga',
    websiteUrl: 'https://www.spcf.edu.ph/',
    websiteLabel: 'spcf.edu.ph',
    contactInfo: {
      phone: '0919-069-2914',
      email: 'info@spcf.edu.ph',
      admissionsUrl: 'https://www.spcf.edu.ph/',
    },
    tuitionEstimate:
      'Private Tuition · Discounts for siblings, alumni & uniformed personnel (AFP/PNP/BFP/BJMP); ask Window 9 assessment',
    verificationStatus: 'Collected Program Listing',
    summary:
      'Private higher education institution in Angeles City offering computing/IT, hospitality, tourism, accountancy, business, and real estate management.',
  },
  sti: {
    id: 'sti',
    name: 'STI College (San Fernando & Angeles, Pampanga)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'City of San Fernando & Angeles City, Pampanga',
    websiteUrl: 'https://www.sti.edu/campuses/sanfernando',
    websiteLabel: 'sti.edu (official San Fernando & Angeles campus pages)',
    tuitionEstimate:
      'Est. ₱20,000 – ₱35,000+ / semester (varies by course, IT/kitchen lab fees & installment plan)',
    verificationStatus: 'Official Program Page Verified',
    summary:
      'Private network operating two verified tertiary campuses in Pampanga (San Fernando and Angeles City). Select a branch below to compare campus-specific college offerings and commute estimates. (STI does not list an active college branch in Balanga, Bataan.)',
    campuses: [
      {
        id: 'sti-san-fernando',
        name: 'STI College San Fernando',
        shortName: 'San Fernando',
        province: 'Pampanga',
        location: 'Jose Abad Santos Avenue, Dolores, City of San Fernando, Pampanga',
        websiteUrl: 'https://www.sti.edu/campuses/sanfernando',
        websiteLabel: 'sti.edu/campuses/sanfernando (official campus page)',
        contactInfo: {
          phone: '(045) 963-5126',
        },
        verificationStatus: 'Official Program Page Verified',
        isMain: true,
        summary:
          'Official campus page lists six tertiary programs: BS Information Technology, BS Computer Engineering, BS Business Administration, BS Hospitality Management, Bachelor of Multimedia Arts, and BS Tourism Management.',
      },
      {
        id: 'sti-angeles',
        name: 'STI College Angeles',
        shortName: 'Angeles City',
        province: 'Pampanga',
        location: 'MacArthur Highway, Balibago, Angeles City, Pampanga',
        websiteUrl: 'https://www.sti.edu/campuses-details.asp?campus_id=QU5H',
        websiteLabel: 'sti.edu/campuses-details.asp?campus_id=QU5H (official campus page)',
        contactInfo: {
          phone: '(045) 625-7667',
        },
        verificationStatus: 'Official Program Page Verified',
        summary:
          'Official campus page lists five tertiary programs: BS Information Technology, BS Business Administration, BS Hospitality Management, Bachelor of Multimedia Arts, and BS Tourism Management.',
      },
    ],
  },
  rcc: {
    id: 'rcc',
    facebookUrl: 'https://www.facebook.com/RCC1946',
    name: 'Republic Central Colleges',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Plaridel Street, Barangay Lourdes Sur, Angeles City, Pampanga',
    websiteUrl: 'https://www.facebook.com/RCC1946',
    websiteLabel: 'Official Facebook page (the college website currently shows suspicious injected links in its page output)',
    contactInfo: {
      phone: '(045) 405-0121',
    },
    tuitionEstimate:
      'Private Tuition · Academic honors (valedictorian/salutatorian up to 100%) & sibling discounts offered',
    verificationStatus: 'Official Program Page Verified',
    summary: 'CHED Region III lists 13 registered program entries. RCC’s 2026–2027 public admissions notice lists AB English Language, BEEd, BSEd majors in English, Filipino and Mathematics, BSA, BS Management Accounting, BSBA Marketing Management, BSHM, BSTM, BSIT, and BS Civil Engineering. The official website output also showed unrelated spam links, so this directory links to the college’s official Facebook page until the website is checked and cleaned.',
  },
  nu: {
    id: 'nu',
    name: 'National University – NU Clark (Pampanga)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'SM City Clark Complex, Mabalacat City, Pampanga',
    websiteUrl: 'https://www.nu.edu.ph/nu-clark',
    websiteLabel: 'nu.edu.ph/nu-clark (official campus program list)',
    contactInfo: {
      phone: '0919-081-4634',
      email: 'nuclarkadmissions@national-u.edu.ph',
      admissionsUrl: 'https://www.nu.edu.ph/nu-clark',
    },
    tuitionEstimate:
      'Private University Tuition · Request program-specific schedule of fees via nuclarkadmissions@national-u.edu.ph',
    admissionsNotes:
      'Located at SM City Clark Complex; academic & athletic scholarships available upon screening.',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official NU Clark campus page lists AB Political Science, AB Communication, BS Psychology, BS Medical Technology, BS Accountancy, BS Management Accounting, BSBA Marketing Management, BS Tourism Management, BS Architecture, BS Civil Engineering, BS Computer Engineering, and BS Information Technology with Web and Mobile Applications specialization.',
  },
  srcp: {
    id: 'srcp',
    name: 'Santa Rita College of Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'San Jose, Santa Rita, Pampanga',
    websiteUrl: 'https://srcadmission.com/',
    websiteLabel: 'srcadmission.com (official online admission portal; main website not confirmed)',
    verificationStatus: 'Collected Program Listing',
    summary:
      'CHED Region III lists five program entries. Its online admission portal lists BS Information Systems, BEEd, BSAIS, BSEd, and BS Entrepreneurship. Confirm current intake and program availability directly with the college.',
  },
  'st-thomas': {
    id: 'st-thomas',
    name: 'St. Thomas More College–Clark, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Clark Freeport Zone / Angeles City area, Pampanga',
    websiteUrl: 'https://stmc.edu.ph/',
    websiteLabel: 'stmc.edu.ph (official website and academics page)',
    verificationStatus: 'Collected Program Listing',
    summary:
      'CHED Region III lists St. Thomas More College–Clark with four registered program entries. Its public academics page currently identifies BS Accountancy, BS Customs Administration, and BS Entrepreneurship; confirm the fourth registry entry and current admission availability with the college.',
  },
  mtqc: {
    id: 'mtqc',
    name: 'Mary the Queen College',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Guagua / Bacolor area, Pampanga',
    websiteUrl: 'https://mtqc.net/',
    websiteLabel: 'mtqc.net',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Private college in Pampanga offering BS Hospitality Management, Business, Accountancy, Education, and IT.',
  },

  // =========================================================================
  // SUPPLEMENTAL PAMPANGA LEADS (Verify Before Publishing)
  // =========================================================================

  gcc: {
    id: 'gcc',
    name: 'Guagua Community College',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Guagua, Pampanga',
    websiteUrl: 'https://www.guagua.gov.ph/guagua-community-college/',
    websiteLabel: 'guagua.gov.ph/guagua-community-college',
    tuitionEstimate:
      'Public Community College · Confirm RA 10931 / Guagua municipal fee status directly',
    usefulInfo: [
      'Guagua municipal community college along JASA serving western Pampanga near Bataan.',
      'Check municipal residency guidelines and current RA 10931 UniFAST status directly.',
    ],
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Local community college listing Bachelor in Public Administration (BPA), Accountancy/AIS-related programs, and BS Entrepreneurship.',
  },
  'exact-asia': {
    id: 'exact-asia',
    name: 'Exact Colleges of Asia',
    province: 'Pampanga',
    sector: 'Private',
    location: 'JASA, Suclayin, Arayat, Pampanga',
    websiteUrl: 'https://exactcollegesofasia.com/',
    websiteLabel: 'exactcollegesofasia.com',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Private college in Arayat, Pampanga associated with Maritime, Criminology, Nursing, Information Systems, Business, and Education.',
  },
  laverdad: {
    id: 'laverdad',
    name: 'La Verdad Christian College, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'MacArthur Hwy, Sampaloc, Apalit, Pampanga',
    websiteUrl: 'https://laverdad.edu.ph/',
    websiteLabel: 'laverdad.edu.ph',
    contactInfo: {
      phone: '0947-999-8499',
      admissionsUrl: 'https://apalit.laverdad.edu.ph',
    },
    tuitionEstimate:
      'Full Scholarship Grant Model (₱0 tuition, free misc, books & uniforms for accepted qualifiers)',
    admissionsNotes:
      'Apply via apalit.laverdad.edu.ph; selective scholarship screening applies for non-tuition-paying slots.',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Private non-stock college in Apalit offering scholarship-supported degrees including BSIS, BSA, BSAIS, BA Broadcasting, and Social Work.',
  },
  'aist-central': {
    id: 'aist-central',
    name: 'Asian Institute of Science and Technology – Central',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Mabalacat, Pampanga',
    websiteUrl: null,
    websiteLabel: 'No official website verified; confirm contact details before referral',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Secondary directory lead in the Mabalacat area; current CHED degree authority and active status are not yet verified.',
  },
  clcst: {
    id: 'clcst',
    name: 'Central Luzon College of Science and Technology (CELTECH College) – Pampanga Campus',
    province: 'Pampanga',
    sector: 'Private',
    location: '2 B. Mendoza Street, Barangay Sto. Rosario, City of San Fernando, Pampanga',
    websiteUrl: 'https://sf.clcst.edu.ph/programs',
    websiteLabel: 'sf.clcst.edu.ph/programs (official Pampanga campus program list)',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official Pampanga campus page lists BS Criminology, BS Hospitality Management, BS Marine Transportation, and BS Information Technology. Do not assign the Olongapo campus’s BS Marine Engineering or BS Customs Administration to the Pampanga campus.',
  },
  'clark-cst': {
    id: 'clark-cst',
    name: 'Clark College of Science and Technology',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Dau, Mabalacat City, Pampanga',
    websiteUrl: null,
    websiteLabel: 'No standalone website (Mabalacat: (045) 624-0215)',
    contactInfo: {
      phone: '(045) 624-0215',
    },
    verificationStatus: 'CHED Region III Registry Listed',
    summary:
      'CHED Region III lists this Mabalacat institution with three registered programme entries. No standalone official website was verified; confirm its current address, contact details, exact degree titles, and admissions status directly.',
  },
  cds: {
    id: 'cds',
    name: 'Colegio de Sebastian – Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'City of San Fernando, Pampanga',
    websiteUrl: 'https://cds.edu.ph/',
    websiteLabel: 'cds.edu.ph',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary: 'Private college in San Fernando; confirm current degree offerings directly.',
  },
  'divine-grace': {
    id: 'divine-grace',
    name: 'Divine Grace Colleges of Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Mabalacat, Pampanga',
    websiteUrl: null,
    websiteLabel: 'No official website verified; confirm contact details before referral',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists five registered program entries. The exact active degree titles, campus address, contact details, and admissions status were not confirmed from a current official school website; contact the college before relying on a course listing.',
  },
  fdsa: {
    id: 'fdsa',
    name: 'FDSA Aviation College of Science and Technology',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Clark / Mabalacat, Pampanga',
    websiteUrl: 'https://www.fdsaaviationcollege.com/',
    websiteLabel: 'fdsaaviationcollege.com',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Aviation and aeronautical technology/training institution; verify current program names and accreditation.',
  },
  jocson: {
    id: 'jocson',
    name: 'Jocson College',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Angeles City, Pampanga',
    websiteUrl: 'https://jocsoncollege.edu.ph/',
    websiteLabel: 'jocsoncollege.edu.ph',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Private college in Angeles City associated with hospitality, criminology, education, business, and commerce.',
  },
  jcfc: {
    id: 'jcfc',
    name: 'Jose C. Feliciano College Foundation, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Dau Expressway, Dau, Mabalacat City, Pampanga',
    websiteUrl: 'https://josecfelicianocollege.com/',
    websiteLabel: 'josecfelicianocollege.com (official College Degrees and Admissions pages)',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official website identifies the college as CHED- and TESDA-recognised and advertises A.Y. 2026–2027 admissions. Its current college list includes BS Marine Transportation, BS Criminology, BS Accountancy, BS Accounting Technology, BS Tourism (Travel Management), BSBA Marketing Management, BS Hotel and Restaurant Management, BSEd English and TLE, and a two-year Midwifery program. The Midwifery offering is not a bachelor’s degree.',
  },

  'lpu-angeles': {
    id: 'lpu-angeles',
    name: 'Lyceum of the Philippines (No Verified Pampanga Campus)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'No verified Angeles City / Pampanga branch',
    websiteUrl: null,
    websiteLabel: 'No Pampanga campus verified (lpu.edu.ph)',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Fact-check warning: Official LPU campuses are in Manila, Batangas, Laguna, Cavite, Makati, and Davao—no LPU campus is verified in Angeles City or Pampanga.',
  },
  'slc-pampanga': {
    id: 'slc-pampanga',
    name: 'St. Louis College (No Verified Pampanga Campus)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'No verified Lubao / Pampanga branch',
    websiteUrl: null,
    websiteLabel: 'No Pampanga campus verified',
    verificationStatus: 'Supplemental Lead (Verify Before Publishing)',
    summary:
      'Fact-check warning: Official Saint Louis College campuses are in San Fernando (La Union) and Valenzuela—there is no verified branch in Lubao, Pampanga.',
  },
  'csl-angeles': {
    id: 'csl-angeles',
    name: 'Colegio de San Lorenzo (Angeles City)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Angeles City, Pampanga',
    websiteUrl: null,
    websiteLabel: '[Reported Closed]',
    verificationStatus: 'Reported Closed / Unverified',
    summary:
      'Reported closed in CHED-related news coverage; do not present as an active college without direct CHED confirmation.',
  },
  'unc-pampanga': {
    id: 'unc-pampanga',
    name: 'University of Nueva Caceres – Pampanga',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Pampanga',
    websiteUrl: null,
    websiteLabel: '[Reported Defunct / Closed]',
    verificationStatus: 'Reported Closed / Unverified',
    summary:
      'Pampanga branch reported defunct/closed; do not include as an active Pampanga institution unless CHED records establish otherwise.',
  },

  // =========================================================================
  // ADDITIONAL CHED-REGISTERED / OFFICIALLY VERIFIED INSTITUTIONS
  // =========================================================================
  'limay-polytechnic': {
    id: 'limay-polytechnic',
    name: 'Limay Polytechnic College',
    province: 'Bataan',
    sector: 'Public',
    location: 'Limay, Bataan',
    websiteUrl: 'https://lpcbataan.com/programs-offered',
    websiteLabel: 'lpcbataan.com/programs-offered (official current programs)',
    contactInfo: {
      phone: '(083) 228-9722',
      email: 'Admission@limaylpc.com',
    },
    tuitionEstimate:
      'Public Local College · Confirm RA 10931 / Limay municipal tuition subsidy directly',
    admissionsNotes:
      'Verify active BEEd, BSEd, BSA & BSBA slots (IT/CS remain marked on-process on official site).',
    usefulInfo: [
      'Municipal public college in Limay offering BEEd, BSEd, BS Accountancy, and BS Business Administration.',
      'Check RA 10931 institutional status and Limay residency rules with Admission@limaylpc.com.',
    ],
    verificationStatus: 'Official Program Page Verified',
    summary: 'The current official Programs Offered page lists BEEd, BSEd, BS Accountancy, and BS Business Administration. It labels BS Information Technology and BS Computer Science as programs on process, so they are not counted as active offerings in this directory.',
  },
  'pampanga-colleges': {
    id: 'pampanga-colleges',
    name: 'Pampanga Colleges, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Macabebe, Pampanga',
    websiteUrl: 'https://www.pampangacolleges.edu.ph/',
    websiteLabel: 'pampangacolleges.edu.ph (official website)',
    tuitionEstimate:
      'Community-budget Private Tuition · Request current per-unit breakdown from Macabebe registrar',
    verificationStatus: 'Collected Program Listing',
    summary: 'The official website identifies the institution in Macabebe and lists Bachelor’s degrees in Business Administration, Elementary Education, and Secondary Education. CHED Region III lists four registered program entries.',
  },
  'st-nicolas': {
    id: 'st-nicolas',
    name: 'St. Nicolas College of Business and Technology, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Jose Abad Santos Avenue, Dolores, City of San Fernando, Pampanga',
    websiteUrl: 'https://snc.edu.ph/',
    websiteLabel: 'snc.edu.ph (official Courses page)',
    verificationStatus: 'Official Program Page Verified',
    summary: 'CHED Region III lists nine registered program entries. The official Courses page names BSBA majors in Marketing and Financial Management, BS Hospitality Management, BS Tourism Management, BS Criminology, BS Computer Engineering, BS Information Technology, BS Computer Science, and Associate in Computer Technology. Its TESDA diploma and NC II offerings are separate from the CHED degree list.',
  },
  'saint-marys-angels': {
    id: 'saint-marys-angels',
    name: 'Saint Mary’s Angels College of Pampanga, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Jose Abad Santos Avenue, San Pedro, Santa Ana, Pampanga 2021',
    websiteUrl: 'https://smacpcollege.ph/',
    websiteLabel: 'smacpcollege.ph (official website and contact page)',
    contactInfo: {
      phone: '0917 708 3425',
      email: 'info@smacpcollege.ph',
    },
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists 13 registered program entries. The college website confirms its Santa Ana campus, college department, and current enrollment information, but its publicly accessible pages do not expose a complete current degree list. Contact info@smacpcollege.ph or 0917 708 3425 for the latest prospectus and campus-specific offerings.',
  },
  'west-central': {
    id: 'west-central',
    name: 'West Central College of Arts and Science, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Pampanga (confirm current campus address with the college)',
    websiteUrl: 'https://westcentralcollege.edu.ph/',
    websiteLabel: 'westcentralcollege.edu.ph (official website)',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Listed in the CHED Region III Program Registry with two registered program entries. Its public website does not publish enough detail to confirm the exact current degree titles; confirm the latest program list and location directly.',
  },
  'most-holy-trinity': {
    id: 'most-holy-trinity',
    name: 'College of Most Holy Trinity Catholic Foundation, Inc.',
    province: 'Bataan',
    sector: 'Private',
    location: 'Bataan (confirm current campus address directly)',
    websiteUrl: null,
    websiteLabel: 'No official website confirmed',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Appears in the CHED Region III Program Registry with one registered program entry. The current address, contact details, program title, and admissions information are not confirmed in this directory.',
  },
  'virgen-milagrosa': {
    id: 'virgen-milagrosa',
    name: 'Virgen Milagrosa Del Rosario College Seminary',
    province: 'Bataan',
    sector: 'Private',
    location: 'Bataan (confirm current campus address directly)',
    websiteUrl: null,
    websiteLabel: 'No official website confirmed',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Appears in the CHED Region III Program Registry with one registered program entry. Confirm the institution’s current location, program details, eligibility, and admissions directly before including it in a student shortlist.',
  },
  'st-mutien': {
    id: 'st-mutien',
    name: 'St. Mutien College',
    province: 'Pampanga',
    sector: 'Private',
    location: 'CDY Memorial Campus, MacArthur Highway, Dau, Mabalacat City, Pampanga 2010',
    websiteUrl: 'https://www.stm.edu.ph/',
    websiteLabel: 'stm.edu.ph (official current offerings page)',
    verificationStatus: 'Official Program Page Verified',
    summary: 'The official current website lists BS Business Administration with Marketing, Human Resource, and Financial Management majors, and BS Hospitality Management. Other innovation and professional training initiatives are not treated as separate CHED bachelor’s degrees.',
  },
  'miriam-alviera': {
    id: 'miriam-alviera',
    name: 'Miriam College – MC Alviera Campus',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Barangay Dolores, Alviera, Porac, Pampanga',
    websiteUrl: 'https://mc.edu.ph/alviera/programs/higher-education/',
    websiteLabel: 'mc.edu.ph/alviera/programs/higher-education (official current degree list)',
    contactInfo: {
      email: 'admissions.alviera@mc.edu.ph',
    },
    verificationStatus: 'Official Program Page Verified',
    summary: 'Miriam College’s official MC Alviera Higher Education page lists Bachelor of Early Childhood Education, Bachelor of Science in Entrepreneurship and Innovation, and Bachelor of Arts in Psychology. Its international stream also publishes several Miriam–Camosun pathways; those are not mixed into the local degree list here. Contact admissions.alviera@mc.edu.ph for the current intake and detailed requirements.',
  },
  'naap-basa': {
    id: 'naap-basa',
    name: 'National Aviation Academy of the Philippines (NAAP – Pampanga)',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Basa Air Base & Palmayo Extension, Floridablanca, Pampanga',
    websiteUrl: 'https://naap.edu.ph/campuses/',
    websiteLabel: 'naap.edu.ph/campuses (official campus and program list)',
    contactInfo: {
      email: 'admission.bab@naap.edu.ph',
      admissionsUrl: 'https://philsca-b.pinnacle.com.ph/aims/applicants/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 Eligible for Maintenance/Avionics) · Flight-hour pilot tracks carry separate fees',
    admissionsNotes:
      'Apply online via Basa Air Base AIMS portal (philsca-b.pinnacle.com.ph/aims/applicants) + NAAP Admission Test.',
    usefulInfo: [
      'Formerly PhilSCA, renamed NAAP under RA 12255 in 2025.',
      'Qualified undergrads in Aircraft Maintenance & Avionics engineering tracks enjoy RA 10931 free academic tuition (minor misc fees apply).',
      'Separate flight-hour pilot programs (not listed at Basa) incur substantial simulator/aircraft fees outside RA 10931.',
    ],
    verificationStatus: 'Official Program Page Verified',
    summary:
      'Formerly Philippine State College of Aeronautics (PhilSCA), renamed National Aviation Academy of the Philippines under Republic Act No. 12255 in 2025. Operates at Basa Air Base with an extension campus in Palmayo, Floridablanca.',
    campuses: [
      {
        id: 'naap-basa-main',
        name: 'Basa Air Base Campus (Floridablanca)',
        shortName: 'Basa Air Base',
        province: 'Pampanga',
        location: 'Basa Air Base, Floridablanca, Pampanga',
        websiteUrl: 'https://naap.edu.ph/campuses/',
        websiteLabel: 'naap.edu.ph/campuses',
        verificationStatus: 'Official Program Page Verified',
        isMain: true,
        summary:
          'Official campus page lists Associate in Aircraft Maintenance Technology, Associate in Aviation Electronics Technology, BS Aircraft Maintenance Technology, and BS Aviation Electronics Technology.',
      },
      {
        id: 'naap-palmayo',
        name: 'Palmayo Extension Campus (Floridablanca)',
        shortName: 'Palmayo Ext.',
        province: 'Pampanga',
        location: 'Brgy. Palmayo, Floridablanca, Pampanga',
        websiteUrl: 'https://naap.edu.ph/campuses/',
        websiteLabel: 'naap.edu.ph/campuses',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'Floridablanca extension site near Basa Air Base; confirm directly which year levels, labs, and aviation programs hold classes at Palmayo Extension.',
      },
    ],
  },
  megabyte: {
    id: 'megabyte',
    name: 'Megabyte College Foundation, Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Purok 1, Mabical, Floridablanca, Pampanga (address from older CHED directory; reconfirm)',
    websiteUrl: null,
    websiteLabel: 'No current official website confirmed',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists five registered program entries. A 2022 CHED directory gives a Floridablanca address, but that contact/address information is dated and must be reconfirmed. Current degree titles, campus operation, and admissions details have not been confirmed.',
  },
  'saint-anthony-tech': {
    id: 'saint-anthony-tech',
    name: 'Saint Anthony College of Technology',
    province: 'Pampanga',
    sector: 'Private',
    location: 'MacArthur Highway, San Francisco, Mabalacat City, Pampanga (older school-directory address; reconfirm)',
    websiteUrl: null,
    websiteLabel: 'No current official college website confirmed',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists six registered program entries. An older DepEd school address directory identifies a San Francisco, Mabalacat location, but this is not proof of current college operations or active degree titles. Confirm the campus and current prospectus directly before relying on this entry.',
  },


  updepp: {
    id: 'updepp',
    name: 'University of the Philippines Diliman Extension Program in Pampanga (UPDEPP)',
    province: 'Pampanga',
    sector: 'Public',
    location: 'Ramon Magsaysay Highway Extension, Clark Freeport Zone, Pampanga',
    websiteUrl: 'https://upepp.upd.edu.ph/academics/undergraduate-programs/',
    websiteLabel: 'upepp.upd.edu.ph/academics/undergraduate-programs (official undergraduate programs)',
    contactInfo: {
      phone: '(045) 499-9970',
      email: 'epp.upd@up.edu.ph',
      admissionsUrl: 'https://upcat.up.edu.ph/',
    },
    tuitionEstimate:
      'Free Tuition (RA 10931 UP Free Higher Education) · SLAS monthly stipends for qualified families',
    admissionsNotes:
      'Requires passing UPCAT (apply ~1 year before college in Grade 11/early Grade 12) or UP transfer rules.',
    usefulInfo: [
      'Official UP Diliman extension campus inside Clark Freeport Zone with full UP diploma recognition.',
      'Free tuition & misc fees under RA 10931 + UP SLAS financial stipends for qualified students.',
      'Offers BS Business Management, BA Business Economics, and BA Applied Psychology.',
    ],
    verificationStatus: 'Official Program Page Verified',
    summary: 'UP Diliman’s official Pampanga extension campus. Its current undergraduate page lists BS Business Management, BA Business Economics, and BA Applied Psychology. Contact: epp.upd@up.edu.ph; (045) 499-9970. Do not confuse the Pampanga campus with UPDEPO in Olongapo, Zambales.',
  },
  'bataan-educational-institution': {
    id: 'bataan-educational-institution',
    name: 'Bataan Educational Institution',
    province: 'Bataan',
    sector: 'Private',
    location: 'Orani, Bataan (town-level location from the CHED HEI Directory)',
    websiteUrl: null,
    websiteLabel: 'No official website verified; CHED HEI Directory entry only',
    verificationStatus: 'CHED HEI Directory Listed',
    summary: 'A new entry in CHED’s Region III Higher Education Institution Directory, located in Orani, Bataan. It does not yet appear in the Region III Program Registry result used for this audit, and no official degree list or current admissions page has been confirmed. Do not attach specific college courses until the institution and its program authority are verified.',
  },
  'vision-academy': {
    id: 'vision-academy',
    name: 'Vision Academy (VA), Inc.',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Pampanga (exact campus address to confirm)',
    websiteUrl: null,
    websiteLabel: 'No official website verified',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Listed in the CHED Region III Program Registry with eight registered program entries. The exact current program titles, campus address, official contact channel, and admission status were not confirmed from a public institutional source; keep this as an institutional lead rather than assigning it to individual course offerings.',
  },
  'mother-good-counsel-seminary': {
    id: 'mother-good-counsel-seminary',
    name: 'Mother of Good Counsel Seminary',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Pampanga (exact campus address to confirm)',
    websiteUrl: null,
    websiteLabel: 'No official website verified',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'Listed in the CHED Region III Program Registry with three registered program entries. Its current degree titles, admissions eligibility, campus address, and public contact details have not been confirmed. Because this is a seminary, applicants should contact the institution directly to establish which programs are open to the general public.',
  },


  ama: {
    id: 'ama',
    name: 'AMA Computer College (Angeles & San Fernando, Pampanga)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Angeles City & City of San Fernando, Pampanga',
    websiteUrl: 'https://www.amaes.edu.ph/',
    websiteLabel: 'amaes.edu.ph (AMA Education System; confirm branch-specific offerings)',
    verificationStatus: 'CHED Region III Registry Listed',
    summary:
      'AMA Education System campuses in Pampanga registered with CHED Region III (Angeles City with 5 entries; San Fernando with 4 entries). Do not assume system-wide AMA University programs apply to every local branch without campus confirmation.',
    campuses: [
      {
        id: 'ama-angeles',
        name: 'AMA Computer College – Angeles City',
        shortName: 'Angeles City',
        province: 'Pampanga',
        location: 'Angeles City, Pampanga (confirm exact campus street address)',
        websiteUrl: 'https://www.amaes.edu.ph/',
        websiteLabel: 'amaes.edu.ph',
        verificationStatus: 'CHED Region III Registry Listed',
        isMain: true,
        summary:
          'CHED Region III lists five registered program entries for AMA Computer College–Angeles City; confirm exact active degree titles directly with the campus.',
      },
      {
        id: 'ama-san-fernando',
        name: 'AMA Computer College – San Fernando, Pampanga',
        shortName: 'San Fernando',
        province: 'Pampanga',
        location: 'City of San Fernando, Pampanga (confirm exact campus street address)',
        websiteUrl: 'https://www.amaes.edu.ph/',
        websiteLabel: 'amaes.edu.ph',
        verificationStatus: 'CHED Region III Registry Listed',
        summary:
          'CHED Region III lists four registered program entries for AMA Computer College–San Fernando; confirm exact active degree titles directly with the campus.',
      },
    ],
  },
  'higher-academia': {
    id: 'higher-academia',
    name: 'Higher Academia Inc. (FEU Pampanga partner entity)',
    province: 'Pampanga',
    sector: 'Private',
    location: 'Pampanga; associated with the FEU Pampanga partnership',
    websiteUrl: null,
    websiteLabel: 'No separate public institutional website verified; see FEU Pampanga',
    verificationStatus: 'CHED Region III Registry Listed',
    summary: 'CHED Region III lists seven registered program entries under Higher Academia Inc. FEU Pampanga’s official website identifies Higher Academia Inc. as the Unilab Education partner involved in launching FEU Pampanga. This record is retained for registry transparency only; students should use FEU Pampanga’s official admissions channel and should not count this as a separate campus.',
  },

};

/**
 * Maps legacy split/branch institution IDs to their unified institution + default branch ID
 * so existing URLs, saved shortlists, and TESDA cross-links remain 100% compatible.
 */
export const INSTITUTION_BRANCH_ALIASES: Record<
  string,
  { institutionId: string; branchId: string }
> = {
  // Unified system branches
  'sti-san-fernando': { institutionId: 'sti', branchId: 'sti-san-fernando' },
  'sti-angeles': { institutionId: 'sti', branchId: 'sti-angeles' },
  'aclc-balanga': { institutionId: 'aclc', branchId: 'aclc-balanga' },
  'aclc-mabalacat': { institutionId: 'aclc', branchId: 'aclc-mabalacat' },
  'aclc-apalit': { institutionId: 'aclc', branchId: 'aclc-apalit' },
  'ama-angeles': { institutionId: 'ama', branchId: 'ama-angeles' },
  'ama-san-fernando': { institutionId: 'ama', branchId: 'ama-san-fernando' },
  'eastwoods-balanga': { institutionId: 'eastwoods', branchId: 'eastwoods-balanga' },
  'eastwoods-college': { institutionId: 'eastwoods', branchId: 'eastwoods-dinalupihan' },
  'eastwoods-dinalupihan': { institutionId: 'eastwoods', branchId: 'eastwoods-dinalupihan' },
  // Direct BPSU branch IDs
  'bpsu-balanga': { institutionId: 'bpsu', branchId: 'bpsu-balanga' },
  'bpsu-dinalupihan': { institutionId: 'bpsu', branchId: 'bpsu-dinalupihan' },
  'bpsu-orani': { institutionId: 'bpsu', branchId: 'bpsu-orani' },
  'bpsu-abucay': { institutionId: 'bpsu', branchId: 'bpsu-abucay' },
  'bpsu-bagac': { institutionId: 'bpsu', branchId: 'bpsu-bagac' },
  // Direct PSU (DHVSU) branch IDs
  'psu-bacolor': { institutionId: 'psu', branchId: 'psu-bacolor' },
  'psu-lubao': { institutionId: 'psu', branchId: 'psu-lubao' },
  'psu-san-fernando': { institutionId: 'psu', branchId: 'psu-san-fernando' },
  'psu-mexico': { institutionId: 'psu', branchId: 'psu-mexico' },
  'psu-apalit': { institutionId: 'psu', branchId: 'psu-apalit' },
  'psu-porac': { institutionId: 'psu', branchId: 'psu-porac' },
  'psu-sto-tomas': { institutionId: 'psu', branchId: 'psu-sto-tomas' },
  'psu-candaba': { institutionId: 'psu', branchId: 'psu-candaba' },
  'psu-floridablanca': { institutionId: 'psu', branchId: 'psu-floridablanca' },
  // NAAP branch IDs
  'naap-basa-main': { institutionId: 'naap-basa', branchId: 'naap-basa-main' },
  'naap-palmayo': { institutionId: 'naap-basa', branchId: 'naap-palmayo' },
};

export function resolveInstitutionRef(
  rawInstitutionId: string,
  preferredBranchId?: string,
): { institution?: InstitutionProfile; branch?: CampusBranch } {
  const alias = INSTITUTION_BRANCH_ALIASES[rawInstitutionId];
  const institutionId = alias ? alias.institutionId : rawInstitutionId;
  const institution = INSTITUTIONS[institutionId];
  if (!institution) {
    return {};
  }

  const campuses = institution.campuses;
  if (!campuses || campuses.length === 0) {
    return { institution };
  }

  const targetBranchId = preferredBranchId ?? alias?.branchId;
  const matched =
    (targetBranchId ? campuses.find((c) => c.id === targetBranchId) : undefined) ??
    campuses.find((c) => c.isMain) ??
    campuses[0];

  return { institution, branch: matched };
}
