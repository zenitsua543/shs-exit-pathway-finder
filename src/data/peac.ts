export interface PeacProgramOverview {
  id: 'esc' | 'shsvp' | 'tss';
  acronym: string;
  name: string;
  scope: string;
  summary: string;
}

export interface PeacVerifiedLink {
  label: string;
  url: string;
  description: string;
}

export const PEAC_OVERVIEW = {
  fullName: 'Private Education Assistance Committee (PEAC)',
  statusNote:
    'Private entity (trustee of the Fund for Assistance to Private Education under EO 156, s. 1968 and EO 150, s. 1994) co-implementing DepEd GASTPE / E-GASTPE programs—not a government agency.',
  headline: 'PEAC & Senior High School Voucher Assistance (GASTPE)',
  summary:
    'Under DepEd Order No. 011, s. 2026 (effective SY 2026–2027), DepEd and PEAC co-implement Education Service Contracting (ESC) for Junior High School, Teachers’ Salary Subsidy (TSS), and the Senior High School Voucher Program (SHS VP) for incoming Grade 11 learners in participating private and non-DepEd SHSs.',
  grade12GuidanceTitle: 'Important Note for Families, Incoming Grade 11 & Grade 12 Seniors',
  grade12Guidance:
    'The SHS Voucher Program covers incoming Grade 11 learners (Grades 11–12 at participating private/non-DepEd SHSs, with Categories A–D applying at the participating SHS and Category E applying online via OVAP) and does NOT fund college degrees. For college after Grade 12, check RA 10931 (Free Higher Education in SUCs/LUCs) and CHED–UniFAST Tertiary Education Subsidy (TES) directly with your target college.',
  mmdbcsiConnection:
    'MMDBCSI participates in DepEd/PEAC private-school assistance programs for Junior and Senior High School families—confirm current Grade 11 voucher categories, timelines, and requirements directly with the MMDBCSI Registrar and PEAC’s official website.',
  depEdOrderBasis: 'DepEd Order No. 011, s. 2026 (effective SY 2026–2027)',
  programs: [
    {
      id: 'shsvp',
      acronym: 'SHS VP',
      name: 'Senior High School Voucher Program',
      scope: 'Incoming Grade 11 (Grades 11–12 at participating private / non-DepEd SHSs)',
      summary:
        'Provides partial tuition subsidy (not a guaranteed full tuition waiver; schools may charge approved top-up fees). Categories A–D process eligibility through the participating SHS; Category E applies online through OVAP.',
    },
    {
      id: 'esc',
      acronym: 'ESC',
      name: 'Education Service Contracting',
      scope: 'Junior High School (Grades 7–10 at ESC-participating private JHSs)',
      summary:
        'Supports qualified Grade 7 entrants attending ESC-participating private Junior High Schools, helping families transition toward Senior High School.',
    },
    {
      id: 'tss',
      acronym: 'TSS',
      name: 'Teachers’ Salary Subsidy',
      scope: 'Licensed JHS teachers in ESC-participating private schools',
      summary:
        'Supports qualified teachers in ESC-participating private Junior High Schools to help sustain teaching quality.',
    },
  ] as readonly PeacProgramOverview[],
  links: [
    {
      label: 'PEAC Official Website',
      url: 'https://peac.org.ph/',
      description: 'Main portal for PEAC announcements, E-GASTPE directories, and participating schools.',
    },
    {
      label: 'SHS Voucher Program (SHS VP)',
      url: 'https://peac.org.ph/shsvp/',
      description: 'Program overview, eligibility categories (A–E), and voucher guidelines.',
    },
    {
      label: 'PEAC Voucher Application Guide',
      url: 'https://peac.org.ph/voucher-application/',
      description: 'Application periods, documentary requirements, and step-by-step instructions.',
    },
    {
      label: 'OVAP Portal (Category E)',
      url: 'https://ovap.peac.org.ph/',
      description: 'Online Voucher Application Portal for Category E applicants.',
    },
    {
      label: 'DepEd Order No. 011, s. 2026 (PDF)',
      url: 'https://www.deped.gov.ph/wp-content/uploads/DO_s2026_011r.pdf',
      description: 'Official revised E-GASTPE / SHS Voucher guidelines effective SY 2026–2027.',
    },
  ] as readonly PeacVerifiedLink[],
} as const;
