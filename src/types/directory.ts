export type StrandId =
  | 'abm'
  | 'humss'
  | 'stem'
  | 'gas'
  | 'he'
  | 'ict'
  | 'afa'
  | 'ia'
  | 'sports'
  | 'arts-design';

export type TrackId = 'academic' | 'techpro';

export type ClusterId =
  | 'arts-social-sciences-humanities'
  | 'business-entrepreneurship'
  | 'stem'
  | 'sports-health-wellness'
  | 'field-experience'
  | 'aesthetic-wellness-human-care'
  | 'agri-fishery-business-food-innovation'
  | 'artisanry-creative-enterprise'
  | 'automotive-small-engine-technologies'
  | 'construction-building-technologies'
  | 'creative-arts-design-technologies'
  | 'hospitality-tourism'
  | 'ict-support-computer-programming-technologies'
  | 'industrial-technologies'
  | 'maritime';

export type Province = 'Bataan' | 'Pampanga';

export type InstitutionSector = 'Public' | 'Private' | 'Unspecified';

export type VerificationStatus =
  | 'Collected Program Listing'
  | 'Official Program Page Verified'
  | 'CHED Region III Registry Listed'
  | 'CHED HEI Directory Listed'
  | 'Supplemental Lead (Verify Before Publishing)'
  | 'Reported Closed / Unverified';

export interface ShsStrand {
  id: StrandId;
  code: string;
  name: string;
  trackLabel: string;
  summary: string;
}

export interface CampusBranch {
  id: string;
  name: string;
  shortName: string;
  province: Province;
  location: string;
  websiteUrl?: string | null;
  websiteLabel?: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    admissionsUrl?: string;
  };
  verificationStatus: VerificationStatus;
  isMain?: boolean;
  summary?: string;
}

export interface LadderizedTrackInfo {
  isLadderized: boolean;
  partnerInstitution?: string;
  creditNotes: string;
}

export type WorkBusinessExitType = 'employment' | 'entrepreneurship';

export interface WorkBusinessOpportunity {
  id: string;
  title: string;
  exitType: WorkBusinessExitType;
  province: Province;
  municipality: string;
  location: string;
  organization: string;
  recommendedStrands: readonly StrandId[];
  summary: string;
  requirements: readonly string[];
  benefitsOrPayRange: string;
  monthlyEstimateLabel: string;
  monthlyMinNetPhp: number;
  monthlyMaxNetPhp: number;
  commuteTargetId: string;
  officialUrl: string;
  officialLabel: string;
  contactInfo: string;
  ladderizedOrSkillNote?: string;
}

export interface InstitutionProfile {
  id: string;
  name: string;
  province: Province;
  sector: InstitutionSector;
  location: string;
  websiteUrl: string | null;
  websiteLabel: string;
  facebookUrl?: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    admissionsUrl?: string;
  };
  verificationStatus: VerificationStatus;
  tuitionEstimate?: string;
  admissionsNotes?: string;
  usefulInfo?: readonly string[];
  summary?: string;
  campuses?: readonly CampusBranch[];
  ladderizedTrack?: LadderizedTrackInfo;
}

export interface ProgramOffering {
  institutionId: string;
  province: Province;
  sector: InstitutionSector;
  campusNote?: string;
  branchIds?: readonly string[];
  needsCampusConfirmation?: boolean;
}

export interface CollegeProgram {
  id: string;
  strandId: StrandId;
  order: number;
  category: string;
  name: string;
  isPlaceholderEntry: boolean;
  shortDescription: string;
  generalOverview: string;
  isDescriptionPending: boolean;
  preliminaryNote: string;
  offerings: ProgramOffering[];
  availabilitySummary: string;
}

export interface UniversityDirectoryEntry {
  id: string;
  programId: string;
  institutionId: string;
  universityName: string;
  province: Province;
  sector: InstitutionSector;
  location: string;
  programOfferedLabel: string;
  universityInfo: string;
  officialWebsiteLabel: string;
  officialWebsiteUrl: string | null;
  isPendingVerification: boolean;
  branchIds?: readonly string[];
  needsCampusConfirmation?: boolean;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'tracks' }
  | { view: 'cluster-programs'; clusterId: ClusterId }
  | { view: 'strands' }
  | { view: 'strand-programs'; strandId: StrandId }
  | { view: 'program-detail'; programId: string }
  | {
      view: 'universities';
      programId?: string;
      strandId?: StrandId;
      institutionId?: string;
      branchId?: string;
      tab?: 'offerings' | 'institutions' | 'school-detail';
    }
  | { view: 'tesda'; strandId?: StrandId }
  | {
      view: 'work-business';
      exitType?: WorkBusinessExitType;
      strandId?: StrandId;
    }
  | { view: 'about' };
