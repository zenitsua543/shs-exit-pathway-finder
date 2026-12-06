import type {
  Province,
  StrandId,
  WorkBusinessExitType,
  WorkBusinessOpportunity,
} from '../types/directory';

export const WORK_AND_BUSINESS_OPPORTUNITIES: readonly WorkBusinessOpportunity[] = [
  // ===========================================================================
  // DEPED SHS EXIT 3: EMPLOYMENT (Bataan & Pampanga)
  // ===========================================================================
  {
    id: 'work-fab-mariveles',
    title: 'Freeport Area of Bataan (FAB) — Entry-Level Hiring Hub',
    exitType: 'employment',
    province: 'Bataan',
    municipality: 'Mariveles',
    location: 'AFAB Administration Building & Locators Zone, Mariveles, Bataan',
    organization: 'Authority of the Freeport Area of Bataan (AFAB)',
    recommendedStrands: ['ict', 'stem', 'abm', 'he', 'ia'],
    summary:
      'Bataan’s flagship economic zone hosting semiconductor, electronics assembly, garments, logistics, IT-BPM/BPO, and warehouse locators open to Senior High School graduates and TESDA NC II holders.',
    requirements: [
      'Senior High School Diploma / Grade 12 Form 138 or Certificate of Graduation',
      'Updated Resume with 2x2 ID photo & Barangay Clearance',
      'Valid Government ID (PhilSys National ID / Postal / Voter ID) — usually age 18+',
      'Pre-employment clearances (NBI / Police Clearance, SSS, PhilHealth, Pag-IBIG, medical)',
    ],
    benefitsOrPayRange:
      'Approx. PHP 13,000–17,500/mo entry-level (DOLE Region III minimum wage + SSS/PhilHealth/Pag-IBIG + overtime/night diff)',
    monthlyEstimateLabel: 'No tuition · Est. PHP 13,000–17,500/mo gross starting pay',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-afab-mariveles',
    officialUrl: 'https://afab.gov.ph/',
    officialLabel: 'AFAB Official Portal',
    contactInfo: 'AFAB Labor Center / PESO-AFAB · Mariveles, Bataan (confirm open job fairs & locator posts)',
    ladderizedOrSkillNote:
      'Pairs strongly with TESDA RTC Mariveles NC II credentials (EIM, SMAW, CSS, Mechatronics) and BPSU Evening/ETEEAP pathways later.',
  },
  {
    id: 'work-clark-freeport',
    title: 'Clark Freeport Zone (CDC) — Aviation, IT-BPM & Hospitality Jobs',
    exitType: 'employment',
    province: 'Pampanga',
    municipality: 'Clark / Mabalacat',
    location: 'Clark Development Corporation (CDC) & Clark Global City, Pampanga',
    organization: 'Clark Development Corporation (CDC) / PEZA-CDC Employers',
    recommendedStrands: ['he', 'ict', 'abm', 'humss', 'stem', 'gas', 'arts-design'],
    summary:
      'Central Luzon’s largest employment hub offering entry-level roles in customer support/BPO, hotel & resort hospitality, airport/aviation ground operations, logistics, and semiconductor manufacturing.',
    requirements: [
      'Senior High School Diploma / Certificate of Completion',
      'Age 18+ with valid government ID and SSS/PhilHealth/Pag-IBIG/TIN numbers',
      'English communication readiness for BPO & front-office hotel/aviation tracks',
      'Relevant TESDA NC II (Cookery, Housekeeping, CSS) boosts hotel & tech placement',
    ],
    benefitsOrPayRange:
      'Approx. PHP 14,500–21,000/mo (varies by BPO/aviation/hospitality account + HMO & meal/shuttle allowances)',
    monthlyEstimateLabel: 'No tuition · Est. PHP 14,500–21,000/mo entry-level salary',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-clark-freeport',
    officialUrl: 'https://www.clark.com.ph/',
    officialLabel: 'Clark Freeport Zone Portal',
    contactInfo: 'CDC External Affairs / Clark Jobs Portal · Mabalacat / Angeles City, Pampanga',
    ladderizedOrSkillNote:
      'Many Clark BPO and hospitality employers support working students enrolled at nearby Mabalacat City College, CCA, or DHVSU/PSU.',
  },
  {
    id: 'work-dole-jobstart-bataan',
    title: 'DOLE JobStart Philippines — Bataan Youth Internship Program',
    exitType: 'employment',
    province: 'Bataan',
    municipality: 'Balanga',
    location: 'DOLE Bataan / Provincial PESO Hub, The Bunker, Balanga City, Bataan',
    organization: 'DOLE Region III & Provincial PESO Bataan',
    recommendedStrands: ['abm', 'humss', 'gas', 'he', 'ict', 'afa', 'ia', 'stem', 'sports', 'arts-design'],
    summary:
      'Government-funded youth employment bridge providing free 10-day Life Skills Training, paid technical skills training, and up to 3 months of paid employer internship for young SHS graduates.',
    requirements: [
      'Filipino youth aged 18–24 years old',
      'At least High School / Senior High School graduate with no prior full-time formal work experience',
      'Registered at PESO Bataan (PhilJobNet / JobStart registration)',
      'SHS Diploma, PSA Birth Certificate, and Barangay Clearance',
    ],
    benefitsOrPayRange:
      'Daily training allowance during Life Skills/Technical phase + at least 75% of Region III minimum wage during paid internship',
    monthlyEstimateLabel: 'Free training + Paid training allowance & internship stipend',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-bataan',
    officialUrl: 'https://www.dole.gov.ph/',
    officialLabel: 'DOLE Official Website',
    contactInfo: 'DOLE Bataan Field Office & PESO Bataan · The Bunker, Balanga City (ask for active JobStart batch dates)',
    ladderizedOrSkillNote:
      'Internships often transition directly into regular employment or help fund weekend/evening college tuition.',
  },
  {
    id: 'work-dole-jobstart-pampanga',
    title: 'DOLE JobStart Philippines — Pampanga Youth Internship Program',
    exitType: 'employment',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'DOLE Pampanga & Provincial PESO Office, Capitol Compound, City of San Fernando, Pampanga',
    organization: 'DOLE Region III & PESO Pampanga',
    recommendedStrands: ['abm', 'humss', 'gas', 'he', 'ict', 'afa', 'ia', 'stem', 'sports', 'arts-design'],
    summary:
      'Structured career coaching, free workplace readiness workshops, and paid private-sector internships across retail, hospitality, IT support, and office administration in Pampanga.',
    requirements: [
      'Filipino citizen aged 18–24 looking for first full-time career placement',
      'SHS Graduate with transcript/diploma and valid government ID',
      'Willingness to complete 10-day Life Skills Training & employer matching',
    ],
    benefitsOrPayRange:
      'Training transportation/meal stipend + at least 75% of Central Luzon minimum wage during company internship',
    monthlyEstimateLabel: 'Free training + Paid internship allowance',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-pampanga',
    officialUrl: 'https://www.dole.gov.ph/',
    officialLabel: 'DOLE Official Website',
    contactInfo: 'DOLE Pampanga Field Office / Capitol PESO · City of San Fernando, Pampanga',
  },
  {
    id: 'work-peso-bataan',
    title: 'PESO Bataan — Provincial & Municipal Job Fairs + SPES',
    exitType: 'employment',
    province: 'Bataan',
    municipality: 'Balanga',
    location: '1Bataan PESO Center, The Bunker, Capitol Compound, Balanga City, Bataan',
    organization: 'Provincial Public Employment Service Office (PESO Bataan)',
    recommendedStrands: ['abm', 'humss', 'stem', 'gas', 'he', 'ict', 'afa', 'ia', 'sports', 'arts-design'],
    summary:
      'Central hiring desk connecting Grade 12 graduates from Abucay, Balanga, Orani, Limay, and Mariveles to verified local employers, mega job fairs, and the Special Program for Employment of Students (SPES).',
    requirements: [
      'Bataan residency clearance / Barangay Certificate',
      'Multiple copies of updated Resume & SHS Form 138 / Diploma',
      'SPES option: Latest Form 138 grades & parents’ ITR / Certificate of Indigency (ages 15–30)',
    ],
    benefitsOrPayRange:
      'SPES summer/break work pays prevailing minimum wage (60% employer + 40% DOLE); regular jobs follow Region III wage rates',
    monthlyEstimateLabel: 'Zero placement fee · Direct LGU/employer matching',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-bataan',
    officialUrl: 'https://bataan.gov.ph/',
    officialLabel: 'Province of Bataan Portal',
    contactInfo: 'Check your Municipal PESO Desk (Abucay, Balanga, Orion, Dinalupihan) & 1Bataan PESO advisories',
  },
  {
    id: 'work-peso-pampanga',
    title: 'PESO Pampanga — Youth Hiring, SPES & LGU Job Placement',
    exitType: 'employment',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'PESO Pampanga, Provincial Capitol Compound, Brgy. Santo Niño, City of San Fernando, Pampanga',
    organization: 'Provincial Government of Pampanga — PESO',
    recommendedStrands: ['abm', 'humss', 'stem', 'gas', 'he', 'ict', 'afa', 'ia', 'sports', 'arts-design'],
    summary:
      'Coordinates province-wide job fairs, SPES student employment for working SHS/college youths, and local recruitment desks in San Fernando, Guagua, Lubao, Angeles, and Mabalacat.',
    requirements: [
      'Pampanga barangay clearance & valid ID (school ID acceptable for SPES)',
      'Resume, Form 138 / SHS Diploma, and PSA Birth Certificate',
      'Registration at Pampanga PESO or PhilJobNet portal',
    ],
    benefitsOrPayRange:
      'Free placement services; SPES provides 20–52 days paid work (at minimum wage split by LGU/employer and DOLE)',
    monthlyEstimateLabel: 'Free placement desk · Paid SPES & local hiring',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-pampanga',
    officialUrl: 'https://pampanga.gov.ph/',
    officialLabel: 'Province of Pampanga Portal',
    contactInfo: 'Provincial PESO Office, Capitol Compound, City of San Fernando & Municipal PESO desks',
  },
  {
    id: 'work-dict-digital-bataan',
    title: 'DICT Region III Digital Jobs PH — Bataan Freelancing & Web Track',
    exitType: 'employment',
    province: 'Bataan',
    municipality: 'Balanga',
    location: 'DICT Bataan Tech4ED Center / Provincial Capitol Area, Balanga City, Bataan',
    organization: 'Department of Information and Communications Technology (DICT) Region III',
    recommendedStrands: ['ict', 'abm', 'humss', 'stem', 'arts-design', 'gas'],
    summary:
      'Free technical and remote-work training bootcamps for SHS graduates covering Web Development, Digital Marketing, E-Commerce, Graphic Design, and Virtual Assistance.',
    requirements: [
      'Filipino citizen aged 18+ with basic computer literacy (laptop/smartphone helpful)',
      'Commitment to complete live online/blended training hours & portfolio campaign',
      'SHS Diploma or equivalent + Barangay Clearance',
    ],
    benefitsOrPayRange:
      '100% Free Government Bootcamp · Freelance & remote starter projects typically PHP 12,000–25,000/mo once established',
    monthlyEstimateLabel: 'Free DICT training · Remote/freelance earning potential',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-dti-bataan',
    officialUrl: 'https://dict.gov.ph/',
    officialLabel: 'DICT Official Portal',
    contactInfo: 'DICT Region III — Bataan Provincial Office / Tech4ED Hubs (watch official Facebook calls for batches)',
    ladderizedOrSkillNote:
      'Strong bridge into BS Information Technology, BS Computer Science, or TESDA Web Development / Visual Graphic Design NC III.',
  },
  {
    id: 'work-dict-digital-pampanga',
    title: 'DICT Region III Digital Jobs PH — Pampanga & Clark IT-BPM Track',
    exitType: 'employment',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'DICT Regional Office III, Maimpis / City of San Fernando, Pampanga',
    organization: 'Department of Information and Communications Technology (DICT) Region III',
    recommendedStrands: ['ict', 'abm', 'humss', 'stem', 'arts-design', 'gas'],
    summary:
      'Free Central Luzon ICT training cohorts equipping Senior High School graduates for remote freelance services, social media management, cybersecurity basics, and online MSME support.',
    requirements: [
      'Age 18+ resident of Pampanga / Central Luzon',
      'Senior High School completion and commitment to finish client-ready portfolio tasks',
      'Registration via official DICT Region III cohort announcements',
    ],
    benefitsOrPayRange:
      '100% Free Training + DICT Certificate · Opens doors to Clark IT-BPM & home-based freelance clients',
    monthlyEstimateLabel: 'Free DICT training · Home-based / IT-BPM career path',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-pampanga',
    officialUrl: 'https://dict.gov.ph/',
    officialLabel: 'DICT Region III Portal',
    contactInfo: 'DICT Regional Office III, DMGC Brgy. Maimpis, City of San Fernando, Pampanga',
  },

  // ===========================================================================
  // DEPED SHS EXIT 4: ENTREPRENEURSHIP (Bataan & Pampanga)
  // ===========================================================================
  {
    id: 'work-dti-negosyo-bataan',
    title: 'DTI Negosyo Center — Bataan MSME & Youth Startup Advisory',
    exitType: 'entrepreneurship',
    province: 'Bataan',
    municipality: 'Balanga',
    location: 'DTI Bataan Provincial Office & Negosyo Centers (The Bunker, Balanga + Municipal Hubs)',
    organization: 'Department of Trade and Industry (DTI) — Bataan',
    recommendedStrands: ['abm', 'he', 'ict', 'humss', 'stem', 'gas', 'afa', 'ia', 'arts-design'],
    summary:
      'Free one-stop advisory for Grade 12 entrepreneurs ready to launch food carts, e-commerce shops, or local service businesses: includes DTI Business Name registration assistance, Barangay Micro Business Enterprise (BMBE) filing, and KMME-MME youth mentoring.',
    requirements: [
      'Proposed business name & valid government ID (ages 18+ or co-signed family enterprise)',
      'TIN / Barangay Clearance & clear product or service concept',
      'DTI BNRS registration fee starts at PHP 200 (Barangay scope) up to PHP 2,000 (National); mentoring itself is free',
    ],
    benefitsOrPayRange:
      'Free business coaching, market-matching, packaging clinics, and KMME / Youth Entrepreneurship Program (YEP!) mentorship',
    monthlyEstimateLabel: 'Est. PHP 200 Barangay DTI BN fee (one-time) · Free coaching',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-dti-bataan',
    officialUrl: 'https://www.dti.gov.ph/negosyo-center/',
    officialLabel: 'DTI Negosyo Center Directory',
    contactInfo: 'DTI Bataan Negosyo Center — The Bunker, Balanga City & Municipal Hall Satellite Desks (Abucay, Orani, Mariveles)',
    ladderizedOrSkillNote:
      'Works alongside TESDA Cookery / Bread & Pastry / CSS NC II and BS Entrepreneurship programs at BPSU.',
  },
  {
    id: 'work-dti-negosyo-pampanga',
    title: 'DTI Negosyo Center — Pampanga MSME & Startup Registration Hub',
    exitType: 'entrepreneurship',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'DTI Pampanga Provincial Office & Negosyo Centers (San Fernando, Angeles, Guagua)',
    organization: 'Department of Trade and Industry (DTI) — Pampanga',
    recommendedStrands: ['abm', 'he', 'ict', 'humss', 'stem', 'gas', 'afa', 'ia', 'arts-design'],
    summary:
      'Guides Kapampangan Grade 12 founders from food, creative arts, garments, and online retail through legal registration, pricing/costing seminars, Shared Service Facilities (SSF) access, and YEP! business clinics.',
    requirements: [
      'Valid ID (18+), basic business idea or micro-enterprise plan',
      'One-time DTI Business Name fee (PHP 200 Barangay / PHP 500 City-Municipality / PHP 1,000 Regional)',
      'Free attendance at scheduled Negosyo Center entrepreneurship orientations',
    ],
    benefitsOrPayRange:
      'Free startup mentoring, trade fair access, and BMBE tax-exemption / micro-financing referrals',
    monthlyEstimateLabel: 'Free mentoring · PHP 200–500 one-time DTI registration',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-dti-pampanga',
    officialUrl: 'https://www.dti.gov.ph/negosyo-center/',
    officialLabel: 'DTI Negosyo Center Directory',
    contactInfo: 'DTI Pampanga Provincial Office — City of San Fernando & Angeles City Negosyo Center',
  },
  {
    id: 'work-da-yfc-region3',
    title: 'DA Young Farmers Challenge (YFC) — Region III Startup Capital Grant',
    exitType: 'entrepreneurship',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'DA Regional Field Office III, Capitol Compound, City of San Fernando, Pampanga',
    organization: 'Department of Agriculture (DA) — Central Luzon Agribusiness',
    recommendedStrands: ['stem', 'abm', 'he', 'ict', 'afa'],
    summary:
      'Competitive startup seed-capital program empowering young Filipinos (aged 18–30) in Bataan and Pampanga to build modern agri-fishery production, food processing, hydroponics, or farm-to-table enterprises.',
    requirements: [
      'Filipino youth aged 18–30 residing in Central Luzon (Bataan, Pampanga, etc.)',
      'Viable Agribusiness Model Canvas / Startup Pitch submitted during open DA-RFO3 call',
      'Open to individual or team entries (SHS graduates, TESDA agri alumni, or young agri-founders)',
    ],
    benefitsOrPayRange:
      'Competitive non-collateral startup grants (historically PHP 50,000–80,000 Provincial tier up to PHP 300,000 Regional/National tiers + business mentorship)',
    monthlyEstimateLabel: 'PHP 0 fee · Competitive PHP 50k–300k seed grant opportunities',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-pampanga',
    officialUrl: 'https://www.da.gov.ph/',
    officialLabel: 'Department of Agriculture Portal',
    contactInfo: 'DA Regional Field Office III — Agribusiness & Marketing Assistance Division (AMAD), San Fernando, Pampanga',
    ladderizedOrSkillNote:
      'Ideal complement to PSAU Agriculture/Agribusiness, BPSU Abucay Agriculture, or TESDA Organic Agriculture & Food Processing NC II.',
  },
  {
    id: 'work-dost-setup-bataan',
    title: 'DOST PSTO Bataan — Youth Livelihood & SETUP Innovation Support',
    exitType: 'entrepreneurship',
    province: 'Bataan',
    municipality: 'Balanga',
    location: 'DOST Provincial Science & Technology Office (PSTO) — Capitol Compound, Balanga City, Bataan',
    organization: 'Department of Science and Technology (DOST) Region III — Bataan',
    recommendedStrands: ['stem', 'ict', 'he', 'abm', 'afa', 'ia'],
    summary:
      'Provides science, packaging, shelf-life testing, and Small Enterprise Technology Upgrading Program (SETUP) / Community Empowerment thru Science & Technology (CEST) livelihood support for emerging Bataan food, fabrication, and tech micro-enterprises.',
    requirements: [
      'Bataan-based micro-enterprise or youth livelihood group / startup prototype',
      'Registered business / cooperative (for SETUP equipment assistance) or LGU endorsement (for CEST livelihood)',
      'Letter of intent & technology upgrade proposal submitted to DOST PSTO-Bataan',
    ],
    benefitsOrPayRange:
      'Free technical/packaging consultancy; SETUP offers zero-interest technology equipment upgrading repayable over multi-year terms',
    monthlyEstimateLabel: 'Free DOST technical advisory · Equipment upgrading support',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-dti-bataan',
    officialUrl: 'https://region3.dost.gov.ph/',
    officialLabel: 'DOST Region III Portal',
    contactInfo: 'DOST PSTO-Bataan · Provincial Capitol Compound, Balanga City, Bataan',
  },
  {
    id: 'work-dost-setup-pampanga',
    title: 'DOST PSTO Pampanga — SETUP & Innovation Grants for Micro-Enterprises',
    exitType: 'entrepreneurship',
    province: 'Pampanga',
    municipality: 'San Fernando',
    location: 'DOST Region III / PSTO Pampanga, DMGC, Brgy. Maimpis, City of San Fernando, Pampanga',
    organization: 'Department of Science and Technology (DOST) Region III — Pampanga',
    recommendedStrands: ['stem', 'ict', 'he', 'abm', 'afa', 'ia', 'arts-design'],
    summary:
      'Supports youth and family-owned Kapampangan micro-enterprises in food processing, metalwork, IT solutions, and sustainable crafts through laboratory testing, packaging design, and technology upgrading.',
    requirements: [
      'Operating micro-enterprise or youth-led registered startup in Pampanga',
      'DTI Business Name / Mayor’s Permit (for SETUP equipment track) or community endorsement',
      'Initial project briefing & technical assessment with DOST PSTO Pampanga',
    ],
    benefitsOrPayRange:
      'Free packaging & food-safety consultancy + zero-interest innovation equipment support for qualified MSMEs',
    monthlyEstimateLabel: 'Free advisory · Innovation & equipment upgrading grants',
    monthlyMinNetPhp: 0,
    monthlyMaxNetPhp: 0,
    commuteTargetId: 'work-peso-pampanga',
    officialUrl: 'https://region3.dost.gov.ph/',
    officialLabel: 'DOST Region III Portal',
    contactInfo: 'DOST Regional Office III & PSTO Pampanga · Diosdado Macapagal Gov. Center, San Fernando',
  },
];

export interface WorkBusinessFilterOptions {
  exitType?: WorkBusinessExitType | '';
  province?: Province | '';
  strandId?: StrandId | '';
  query?: string;
}

export function filterWorkBusinessOpportunities(
  options: WorkBusinessFilterOptions = {},
): WorkBusinessOpportunity[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return WORK_AND_BUSINESS_OPPORTUNITIES.filter((item) => {
    if (options.exitType && item.exitType !== options.exitType) {
      return false;
    }
    if (options.province && item.province !== options.province) {
      return false;
    }
    if (
      options.strandId &&
      !item.recommendedStrands.includes(options.strandId)
    ) {
      return false;
    }
    if (q) {
      const haystack = [
        item.title,
        item.exitType,
        item.province,
        item.municipality,
        item.location,
        item.organization,
        item.summary,
        item.benefitsOrPayRange,
        item.recommendedStrands.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function getWorkBusinessById(
  id: string,
): WorkBusinessOpportunity | undefined {
  return WORK_AND_BUSINESS_OPPORTUNITIES.find((item) => item.id === id);
}
