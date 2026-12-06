import type { LadderizedTrackInfo, Province, StrandId } from '../types/directory';

export interface TesdaCenter {
  id: string;
  name: string;
  shortName: string;
  province: Province;
  type:
    | 'TESDA Regional / Provincial Center'
    | 'TESDA-Supervised Vocational School'
    | 'TESDA-Accredited Private TVI';
  location: string;
  websiteUrl: string | null;
  websiteLabel: string;
  contactNote: string;
  summary: string;
  featuredPrograms: string[];
}

export interface TesdaQualification {
  id: string;
  title: string;
  level: 'NC I' | 'NC II' | 'NC III' | 'Diploma / PQF 5';
  sector: string;
  alignedTracks: StrandId[];
  durationHours: string;
  typicalDurationNote: string;
  summary: string;
  careerPaths: string[];
  centerIds: string[];
  eTesdaAvailable: boolean;
  assessmentNote: string;
  ladderizedTrack?: LadderizedTrackInfo;
}

export interface TesdaScholarshipInfo {
  id: string;
  code: string;
  fullName: string;
  benefitSummary: string;
  whoQualifies: string;
}

export const TESDA_OVERVIEW_NOTES = {
  ncGuide: [
    {
      level: 'NC I / NC II',
      title: 'Entry-to-Skilled National Certificate',
      description:
        'Hands-on qualification proving you can perform routine and specialized trade tasks (e.g., Cookery NC II, CSS NC II, EIM NC II, SMAW NC II). Recognized locally and for OFW/industry hiring.',
    },
    {
      level: 'NC III',
      title: 'Supervisory & Advanced Technical Level',
      description:
        'Higher specialization covering complex diagnostics, planning, or creative production (e.g., Bookkeeping NC III, Visual Graphic Design NC III, EIM NC III).',
    },
    {
      level: 'Diploma (PQF 5)',
      title: '3-Year Engineering Technology Diploma',
      description:
        'Bridge between high school and a full engineering degree. Combines paid/supervised industry immersion with college-creditable technical units (offered at TESDA RTC-Mariveles).',
    },
  ],
  requirementsChecklist: [
    'Accomplished TESDA Learner’s Profile / Scholarship Application Form (from training center or B2P registration)',
    'PSA Birth Certificate photocopy + at least 1 valid government or school ID',
    'Form 137 / Form 138, SHS Diploma, or ALS Certificate of Rating/Completion',
    '3–4 passport-size or 2x2 ID photos (white background, collared shirt)',
    'Certificate of Indigency / Barangay Clearance (required for STEP, PESFA, or priority scholarship slots)',
    'At least 18 years old upon completion / National Assessment (or confirm exact age cutoff at the center)',
  ],
  enrollmentSteps: [
    {
      step: '01',
      title: 'Pick a Course & Confirm Scholarship Slots',
      detail:
        'Choose an NC II/NC III course below and message/call the Bataan or Pampanga TESDA center (or TESDA Bataan Provincial Office) to ask whether a current UAQTEA, TWSP, STEP, or other scholarship-funded batch is available and what fees or allowances it covers.',
    },
    {
      step: '02',
      title: 'Submit Requirements & Complete Training Hours',
      detail:
        'Pass your Learner’s Profile and SHS docs. Most NC II courses take 140–440 hours (roughly 3 to 10 weeks full-time) combining lecture and practical workshop demo.',
    },
    {
      step: '03',
      title: 'Take the National Competency Assessment',
      detail:
        'Before graduating, take the hands-on Competency Assessment at a TESDA-accredited assessment center. Passing awards your official QR-verified TESDA National Certificate (NC).',
    },
    {
      step: '04',
      title: 'Start Online Early via E-TESDA (Optional)',
      detail:
        'While waiting for face-to-face workshop slots, take free self-paced online theory modules at e-tesda.gov.ph (CSS, Cookery, Bookkeeping, Solar, Entrepreneurship).',
    },
  ],
} as const;

export const TESDA_SCHOLARSHIPS: readonly TesdaScholarshipInfo[] = [
  {
    id: 'uaqtea',
    code: 'UAQTEA (RA 10931)',
    fullName: 'Free TVET in State & TESDA-Run Training Centers',
    benefitSummary:
      'Covers 100% of training cost, assessment fee, and standard miscellaneous fees in TESDA Technology Institutions (like RTC-Mariveles, PTC-Orion, PTC-Guagua, and GPSAT San Luis).',
    whoQualifies:
      'Filipino SHS/HS graduates enrolling in registered TVET programs at state-run centers who have not yet used their free TVET entitlement.',
  },
  {
    id: 'twsp',
    code: 'TWSP',
    fullName: 'Training for Work Scholarship Program',
    benefitSummary:
      'Free tuition/training cost plus free competency assessment for high-demand jobs (IT-BPM, construction, tourism, electronics, health).',
    whoQualifies:
      'Filipino citizens aged 18+ (HS/SHS graduates or jobseekers) applying to accredited private or public TVIs with active TWSP slots.',
  },
  {
    id: 'step',
    code: 'STEP',
    fullName: 'Special Training for Employment Program (with Starter Toolkit)',
    benefitSummary:
      'Free community-based skills training, free competency assessment, daily allowance support (subject to current DBM/TESDA guidelines), plus a free starter tool kit after passing.',
    whoQualifies:
      'Qualified unemployed/underemployed youth, SHS graduates, or barangay residents recommended through local livelihood batches.',
  },
  {
    id: 'pesfa',
    code: 'PESFA',
    fullName: 'Private Education Student Financial Assistance',
    benefitSummary:
      'Tuition subsidy, assessment coverage, and training/book allowance for qualified scholars enrolling in accredited private tech-voc schools.',
    whoQualifies:
      'SHS/HS graduates with strong academic standing from families needing financial support (Barangay Indigency / income proof required).',
  },
  {
    id: 'tulong-trabaho',
    code: 'Tulong Trabaho (RA 11230)',
    fullName: 'Tulong Trabaho Fund',
    benefitSummary:
      'Covers full training fees, assessment fee, and transportation/food allowances for Selected Training Programs (STPs) tied to industry hiring.',
    whoQualifies:
      'Unemployed Filipinos, SHS leavers seeking immediate technical work, and workers needing upskilling.',
  },
];

export const TESDA_CENTERS: readonly TesdaCenter[] = [
  {
    id: 'rtc-mariveles',
    name: 'TESDA Regional Training Center Central Luzon – Mariveles (RTC-Mariveles)',
    shortName: 'TESDA RTC-Mariveles',
    province: 'Bataan',
    type: 'TESDA Regional / Provincial Center',
    location: 'Brgy. Camaya (AFAB area), Mariveles, Bataan',
    websiteUrl: 'https://rtcmariveles.tesda3.com/',
    websiteLabel: 'rtcmariveles.tesda3.com',
    contactNote: '(047) 935-4751 · 0939-927-1880 · rtcmariveles@tesda.gov.ph',
    summary:
      'State-run TESDA training hub in Bataan with technical qualifications and a three-year Diploma in Electrical Engineering Technology. Eligible learners in registered post-secondary programs may qualify for Free TVET under RA 10931, subject to the program rules, learner qualifications, and available funds.',
    featuredPrograms: [
      'EIM NC II & NC III',
      'SMAW NC I / II / III',
      'PV Systems Installation (Solar) NC II',
      'CSS NC II & EPAS NC II',
      'Mechatronics Servicing NC II',
      'Diploma in Electrical Eng. Tech',
    ],
  },
  {
    id: 'ptc-orion',
    name: 'TESDA Provincial Training Center – Orion (PTC-Orion)',
    shortName: 'TESDA PTC-Orion',
    province: 'Bataan',
    type: 'TESDA Regional / Provincial Center',
    location: 'Pag-asa, Wawa, Orion, Bataan',
    websiteUrl: 'https://www.tesda.gov.ph/',
    websiteLabel: 'tesda.gov.ph · (047) 244-7197',
    contactNote: '(047) 244-7197 · Pag-asa, Wawa, Orion, Bataan',
    summary:
      'Central-south Bataan public TESDA center (only ~20–30 mins from Balanga/Abucay) offering Cookery NC II, Bread & Pastry NC II, EIM NC II/III, SMAW NC I/II/III, Pipefitting NC II, Scaffolding NC II, Organic Agriculture NC II, Barangay Health Services NC II, and Driving NC II.',
    featuredPrograms: [
      'Cookery NC II',
      'Bread & Pastry Production NC II',
      'EIM NC II & SMAW NC II',
      'Pipefitting (Metallic) NC II',
      'Barangay Health Services NC II',
      'Driving NC II',
    ],
  },
  {
    id: 'tesda-bataan-office',
    name: 'TESDA Provincial Office – Bataan (Balanga Assessment & Scholarship Desk)',
    shortName: 'TESDA Bataan Provincial Office',
    province: 'Bataan',
    type: 'TESDA Regional / Provincial Center',
    location: 'Kinatawan Bldg., Capitol Drive, Balanga City, Bataan',
    websiteUrl: 'https://www.tesda.gov.ph/',
    websiteLabel: 'tesda.gov.ph · region3.bataan@tesda.gov.ph',
    contactNote: '(047) 237-1747 · region3.bataan@tesda.gov.ph',
    summary:
      'Provincial TESDA headquarters in Balanga City where Bataan students can verify accredited private TVIs, check live TWSP/STEP/PESFA scholarship allocations, and schedule National Competency Assessments.',
    featuredPrograms: [
      'TWSP / STEP / PESFA Scholarship Info',
      'Accredited Bataan TVI Directory',
      'National Assessment Scheduling',
    ],
  },
  {
    id: 'ptc-guagua',
    name: 'TESDA Provincial Training Center – Guagua (PTC-Guagua)',
    shortName: 'TESDA PTC-Guagua',
    province: 'Pampanga',
    type: 'TESDA Regional / Provincial Center',
    location: 'San Rafael, Guagua, Pampanga',
    websiteUrl: 'https://www.tesda.gov.ph/',
    websiteLabel: 'tesda.gov.ph (TESDA Pampanga)',
    contactNote: 'San Rafael, Guagua, Pampanga (near JASA / Western Pampanga)',
    summary:
      'Closest public Pampanga TESDA center for Bataan commuters via Dinalupihan/Layac and JASA. Known for SMAW NC I, Industrial Sewing Machine Operation (ISMO), Organic Agriculture Production NC II, Driving NC II, and community STEP livelihood batches.',
    featuredPrograms: [
      'SMAW Welding',
      'Driving NC II',
      'Organic Agriculture Production NC II',
      'Industrial Sewing (ISMO)',
    ],
  },
  {
    id: 'gpsat-san-luis',
    name: 'Gonzalo Puyat School of Arts and Trades (GPSAT – TESDA Supervised)',
    shortName: 'GPSAT San Luis, Pampanga',
    province: 'Pampanga',
    type: 'TESDA-Supervised Vocational School',
    location: 'San Sebastian, San Luis, Pampanga',
    websiteUrl: 'https://www.tesda.gov.ph/',
    websiteLabel: 'tesda.gov.ph (GPSAT Pampanga)',
    contactNote: 'San Sebastian, San Luis, Pampanga',
    summary:
      'Public TESDA-supervised arts and trades vocational school in eastern Pampanga offering free TVET / Tulong Trabaho / STEP courses including SMAW NC II, Cookery NC II, and livelihood trades.',
    featuredPrograms: [
      'Cookery NC II',
      'SMAW NC II',
      'STEP & Tulong Trabaho Trades',
    ],
  },
  {
    id: 'pwu-bataan',
    name: "Philippine Women's University – CDCEC Bataan (TESDA Tech-Voc Wing)",
    shortName: 'PWU-CDCEC Bataan',
    province: 'Bataan',
    type: 'TESDA-Accredited Private TVI',
    location: 'Balanga City, Bataan',
    websiteUrl: 'https://www.pwu.edu.ph/cdcec/bataan/',
    websiteLabel: 'pwu.edu.ph/cdcec/bataan (official PWU campus page)',
    contactNote: 'Balanga City, Bataan (confirm current scholarship voucher batches)',
    summary:
      'Accredited Bataan private school offering TESDA hospitality, culinary, and business/bookkeeping qualifications alongside 2-year/4-year college degrees.',
    featuredPrograms: [
      'Cookery NC II',
      'Bread & Pastry NC II',
      'Food & Beverage Services NC II',
      'Housekeeping NC II',
      'Bookkeeping NC III',
    ],
  },
  {
    id: 'eastwoods',
    name: 'Eastwoods Professional College of Science & Technology (TESDA TVET)',
    shortName: 'Eastwoods Balanga / Dinalupihan',
    province: 'Bataan',
    type: 'TESDA-Accredited Private TVI',
    location: 'Balanga City & Dinalupihan, Bataan',
    websiteUrl: 'https://epcst.edu.ph/',
    websiteLabel: 'epcst.edu.ph',
    contactNote: 'Balanga City & Dinalupihan Campuses, Bataan',
    summary:
      'Private Bataan institution running TESDA assessment and training programs in ICT, Culinary/Hospitality, and technical trades alongside CHED degree pathways.',
    featuredPrograms: [
      'CSS NC II',
      'Bread & Pastry NC II',
      'Food & Beverage Services NC II',
      'Housekeeping NC II',
      'Visual Graphic Design NC III',
    ],
  },
  {
    id: 'unc-bataan',
    name: 'University of Nueva Caceres – Bataan (TESDA NC Programs)',
    shortName: 'UNC-Bataan (Dinalupihan)',
    province: 'Bataan',
    type: 'TESDA-Accredited Private TVI',
    location: 'Rizal St., Dinalupihan, Bataan',
    websiteUrl: 'https://uncbataan.edu.ph/',
    websiteLabel: 'uncbataan.edu.ph',
    contactNote: 'Rizal St., Dinalupihan, Bataan',
    summary:
      'Northern Bataan campus offering registered TESDA NC I/II technical qualifications including Computer Systems Servicing and Bookkeeping support alongside college degrees.',
    featuredPrograms: ['CSS NC II', 'Bookkeeping NC III'],
  },
  {
    id: 'aclc-balanga',
    name: 'ACLC College of Balanga (TESDA ICT & Tech-Voc)',
    shortName: 'ACLC College of Balanga',
    province: 'Bataan',
    type: 'TESDA-Accredited Private TVI',
    location: 'Balanga City, Bataan',
    websiteUrl: 'https://www.aclc.edu.ph/',
    websiteLabel: 'aclc.edu.ph',
    contactNote: 'Balanga City, Bataan',
    summary:
      'AMA Education System member in Balanga offering short-term computing, hardware servicing, and digital media/design technical credentials.',
    featuredPrograms: ['CSS NC II', 'Visual Graphic Design NC III'],
  },
];

/** True only for state-run training providers, not information/assessment desks or private TVIs. */
export function isPotentialFreeTvetProvider(center: TesdaCenter): boolean {
  return center.id !== 'tesda-bataan-office' && center.type !== 'TESDA-Accredited Private TVI';
}

export const TESDA_PROGRAMS: readonly TesdaQualification[] = [
  {
    id: 'tesda-cookery-nc2',
    title: 'Cookery NC II',
    level: 'NC II',
    sector: 'Tourism, Culinary & Hospitality',
    alignedTracks: ['he', 'abm', 'gas'],
    durationHours: '316 hours',
    typicalDurationNote: '~7–8 weeks full-time',
    summary:
      'Hands-on training in preparing hot and cold meals, soups, sauces, meat/poultry/seafood dishes, plated desserts, and commercial kitchen hygiene.',
    careerPaths: [
      'Line Cook / Commis Chef',
      'Restaurant / Hotel Kitchen Staff',
      'Food Business / Catering Entrepreneur',
    ],
    centerIds: ['ptc-orion', 'gpsat-san-luis', 'pwu-bataan'],
    eTesdaAvailable: true,
    assessmentNote: 'Includes practical cooking & food-safety demonstration.',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'PWU-CDCEC Bataan · BPSU Culinary / BSHM Bridge',
      creditNotes:
        'Commercial kitchen competencies align with 1st-year BSHM / Culinary practical units at ladderized Bataan colleges.',
    },
  },
  {
    id: 'tesda-bpp-nc2',
    title: 'Bread and Pastry Production NC II',
    level: 'NC II',
    sector: 'Tourism, Culinary & Hospitality',
    alignedTracks: ['he', 'abm', 'arts-design'],
    durationHours: '141 hours',
    typicalDurationNote: '~3–4 weeks full-time',
    summary:
      'Covers baking artisan breads, cakes, petit fours, tarts, yeast products, icing/decorating, and costing for bakery or cafe startups.',
    careerPaths: [
      'Baker / Pastry Assistant',
      'Hotel / Resort Pastry Commis',
      'Home Bakery Owner',
    ],
    centerIds: ['ptc-orion', 'pwu-bataan', 'eastwoods'],
    eTesdaAvailable: true,
    assessmentNote: 'Practical baking output and hygiene inspection.',
  },
  {
    id: 'tesda-fbs-nc2',
    title: 'Food and Beverage Services NC II',
    level: 'NC II',
    sector: 'Tourism, Culinary & Hospitality',
    alignedTracks: ['he', 'abm'],
    durationHours: '356 hours',
    typicalDurationNote: '~8–9 weeks full-time',
    summary:
      'Trains students in restaurant table setup, dining service etiquette, beverage/barista preparation, order taking, and guest billing.',
    careerPaths: [
      'Food & Beverage Server / Attendant',
      'Cruise / Hotel Dining Staff',
      'Banquet & Events Coordinator',
    ],
    centerIds: ['pwu-bataan', 'eastwoods'],
    eTesdaAvailable: true,
    assessmentNote: 'Includes live table-setting & guest service simulation.',
  },
  {
    id: 'tesda-housekeeping-nc2',
    title: 'Housekeeping NC II',
    level: 'NC II',
    sector: 'Tourism, Culinary & Hospitality',
    alignedTracks: ['he'],
    durationHours: '436 hours',
    typicalDurationNote: '~9–11 weeks full-time',
    summary:
      'Prepares learners for hotel room preparation, valet/butler assistance, laundry operations, and resort/cruise housekeeping standards.',
    careerPaths: [
      'Hotel Room Attendant',
      'Cruise Ship Cabin Steward',
      'Resort Housekeeping Supervisor Trainee',
    ],
    centerIds: ['pwu-bataan', 'eastwoods'],
    eTesdaAvailable: true,
    assessmentNote: 'Strong credential for both local resorts and overseas cruise hiring.',
  },
  {
    id: 'tesda-css-nc2',
    title: 'Computer Systems Servicing (CSS) NC II',
    level: 'NC II',
    sector: 'Information & Communications Technology',
    alignedTracks: ['ict', 'stem', 'gas', 'ia'],
    durationHours: '280 hours',
    typicalDurationNote: '~6–7 weeks full-time',
    summary:
      'Practical PC hardware assembly, OS installation, LAN/Wi-Fi router configuration, Windows/Linux server setup, and network troubleshooting.',
    careerPaths: [
      'IT Support / Desktop Technician',
      'Network Cable & Hardware Installer',
      'School / Office Computer Lab Aide',
    ],
    centerIds: ['rtc-mariveles', 'eastwoods', 'aclc-balanga', 'unc-bataan'],
    eTesdaAvailable: true,
    assessmentNote: 'Hands-on PC build, LAN crimping, and server configuration exam.',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'Eastwoods Colleges · ACLC Balanga · BPSU / PSU IT Evaluation',
      creditNotes:
        'CSS NC II hardware & networking skills bridge directly into 2-year Associate in Computer Technology (ACT) or BSIT/BSCS tracks.',
    },
  },
  {
    id: 'tesda-vgd-nc3',
    title: 'Visual Graphic Design NC III',
    level: 'NC III',
    sector: 'Information & Communications Technology',
    alignedTracks: ['ict', 'humss', 'arts-design', 'gas'],
    durationHours: '501 hours',
    typicalDurationNote: '~10–12 weeks full-time',
    summary:
      'Covers logo/brand identity systems, print & packaging layouts, digital UI/social media graphics, and client-ready portfolio production.',
    careerPaths: [
      'Junior Graphic Designer',
      'Freelance Brand / Layout Artist',
      'Creative Agency Production Assistant',
    ],
    centerIds: ['aclc-balanga', 'eastwoods'],
    eTesdaAvailable: false,
    assessmentNote: 'Portfolio evaluation + timed live layout/branding challenge.',
  },
  {
    id: 'tesda-epas-nc2',
    title: 'Electronic Products Assembly & Servicing (EPAS) NC II',
    level: 'NC II',
    sector: 'Electronics & Semiconductor',
    alignedTracks: ['stem', 'ict', 'ia'],
    durationHours: '260 hours',
    typicalDurationNote: '~6 weeks full-time',
    summary:
      'Circuit assembly, PCB soldering, consumer electronics diagnostics, and industrial electronics testing aligned with AFAB/Bataan manufacturing.',
    careerPaths: [
      'Electronics Assembly Technician',
      'Consumer Appliance Service Tech',
      'Manufacturing QA / Test Operator',
    ],
    centerIds: ['rtc-mariveles'],
    eTesdaAvailable: true,
    assessmentNote: 'Includes circuit soldering and fault-finding test.',
  },
  {
    id: 'tesda-eim-nc2',
    title: 'Electrical Installation & Maintenance (EIM) NC II',
    level: 'NC II',
    sector: 'Construction & Power Trades',
    alignedTracks: ['stem', 'ia'],
    durationHours: '196 hours',
    typicalDurationNote: '~4–5 weeks full-time',
    summary:
      'Residential and commercial wiring, conduit bending, circuit breaker panel installation, grounding, and Philippine Electrical Code safety.',
    careerPaths: [
      'Licensed Building Electrician Helper / Tech',
      'Facility Electrical Maintenance Staff',
      'Industrial Plant Electrical Apprentice',
    ],
    centerIds: ['rtc-mariveles', 'ptc-orion'],
    eTesdaAvailable: true,
    assessmentNote: 'Step-by-step roughing-in, wiring, and breaker testing exam.',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'TESDA RTC-Mariveles (PQF Level 5 Diploma → BS Eng. Tech)',
      creditNotes:
        'Entry credential that stacks cleanly into the 3-year Diploma in Electrical Engineering Technology and Industrial Tech degree bridges.',
    },
  },
  {
    id: 'tesda-smaw-nc2',
    title: 'Shielded Metal Arc Welding (SMAW) NC II',
    level: 'NC II',
    sector: 'Metals & Engineering',
    alignedTracks: ['stem', 'ia'],
    durationHours: '268 hours',
    typicalDurationNote: '~6 weeks full-time',
    summary:
      'Structural carbon-steel plate and pipe arc welding in flat, horizontal, vertical, and overhead positions following industry weld inspection standards.',
    careerPaths: [
      'Structural / Fabrication Welder',
      'Shipyard & Plant Maintenance Welder',
      'Industrial Construction Welder (Local / Abroad)',
    ],
    centerIds: ['rtc-mariveles', 'ptc-orion', 'ptc-guagua', 'gpsat-san-luis'],
    eTesdaAvailable: false,
    assessmentNote: 'High overseas & Freeport demand; weld coupons undergo bend test.',
  },
  {
    id: 'tesda-solar-pv-nc2',
    title: 'PV Systems Installation NC II (Solar Power)',
    level: 'NC II',
    sector: 'Green & Renewable Energy',
    alignedTracks: ['stem', 'ict', 'ia'],
    durationHours: '160 hours',
    typicalDurationNote: '~4 weeks full-time',
    summary:
      'Designing, mounting, wiring, and safety-testing rooftop solar photovoltaic panels, charge controllers, inverters, and battery storage.',
    careerPaths: [
      'Solar Panel Installer',
      'Renewable Energy Field Technician',
      'Hybrid Power Maintenance Crew',
    ],
    centerIds: ['rtc-mariveles'],
    eTesdaAvailable: true,
    assessmentNote: 'Requires electrical safety basics; solar theory available on e-TESDA.',
  },
  {
    id: 'tesda-mechatronics-nc2',
    title: 'Mechatronics Servicing NC II',
    level: 'NC II',
    sector: 'Automation & Manufacturing',
    alignedTracks: ['stem', 'ict', 'ia'],
    durationHours: '174 hours',
    typicalDurationNote: '~4 weeks full-time',
    summary:
      'Integrates pneumatic systems, industrial sensors, PLC basics, and automated factory line troubleshooting.',
    careerPaths: [
      'Factory Automation Technician',
      'Pneumatics & PLC Maintenance Aide',
      'Industrial Plant Operator',
    ],
    centerIds: ['rtc-mariveles'],
    eTesdaAvailable: false,
    assessmentNote: 'Practical electro-pneumatic circuit & sensor commissioning exam.',
  },
  {
    id: 'tesda-pipefitting-nc2',
    title: 'Pipefitting (Metallic) NC II',
    level: 'NC II',
    sector: 'Construction & Industrial Trades',
    alignedTracks: ['stem', 'ia'],
    durationHours: '202 hours',
    typicalDurationNote: '~5 weeks full-time',
    summary:
      'Reading piping blueprints, measuring, cutting, beveling, and fitting industrial steel piping used in refineries, power plants, and shipyards.',
    careerPaths: [
      'Industrial Pipefitter',
      'Power Plant / Refinery Maintenance Crew',
      'Fabrication Shop Technician',
    ],
    centerIds: ['ptc-orion'],
    eTesdaAvailable: false,
    assessmentNote: 'Includes blueprint reading and metallic pipe fit-up practical.',
  },
  {
    id: 'tesda-bhs-nc2',
    title: 'Barangay Health Services NC II',
    level: 'NC II',
    sector: 'Health & Community Care',
    alignedTracks: ['stem', 'humss', 'sports', 'gas'],
    durationHours: '560 hours',
    typicalDurationNote: '~12–14 weeks incl. community immersion',
    summary:
      'Equips students to assist primary healthcare teams in community health profiling, vital signs monitoring, maternal/child support, and first aid.',
    careerPaths: [
      'Community / Barangay Health Worker',
      'Clinic / Health Center Support Aide',
      'Pre-Nursing / Allied Health Preparation',
    ],
    centerIds: ['rtc-mariveles', 'ptc-orion'],
    eTesdaAvailable: true,
    assessmentNote: 'Great practical stepping stone while applying to BS Nursing/Midwifery.',
  },
  {
    id: 'tesda-bookkeeping-nc3',
    title: 'Bookkeeping NC III',
    level: 'NC III',
    sector: 'Social, Business & Finance',
    alignedTracks: ['abm'],
    durationHours: '292 hours',
    typicalDurationNote: '~6–7 weeks full-time',
    summary:
      'Recording business transactions, journalizing, posting to ledgers, preparing trial balances, financial statements, and BIR compliance basics.',
    careerPaths: [
      'Junior Bookkeeper / Accounting Clerk',
      'Small Business Finance Assistant',
      'Strong Pre-BSA / BSAIS Practical Boost',
    ],
    centerIds: ['pwu-bataan', 'unc-bataan'],
    eTesdaAvailable: true,
    assessmentNote: 'Ideal for ABM seniors wanting an employable credential right after Grade 12.',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'PWU-CDCEC Bataan · UNC-Bataan · BSA / BSAIS Bridging',
      creditNotes:
        'Bookkeeping NC III builds documented accounting ledger skills that support early BSBA Financial Management or BSAIS subject evaluation.',
    },
  },
  {
    id: 'tesda-organic-agri-nc2',
    title: 'Organic Agriculture Production NC II',
    level: 'NC II',
    sector: 'Agriculture & Agribusiness',
    alignedTracks: ['stem', 'abm', 'he', 'afa'],
    durationHours: '232 hours',
    typicalDurationNote: '~5–6 weeks full-time',
    summary:
      'Producing organic fertilizers/concoctions, raising organic vegetables, hogs, and free-range chicken using sustainable farm management.',
    careerPaths: [
      'Agribusiness Farm Technician',
      'Sustainable Vegetable / Poultry Producer',
      'Agricultural Cooperative Staff',
    ],
    centerIds: ['ptc-orion', 'ptc-guagua'],
    eTesdaAvailable: true,
    assessmentNote: 'Includes composting, nursery prep, and livestock care demo.',
  },
  {
    id: 'tesda-driving-nc2',
    title: 'Driving NC II',
    level: 'NC II',
    sector: 'Automotive & Land Transport',
    alignedTracks: ['he', 'sports', 'humss', 'ia', 'afa'],
    durationHours: '118 hours',
    typicalDurationNote: '~3 weeks full-time',
    summary:
      'Traffic rules, defensive driving, light vehicle troubleshooting, and safe passenger/cargo transport operations (supports LTO licensing).',
    careerPaths: [
      'Licensed Light-Vehicle / Company Driver',
      'Logistics & Delivery Fleet Driver',
      'Tourism Shuttle Operator',
    ],
    centerIds: ['rtc-mariveles', 'ptc-orion', 'ptc-guagua'],
    eTesdaAvailable: false,
    assessmentNote: 'Practical road maneuvering and pre-trip vehicle inspection.',
  },
  {
    id: 'tesda-dressmaking-nc2',
    title: 'Dressmaking NC II',
    level: 'NC II',
    sector: 'Garments & Textile',
    alignedTracks: ['he', 'abm'],
    durationHours: '275 hours',
    typicalDurationNote: '~6–7 weeks full-time',
    summary:
      'Pattern drafting, fabric cutting, high-speed sewing machine operation, and finishing casual/corporate wear and uniforms.',
    careerPaths: [
      'Tailoring / Dress Shop Maker',
      'Garment Production Specialist',
      'Custom Uniform / Fashion Entrepreneur',
    ],
    centerIds: ['rtc-mariveles', 'ptc-guagua'],
    eTesdaAvailable: false,
    assessmentNote: 'Includes pattern drafting and garment assembly practical.',
  },
  {
    id: 'tesda-diploma-eet',
    title: 'Diploma in Electrical Engineering Technology (PQF Level 5)',
    level: 'Diploma / PQF 5',
    sector: 'Engineering Technology Diploma',
    alignedTracks: ['stem', 'ict', 'ia'],
    durationHours: '3-Year Dualized Diploma',
    typicalDurationNote: '6 semesters (campus + paid industry OJT)',
    summary:
      'Higher-level technical diploma combining EIM, industrial motor control, electronics, and Supervised Industry Learning (SIL), with pathways to BS Engineering Technology or Registered Master Electrician.',
    careerPaths: [
      'Industrial Electrical Engineering Technologist',
      'Plant Automation & Power Maintenance Lead',
      'Ladderized Path to BS Engineering / BSET',
    ],
    centerIds: ['rtc-mariveles'],
    eTesdaAvailable: false,
    assessmentNote: 'Potentially covered by Free TVET under RA 10931 at the state-run TESDA RTC-Mariveles, subject to learner eligibility, program registration, and available funds.',
    ladderizedTrack: {
      isLadderized: true,
      partnerInstitution: 'BPSU · PUP · State Universities (PQF Level 5 & ETEEAP Bridge)',
      creditNotes:
        'Designed under PQF Level 5 to bridge technical diploma units + supervised industry OJT toward BS Engineering Technology / BSEE credit transfer.',
    },
  },
];

export function getTesdaCenterById(id: string): TesdaCenter | undefined {
  return TESDA_CENTERS.find((center) => center.id === id);
}

export function getTesdaCentersByProvince(
  province?: Province | '',
): TesdaCenter[] {
  if (!province) return [...TESDA_CENTERS];
  return TESDA_CENTERS.filter((center) => center.province === province);
}

export function filterTesdaQualifications({
  trackId,
  province,
  query,
}: {
  trackId?: StrandId | '';
  province?: Province | '';
  query?: string;
} = {}): TesdaQualification[] {
  const q = (query ?? '').trim().toLowerCase();

  return TESDA_PROGRAMS.filter((prog) => {
    if (trackId && !prog.alignedTracks.includes(trackId)) {
      return false;
    }

    if (province) {
      const hasProvinceCenter = prog.centerIds.some(
        (cid) => getTesdaCenterById(cid)?.province === province,
      );
      if (!hasProvinceCenter) return false;
    }

    if (q) {
      const centerText = prog.centerIds
        .map((cid) => getTesdaCenterById(cid)?.name ?? '')
        .join(' ');
      const haystack = [
        prog.title,
        prog.level,
        prog.sector,
        prog.summary,
        prog.careerPaths.join(' '),
        prog.alignedTracks.join(' '),
        centerText,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}
