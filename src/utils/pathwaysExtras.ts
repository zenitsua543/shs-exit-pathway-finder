import { INSTITUTIONS, resolveInstitutionRef } from '../data/institutions';
import {
  TESDA_CENTERS,
  TESDA_PROGRAMS,
  getTesdaCenterById,
  isPotentialFreeTvetProvider,
  type TesdaCenter,
  type TesdaQualification,
} from '../data/tesda';
import { getWorkBusinessById } from '../data/workAndBusiness';
import {
  getDefaultBranch,
  getInstitutionById,
  getProgramAvailabilitySummary,
  getProgramById,
  getStrandById,
} from './directory';
import type {
  CampusBranch,
  CollegeProgram,
  InstitutionProfile,
  Province,
  StrandId,
  WorkBusinessOpportunity,
} from '../types/directory';

export interface OriginPreset {
  id: string;
  label: string;
  province: 'Bataan' | 'Pampanga';
  mapsQuery: string;
  coords: { lat: number; lng: number };
  zone:
    | 'bataan-north'
    | 'bataan-central'
    | 'bataan-south'
    | 'bataan-west'
    | 'pampanga-west'
    | 'pampanga-central'
    | 'pampanga-north'
    | 'pampanga-south';
}

export const ORIGIN_PRESETS: readonly OriginPreset[] = [
  // Bataan Municipalities & Hubs
  {
    id: 'dinalupihan',
    label: 'Dinalupihan (Public Market / Layac)',
    province: 'Bataan',
    mapsQuery: 'Dinalupihan Public Market, Dinalupihan, Bataan',
    coords: { lat: 14.8772, lng: 120.4646 },
    zone: 'bataan-north',
  },
  {
    id: 'hermosa',
    label: 'Hermosa (Town Proper / Highway)',
    province: 'Bataan',
    mapsQuery: 'Hermosa Municipal Hall, Hermosa, Bataan',
    coords: { lat: 14.8282, lng: 120.5067 },
    zone: 'bataan-north',
  },
  {
    id: 'orani',
    label: 'Orani (Town Plaza / Terminal)',
    province: 'Bataan',
    mapsQuery: 'Orani Town Plaza, Orani, Bataan',
    coords: { lat: 14.8012, lng: 120.5382 },
    zone: 'bataan-north',
  },
  {
    id: 'samal',
    label: 'Samal (Town Proper / Highway)',
    province: 'Bataan',
    mapsQuery: 'Samal Municipal Hall, Samal, Bataan',
    coords: { lat: 14.7692, lng: 120.5425 },
    zone: 'bataan-central',
  },
  {
    id: 'abucay',
    label: 'Abucay (MMDBCSI / Town Proper)',
    province: 'Bataan',
    mapsQuery: 'Mother Margherita De Brincat Catholic School, Abucay, Bataan',
    coords: { lat: 14.7215, lng: 120.5342 },
    zone: 'bataan-central',
  },
  {
    id: 'balanga',
    label: 'Balanga City (Bataan Transit / Plaza)',
    province: 'Bataan',
    mapsQuery: 'Balanga City Plaza, Balanga, Bataan',
    coords: { lat: 14.6788, lng: 120.5396 },
    zone: 'bataan-central',
  },
  {
    id: 'pilar',
    label: 'Pilar (Ala-uli / Town Proper)',
    province: 'Bataan',
    mapsQuery: 'Ala-uli Junction, Pilar, Bataan',
    coords: { lat: 14.6615, lng: 120.5561 },
    zone: 'bataan-central',
  },
  {
    id: 'orion',
    label: 'Orion (Town Proper / Wawa)',
    province: 'Bataan',
    mapsQuery: 'Orion Public Market, Orion, Bataan',
    coords: { lat: 14.6203, lng: 120.5808 },
    zone: 'bataan-south',
  },
  {
    id: 'limay',
    label: 'Limay (Town Proper)',
    province: 'Bataan',
    mapsQuery: 'Limay Municipal Hall, Limay, Bataan',
    coords: { lat: 14.5625, lng: 120.5985 },
    zone: 'bataan-south',
  },
  {
    id: 'mariveles',
    label: 'Mariveles (Town Proper / AFAB)',
    province: 'Bataan',
    mapsQuery: 'Mariveles Public Market, Mariveles, Bataan',
    coords: { lat: 14.4339, lng: 120.4861 },
    zone: 'bataan-south',
  },
  {
    id: 'bagac',
    label: 'Bagac (Town Proper)',
    province: 'Bataan',
    mapsQuery: 'Bagac Municipal Hall, Bagac, Bataan',
    coords: { lat: 14.6012, lng: 120.3915 },
    zone: 'bataan-west',
  },
  {
    id: 'morong',
    label: 'Morong (Town Proper)',
    province: 'Bataan',
    mapsQuery: 'Morong Municipal Hall, Morong, Bataan',
    coords: { lat: 14.6784, lng: 120.2644 },
    zone: 'bataan-west',
  },
  // Pampanga Hubs
  {
    id: 'guagua',
    label: 'Guagua (Public Market / JASA)',
    province: 'Pampanga',
    mapsQuery: 'Guagua Public Market, Guagua, Pampanga',
    coords: { lat: 14.9667, lng: 120.6333 },
    zone: 'pampanga-west',
  },
  {
    id: 'lubao',
    label: 'Lubao (JASA / Sta. Cruz)',
    province: 'Pampanga',
    mapsQuery: 'Lubao Municipal Hall, Lubao, Pampanga',
    coords: { lat: 14.9389, lng: 120.5811 },
    zone: 'pampanga-west',
  },
  {
    id: 'san-fernando',
    label: 'City of San Fernando (Intersection)',
    province: 'Pampanga',
    mapsQuery: 'San Fernando Intersection, City of San Fernando, Pampanga',
    coords: { lat: 15.0286, lng: 120.6897 },
    zone: 'pampanga-central',
  },
  {
    id: 'angeles-dau',
    label: 'Angeles City / Dau Terminal',
    province: 'Pampanga',
    mapsQuery: 'Dau Bus Terminal, Mabalacat, Pampanga',
    coords: { lat: 15.1748, lng: 120.5897 },
    zone: 'pampanga-north',
  },
];

export type GwaBand = '90-plus' | '85-89' | '80-84' | '75-79';

export interface InstitutionSupportProfile {
  isFreeTuitionEligible: boolean;
  tuitionBadge: string;
  tuitionEstimate: string;
  tuitionNote: string;
  admissionsNotes?: string;
  usefulInfo: readonly string[];
  scholarshipTags: string[];
  applicationWindow: string;
  entranceRequirement: string;
}

const FREE_TUITION_IDS = new Set([
  'bpsu',
  'pup-bataan',
  'psu',
  'psau',
  'mcc',
  'cca',
  'ccsfp',
  'gcc',
  'naap-basa',
  'updepp',
  'limay-polytechnic',
]);

export function getInstitutionSupportProfile(
  institution: InstitutionProfile,
  program?: CollegeProgram,
): InstitutionSupportProfile {
  const isClosed =
    institution.verificationStatus === 'Reported Closed / Unverified';
  const isFreeTuition =
    !isClosed &&
    (institution.sector === 'Public' || FREE_TUITION_IDS.has(institution.id));

  let tuitionBadge = 'Private Tuition · Scholarships Available';
  let tuitionNote =
    'Private college tuition applies; ask about CHED UniFAST TES/TDP grants, Iskolar ng Bataan, or academic honors discounts.';

  if (isClosed) {
    tuitionBadge = 'Verify Status Directly';
    tuitionNote =
      'Marked closed or unverified in current checks; do not pay fees without official CHED verification.';
  } else if (isFreeTuition) {
    tuitionBadge = 'Potential RA 10931 Coverage';
    tuitionNote =
      'Republic Act No. 10931 may cover tuition and other school fees at qualifying public higher education institutions for eligible students. Coverage depends on statutory conditions, student eligibility, and the institution/campus; confirm directly before enrolling.';
  } else if (institution.id === 'maap') {
    tuitionBadge = 'Full Cadet Sponsorship Available';
    tuitionNote =
      'Selective maritime academy offering full scholarship sponsorship to qualified cadets; confirm medical and service agreements.';
  } else if (institution.id === 'laverdad') {
    tuitionBadge = 'Scholarship-Supported College';
    tuitionNote =
      'Known for full/partial study grants for qualified applicants; confirm current scholarship screening dates.';
  }

  const scholarshipTags: string[] = [];
  if (isFreeTuition) {
    scholarshipTags.push('Check RA 10931 eligibility and campus coverage');
  }
  if (!isClosed && institution.province === 'Bataan') {
    scholarshipTags.push('Iskolar ng Bataan (Bataan residents)');
  }
  if (!isClosed) {
    scholarshipTags.push('CHED UniFAST / TES');
  }
  if (
    !isClosed &&
    program &&
    (program.strandId === 'stem' ||
      (program.strandId === 'ict' &&
        /computer science|information technology|information systems|data|cyber/i.test(
          program.name,
        )))
  ) {
    scholarshipTags.push('DOST-SEI S&T Priority Check');
  }

  let applicationWindow = 'Dec – Jul (Rolling / Per Semester)';
  let entranceRequirement =
    'Online/walk-in application, Form 138 grade review, and placement test or interview';

  if (isClosed) {
    applicationWindow = 'Unverified / Inactive';
    entranceRequirement = 'Confirm active CHED recognition before applying';
  } else if (institution.id === 'maap') {
    applicationWindow = 'Aug – Jan (Early National Screening)';
    entranceRequirement =
      'MAAP Entrance Exam, neuro-psychological, medical exam, and interview';
  } else if (institution.id === 'updepp') {
    applicationWindow = 'UPCAT Cycle (~1 Yr Prior, Grade 11–12)';
    entranceRequirement =
      'UPCAT admission test + Form 137/138 academic evaluation via upcat.up.edu.ph';
  } else if (institution.sector === 'Public') {
    if (['cca', 'ccsfp', 'mcc', 'gcc', 'limay-polytechnic'].includes(institution.id)) {
      applicationWindow = 'Jan – May (Check Local Residency Rules)';
      entranceRequirement =
        'Local college assessment, interview, and city/municipal residency proof';
    } else {
      applicationWindow = 'Nov – Mar (Check State University Portal Early)';
      entranceRequirement =
        'University Admission Test / CET + Form 138 grade cutoff';
    }
  }

  const tuitionEstimate =
    institution.tuitionEstimate ??
    (isClosed
      ? 'Unverified — confirm active school status first'
      : isFreeTuition
        ? 'Free Tuition (RA 10931 Eligible) · Confirm minor lab/misc fees'
        : 'Private Tuition · Request current semester fee assessment from school');

  const usefulInfo: readonly string[] =
    institution.usefulInfo ??
    (isFreeTuition
      ? [
          'Ask about RA 10931 Free Higher Education and CHED UniFAST Tertiary Education Subsidy (TES).',
          'Prepare Form 138, PSA Birth Certificate, Good Moral Certificate, and entrance exam permit early.',
        ]
      : []);

  return {
    isFreeTuitionEligible: isFreeTuition,
    tuitionBadge,
    tuitionEstimate,
    tuitionNote,
    admissionsNotes: institution.admissionsNotes,
    usefulInfo,
    scholarshipTags,
    applicationWindow,
    entranceRequirement,
  };
}

export interface CommuteTarget {
  id: string;
  name: string;
  province: Province;
  location: string;
  kind: 'college' | 'tesda' | 'work';
  badgeLabel: string;
  parentInstitutionId?: string;
  branchId?: string;
}

const WORK_COMMUTE_TARGETS: readonly CommuteTarget[] = [
  {
    id: 'work-afab-mariveles',
    name: 'Freeport Area of Bataan (AFAB) — Hiring Hub',
    province: 'Bataan',
    location: 'AFAB Compound, Mariveles, Bataan',
    kind: 'work',
    badgeLabel: 'Employment Hub (Exit 3) · Manufacturing / IT-BPM / Logistics',
  },
  {
    id: 'work-peso-bataan',
    name: '1Bataan PESO & DOLE JobStart Desk (The Bunker)',
    province: 'Bataan',
    location: 'The Bunker, Capitol Compound, Balanga City, Bataan',
    kind: 'work',
    badgeLabel: 'PESO & DOLE JobStart Bataan · Job Fairs / Paid Internship',
  },
  {
    id: 'work-dti-bataan',
    name: 'DTI Negosyo Center & DOST PSTO — Bataan',
    province: 'Bataan',
    location: 'Capitol Compound, Balanga City, Bataan',
    kind: 'work',
    badgeLabel: 'Entrepreneurship & DICT Digital Jobs (Bataan)',
  },
  {
    id: 'work-clark-freeport',
    name: 'Clark Freeport Zone (CDC) — Employment Hub',
    province: 'Pampanga',
    location: 'Clark Freeport Zone, Mabalacat / Angeles City, Pampanga',
    kind: 'work',
    badgeLabel: 'Employment Hub (Exit 3) · Aviation / IT-BPM / Hospitality',
  },
  {
    id: 'work-peso-pampanga',
    name: 'PESO Pampanga, DOLE JobStart, DA YFC & DOST Region III',
    province: 'Pampanga',
    location: 'Capitol Compound & Maimpis, City of San Fernando, Pampanga',
    kind: 'work',
    badgeLabel: 'Regional Employment, YFC Agribusiness & DOST Grants',
  },
  {
    id: 'work-dti-pampanga',
    name: 'DTI Negosyo Center — Pampanga Hub',
    province: 'Pampanga',
    location: 'City of San Fernando, Pampanga',
    kind: 'work',
    badgeLabel: 'Entrepreneurship (Exit 4) · Startup Mentoring & BN Registration',
  },
];

export function getAllCommuteTargets(): CommuteTarget[] {
  const colleges: CommuteTarget[] = Object.values(INSTITUTIONS)
    .filter(
      (inst) =>
        inst.verificationStatus !== 'Reported Closed / Unverified' &&
        !inst.location.toLowerCase().includes('no verified'),
    )
    .map((inst) => ({
      id: inst.id,
      name: inst.name,
      province: inst.province,
      location: inst.location,
      kind: 'college',
      badgeLabel: getInstitutionSupportProfile(inst).tuitionBadge,
      parentInstitutionId: inst.id,
    }));

  const seenIds = new Set(colleges.map((c) => c.id));
  const tesdaCenters: CommuteTarget[] = TESDA_CENTERS.filter(
    (center) => !seenIds.has(center.id),
  ).map((center: TesdaCenter) => ({
    id: center.id,
    name: center.name,
    province: center.province,
    location: center.location,
    kind: 'tesda',
    badgeLabel:
      isPotentialFreeTvetProvider(center)
        ? 'Potential Free TVET (RA 10931) · verify eligibility and funding'
        : center.id === 'tesda-bataan-office'
          ? 'Scholarship and assessment information desk'
          : 'Private TVI · ask about current scholarship slots',
  }));

  return [...colleges, ...tesdaCenters, ...WORK_COMMUTE_TARGETS];
}

export function getCommuteTargetById(
  id: string,
  preferredBranchId?: string,
): CommuteTarget | undefined {
  const workTarget = WORK_COMMUTE_TARGETS.find((w) => w.id === id);
  if (workTarget) {
    return workTarget;
  }

  const resolved = resolveInstitutionRef(id, preferredBranchId);
  const inst = resolved.institution;
  const branch = resolved.branch;
  const tesda = getTesdaCenterById(id) ?? (inst ? getTesdaCenterById(inst.id) : undefined);

  if (inst && inst.verificationStatus !== 'Reported Closed / Unverified') {
    const activeName = branch ? `${inst.name} — ${branch.shortName}` : inst.name;
    const activeProvince = branch?.province ?? inst.province;
    const activeLocation = branch?.location ?? inst.location;
    return {
      id: inst.id,
      name: activeName,
      province: activeProvince,
      location: activeLocation,
      kind: tesda ? 'tesda' : 'college',
      badgeLabel: getInstitutionSupportProfile(inst).tuitionBadge,
      parentInstitutionId: inst.id,
      branchId: branch?.id,
    };
  }

  if (tesda) {
    return {
      id: tesda.id,
      name: tesda.name,
      province: tesda.province,
      location: tesda.location,
      kind: 'tesda',
      badgeLabel:
        isPotentialFreeTvetProvider(tesda)
          ? 'Potential Free TVET (RA 10931) · verify eligibility and funding'
          : tesda.id === 'tesda-bataan-office'
            ? 'Scholarship and assessment information desk'
            : 'Private TVI · ask about current scholarship slots',
    };
  }

  return undefined;
}

export interface CommutePlan {
  originLabel: string;
  originMapsQuery: string;
  destinationLabel: string;
  googleMapsUrl: string;
  estimatedTime: string;
  regularFareRange: string;
  studentFareRange: string;
  roundTripRegularFareRange: string;
  roundTripStudentFareRange: string;
  monthlyStudentFareRange: string;
  monthlyStudentFareMinPhp: number;
  monthlyStudentFareMaxPhp: number;
  nearbyDormEstimate: string;
  commuteVerdict:
    | 'Daily Commute Friendly'
    | 'Moderate Commute'
    | 'Long Commute / Consider Dorm';
  steps: string[];
  costTip: string;
}

type DestinationArea =
  | 'balanga'
  | 'abucay'
  | 'orani'
  | 'dinalupihan'
  | 'bagac'
  | 'orion-limay'
  | 'mariveles'
  | 'san-fernando-bacolor'
  | 'guagua-lubao'
  | 'floridablanca'
  | 'angeles-clark'
  | 'apalit'
  | 'san-luis-east'
  | 'magalang-arayat';

function resolveDestinationArea(target: {
  id: string;
  name: string;
  province: Province;
  location: string;
}): {
  area: DestinationArea;
  mapsDestination: string;
} {
  const loc = `${target.name} ${target.location}`.toLowerCase();

  if (target.province === 'Bataan') {
    if (loc.includes('mariveles') || loc.includes('kamaya')) {
      return {
        area: 'mariveles',
        mapsDestination: `${target.name}, Mariveles, Bataan`,
      };
    }
    if (loc.includes('bagac') && !loc.includes('balanga')) {
      return {
        area: 'bagac',
        mapsDestination: `${target.name}, Bagac, Bataan`,
      };
    }
    if (loc.includes('orion') || loc.includes('limay') || loc.includes('wawa')) {
      return {
        area: 'orion-limay',
        mapsDestination: `${target.name}, ${loc.includes('limay') ? 'Limay' : 'Orion'}, Bataan`,
      };
    }
    if (loc.includes('abucay') && !loc.includes('balanga')) {
      return {
        area: 'abucay',
        mapsDestination: `${target.name}, Abucay, Bataan`,
      };
    }
    if (loc.includes('orani') && !loc.includes('balanga')) {
      return {
        area: 'orani',
        mapsDestination: `${target.name}, Orani, Bataan`,
      };
    }
    if (loc.includes('dinalupihan') && !loc.includes('balanga')) {
      return {
        area: 'dinalupihan',
        mapsDestination: `${target.name}, Dinalupihan, Bataan`,
      };
    }
    return {
      area: 'balanga',
      mapsDestination: `${target.name}, Balanga, Bataan`,
    };
  }

  if (loc.includes('floridablanca') || loc.includes('basa air base') || loc.includes('palmayo')) {
    return {
      area: 'floridablanca',
      mapsDestination: `${target.name}, Floridablanca, Pampanga`,
    };
  }
  if (loc.includes('bacolor') || loc.includes('san fernando') || loc.includes('santo tomas') || loc.includes('sto. tomas')) {
    return {
      area: 'san-fernando-bacolor',
      mapsDestination: `${target.name}, ${loc.includes('bacolor') ? 'Bacolor' : loc.includes('tomas') ? 'Santo Tomas' : 'City of San Fernando'}, Pampanga`,
    };
  }
  if (loc.includes('angeles') || loc.includes('mabalacat') || loc.includes('clark') || loc.includes('porac')) {
    return {
      area: 'angeles-clark',
      mapsDestination: `${target.name}, Pampanga`,
    };
  }
  if (loc.includes('guagua') || loc.includes('santa rita') || loc.includes('lubao')) {
    return {
      area: 'guagua-lubao',
      mapsDestination: `${target.name}, ${loc.includes('lubao') ? 'Lubao' : 'Guagua'}, Pampanga`,
    };
  }
  if (loc.includes('san luis') || loc.includes('candaba')) {
    return {
      area: 'san-luis-east',
      mapsDestination: `${target.name}, ${loc.includes('candaba') ? 'Candaba' : 'San Luis'}, Pampanga`,
    };
  }
  if (loc.includes('apalit')) {
    return {
      area: 'apalit',
      mapsDestination: `${target.name}, Apalit, Pampanga`,
    };
  }
  if (loc.includes('magalang') || loc.includes('santa ana') || loc.includes('arayat') || loc.includes('mexico')) {
    return {
      area: 'magalang-arayat',
      mapsDestination: `${target.name}, Pampanga`,
    };
  }
  return {
    area: 'san-fernando-bacolor',
    mapsDestination: `${target.name}, Pampanga`,
  };
}

export function buildGoogleMapsRouteUrl(
  originQuery: string,
  destinationQuery: string,
): string {
  const cleanOrigin = originQuery.trim() || 'Balanga City, Bataan';
  const cleanDest = destinationQuery.trim();
  const params = new URLSearchParams({
    api: '1',
    origin: cleanOrigin,
    destination: cleanDest,
    travelmode: 'transit',
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function inferNearestZoneFromCoords(
  lat: number,
  lng: number,
): { zone: OriginPreset['zone']; nearestLabel: string } {
  let bestPreset = ORIGIN_PRESETS[0];
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (const preset of ORIGIN_PRESETS) {
    const dLat = lat - preset.coords.lat;
    const dLng = lng - preset.coords.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestPreset = preset;
    }
  }

  return {
    zone: bestPreset.zone,
    nearestLabel: bestPreset.label,
  };
}

function parseGpsCoordinateText(
  originText: string,
): { lat: number; lng: number } | null {
  const match = originText
    .trim()
    .match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (!match) return null;
  const lat = Number.parseFloat(match[1]);
  const lng = Number.parseFloat(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

function inferOriginZone(
  originText: string,
  preset?: OriginPreset,
): OriginPreset['zone'] {
  if (preset) return preset.zone;

  const gps = parseGpsCoordinateText(originText);
  if (gps) {
    return inferNearestZoneFromCoords(gps.lat, gps.lng).zone;
  }

  const q = originText.toLowerCase();
  if (/dinalupihan|layac|hermosa|orani/.test(q)) return 'bataan-north';
  if (/abucay|samal|balanga|pilar/.test(q)) return 'bataan-central';
  if (/orion|limay|mariveles|wawa/.test(q)) return 'bataan-south';
  if (/bagac|morong/.test(q)) return 'bataan-west';
  if (/guagua|lubao|floridablanca|sasmuan|santa rita/.test(q)) return 'pampanga-west';
  if (/angeles|mabalacat|dau|clark|magalang|arayat/.test(q)) return 'pampanga-north';
  if (/apalit|macabebe|masantol|san luis|candaba/.test(q)) return 'pampanga-south';
  if (/san fernando|bacolor|mexico/.test(q)) return 'pampanga-central';
  return 'bataan-central';
}

export function buildCommutePlan(
  originInput: string,
  destination:
    | InstitutionProfile
    | CommuteTarget
    | { id: string; name: string; province: Province; location: string },
  selectedPresetId?: string,
): CommutePlan {
  const preset = ORIGIN_PRESETS.find((p) => p.id === selectedPresetId);
  const customTrimmed = originInput.trim();
  const gpsCoords = customTrimmed ? parseGpsCoordinateText(customTrimmed) : null;

  const originLabel = gpsCoords
    ? `Current GPS Location (near ${inferNearestZoneFromCoords(gpsCoords.lat, gpsCoords.lng).nearestLabel.split(' (')[0]})`
    : customTrimmed || preset?.label || 'Abucay / Balanga, Bataan';

  const originMapsQuery = gpsCoords
    ? `${gpsCoords.lat.toFixed(6)},${gpsCoords.lng.toFixed(6)}`
    : customTrimmed || preset?.mapsQuery || 'Balanga City, Bataan';

  const zone = inferOriginZone(customTrimmed || originLabel, customTrimmed ? undefined : preset);

  const { area, mapsDestination } = resolveDestinationArea(destination);
  const googleMapsUrl = buildGoogleMapsRouteUrl(originMapsQuery, mapsDestination);

  let estimatedTime = '25–45 mins';
  let minFare = 25;
  let maxFare = 45;
  let commuteVerdict: CommutePlan['commuteVerdict'] = 'Daily Commute Friendly';
  let steps: string[] = [];

  if (area === 'balanga' || area === 'abucay') {
    const isAbucayDest = area === 'abucay';
    if (zone === 'bataan-central') {
      estimatedTime = '15–30 mins';
      minFare = 15;
      maxFare = 35;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, board a jeepney or mini-bus plying the ${isAbucayDest ? 'Abucay / Orani' : 'Balanga City'} National Road or Roman Superhighway route.`,
        `Alight near ${isAbucayDest ? 'Abucay Town Proper / Dominican Ave.' : 'Balanga Bus Terminal or Capitol Drive'}, then walk or take a short tricycle ride to ${destination.name}.`,
      ];
    } else if (zone === 'bataan-north') {
      estimatedTime = '30–50 mins';
      minFare = 35;
      maxFare = 60;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, ride a Balanga-bound jeepney, e-jeep, or Genesis / Bataan Transit bus along Roman Superhighway or National Road.`,
        `Ask the driver/conductor to drop you near ${isAbucayDest ? 'Abucay Crossing / Letran' : 'Balanga Terminal / Capitol Drive'}, then transfer by tricycle if off the main road.`,
      ];
    } else if (zone === 'bataan-south') {
      estimatedTime = '40–75 mins';
      minFare = 45;
      maxFare = 95;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, take a Balanga-bound bus (Genesis / Bataan Transit) or northbound jeepney along Roman Superhighway.`,
        `Get off at Balanga Terminal (or continue north via jeepney if heading to Abucay), then take a short local tricycle to ${destination.name}.`,
      ];
    } else if (zone === 'bataan-west') {
      estimatedTime = '45–75 mins';
      minFare = 50;
      maxFare = 90;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, ride a Bagac/Morong–Balanga jeepney or mini-bus heading out via Gov. J.J. Linao National Road toward Pilar/Balanga.`,
        `Alight at Balanga Terminal and take a local jeepney or tricycle straight to ${destination.name}.`,
      ];
    } else {
      estimatedTime = '60–95 mins';
      minFare = 85;
      maxFare = 140;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, take a Balanga/Mariveles-bound bus (Genesis / Bataan Transit) via San Fernando Intersection and Layac Junction.`,
        `Alight at ${isAbucayDest ? 'Abucay Crossing' : 'Balanga Bus Terminal'} and transfer via local tricycle to ${destination.name}.`,
      ];
    }
  } else if (area === 'orion-limay') {
    if (zone === 'bataan-south') {
      estimatedTime = '15–30 mins';
      minFare = 15;
      maxFare = 38;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, ride a Balanga-bound or Mariveles-bound jeepney/bus along Roman Superhighway or National Road.`,
        `Alight at ${destination.location.includes('Wawa') ? 'Orion Town Proper / Wawa junction' : 'Orion / Limay junction'}, then take a short tricycle ride to ${destination.name}.`,
      ];
    } else if (zone === 'bataan-central') {
      estimatedTime = '20–40 mins';
      minFare = 25;
      maxFare = 50;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, board a Mariveles-bound Genesis/Bataan Transit bus or south-bound Orion/Limay jeepney via Pilar.`,
        `Ask the driver to drop you at ${destination.location.includes('Wawa') ? 'Orion Crossing / Wawa' : 'Orion or Limay highway stop'}, then ride a tricycle to ${destination.name}.`,
      ];
    } else if (zone === 'bataan-north' || zone === 'bataan-west') {
      estimatedTime = '45–75 mins';
      minFare = 50;
      maxFare = 95;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, take a Balanga-bound or direct Mariveles-bound bus (Genesis / Bataan Transit) along Roman Superhighway.`,
        `Transfer at Balanga Terminal if needed to an Orion/Limay jeepney and drop off near ${destination.name}.`,
      ];
    } else {
      estimatedTime = '1 hr 15 mins – 1 hr 50 mins';
      minFare = 105;
      maxFare = 175;
      commuteVerdict = 'Long Commute / Consider Dorm';
      steps = [
        `From ${originLabel}, board a Mariveles-bound bus (Genesis / Bataan Transit) via JASA, Layac, and Roman Superhighway.`,
        `Ask the conductor for ${destination.location.includes('Wawa') ? 'Orion / Wawa' : 'Orion or Limay'} drop-off, then take a short tricycle to ${destination.name}.`,
      ];
    }
  } else if (area === 'orani' || area === 'dinalupihan') {
    const isOrani = area === 'orani';
    if (zone === 'bataan-north') {
      estimatedTime = '15–30 mins';
      minFare = 15;
      maxFare = 35;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, ride a ${isOrani ? 'Balanga/Orani' : 'Dinalupihan/Olongapo'}-bound jeepney along National Road or Roman Superhighway.`,
        `Walk or take a short tricycle near ${isOrani ? 'Orani Town Plaza / Paraiso' : 'Dinalupihan Town Proper / Rizal St.'} to reach ${destination.name}.`,
      ];
    } else if (zone === 'bataan-central' || zone === 'pampanga-west') {
      estimatedTime = '25–50 mins';
      minFare = 30;
      maxFare = 65;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `Take a northbound bus (San Fernando / Olongapo route) or town-to-town jeepney along National Road / Layac.`,
        `Alight at ${isOrani ? 'Orani Crossing / Town Plaza' : 'Dinalupihan Public Market'} and take a short tricycle to ${destination.name}.`,
      ];
    } else {
      estimatedTime = '55–90 mins';
      minFare = 65;
      maxFare = 120;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `Ride a northbound bus/UV toward San Fernando or Olongapo along Roman Superhighway.`,
        `Drop off at ${isOrani ? 'Orani Crossing' : 'Layac Junction / Dinalupihan Market'} and transfer to a tricycle going to ${destination.name}.`,
      ];
    }
  } else if (area === 'bagac') {
    if (zone === 'bataan-west') {
      estimatedTime = '15–30 mins';
      minFare = 15;
      maxFare = 35;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, take a Bagac-bound jeepney or tricycle along Gov. J.J. Linao National Road.`,
        `Drop off at Bagac Town Proper / Brgy. Parang to reach ${destination.name}.`,
      ];
    } else if (zone === 'bataan-central') {
      estimatedTime = '40–65 mins';
      minFare = 40;
      maxFare = 70;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, travel to Balanga City Transit Terminal or Ala-uli Junction in Pilar.`,
        `Board a Bagac-bound jeepney or mini-bus via Gov. J.J. Linao National Road directly to ${destination.name}.`,
      ];
    } else if (zone === 'bataan-north' || zone === 'bataan-south') {
      estimatedTime = '55–85 mins';
      minFare = 60;
      maxFare = 110;
      commuteVerdict = 'Moderate Commute';
      steps = [
        `From ${originLabel}, ride a Balanga-bound bus or jeepney along Roman Superhighway to Balanga Terminal (or Ala-uli, Pilar).`,
        `Transfer to a Bagac-bound jeepney or mini-bus heading west via Gov. J.J. Linao National Road to ${destination.name}.`,
      ];
    } else {
      estimatedTime = '1 hr 25 mins – 2 hrs';
      minFare = 115;
      maxFare = 190;
      commuteVerdict = 'Long Commute / Consider Dorm';
      steps = [
        `From ${originLabel}, ride a Balanga-bound bus (Genesis / Bataan Transit) via Layac Junction.`,
        `Transfer at Balanga Terminal to a Bagac-bound jeepney or mini-bus along Gov. J.J. Linao National Road.`,
      ];
    }
  } else if (area === 'mariveles') {
    if (zone === 'bataan-south') {
      estimatedTime = '20–45 mins';
      minFare = 20;
      maxFare = 50;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, take a Mariveles-bound bus or jeepney heading south along Roman Superhighway.`,
        `Alight at Mariveles Town / AFAB gate (or Alas-asin/Kamaya Point junction for MAAP; Brgy. Camaya for TESDA RTC-Mariveles) and transfer via local shuttle/tricycle.`,
      ];
    } else if (zone === 'bataan-central' || zone === 'bataan-north') {
      estimatedTime = '65–110 mins';
      minFare = 75;
      maxFare = 135;
      commuteVerdict = 'Long Commute / Consider Dorm';
      steps = [
        `Ride a Mariveles-bound Genesis or Bataan Transit bus along Roman Superhighway via Balanga, Orion, and Limay.`,
        `Drop off near AFAB / Brgy. Camaya (or Kamaya Point road for MAAP); many northern/central Bataan learners check dorms or TESDA trainee quarters here.`,
      ];
    } else {
      estimatedTime = '1 hr 45 mins – 2 hrs 30 mins';
      minFare = 150;
      maxFare = 230;
      commuteVerdict = 'Long Commute / Consider Dorm';
      steps = [
        `From ${originLabel}, take a direct Mariveles-bound bus (Genesis / Bataan Transit) via JASA and Roman Superhighway.`,
        `Consider nearby student housing in Mariveles (AFAB / Poblacion) for daily training or classes.`,
      ];
    }
  } else {
    // Pampanga destinations
    const isAngeles = area === 'angeles-clark';
    const isGuagua = area === 'guagua-lubao';
    const isFlorida = area === 'floridablanca';
    const isApalit = area === 'apalit';
    const isSanLuis = area === 'san-luis-east';
    const isMagalang = area === 'magalang-arayat';

    if (zone.startsWith('pampanga-')) {
      estimatedTime = isAngeles || isMagalang || isApalit || isSanLuis ? '30–65 mins' : '15–40 mins';
      minFare = isFlorida && zone === 'pampanga-west' ? 15 : 25;
      maxFare = isFlorida && zone === 'pampanga-west' ? 40 : 75;
      commuteVerdict = 'Daily Commute Friendly';
      steps = [
        `From ${originLabel}, board a jeepney or modern PUV heading toward ${
          isAngeles
            ? 'Angeles City / Dau Terminal / Clark'
            : isFlorida
              ? 'Floridablanca Town Proper / Basa Air Base'
              : isGuagua
                ? 'Guagua Public Market / Lubao (JASA)'
                : isApalit
                  ? 'Apalit / MacArthur Highway'
                  : isSanLuis
                    ? 'San Fernando Intersection or Candaba/San Luis route'
                    : isMagalang
                      ? 'San Fernando Intersection or Magalang/Arayat/Mexico terminal'
                      : 'San Fernando Intersection / Bacolor (JASA)'
        }.`,
        `Take a short connecting jeepney or tricycle directly to ${destination.name}.`,
      ];
    } else {
      // From Bataan to Pampanga
      if (isFlorida) {
        estimatedTime = zone === 'bataan-north' ? '35–55 mins' : '55–85 mins';
        minFare = zone === 'bataan-north' ? 45 : 65;
        maxFare = zone === 'bataan-north' ? 80 : 115;
        commuteVerdict = zone === 'bataan-north' ? 'Daily Commute Friendly' : 'Moderate Commute';
        steps = [
          `From ${originLabel}, ride a bus or jeepney passing Layac Junction toward Dinalupihan / Floridablanca (or transfer at Layac/Lubao for Floridablanca-bound jeepneys).`,
          `Drop off near Floridablanca Town Proper / Basa Air Base / Palmayo and take a short tricycle ride to ${destination.name}.`,
        ];
      } else if (isGuagua) {
        estimatedTime = zone === 'bataan-north' ? '35–55 mins' : '55–85 mins';
        minFare = zone === 'bataan-north' ? 50 : 75;
        maxFare = zone === 'bataan-north' ? 85 : 130;
        commuteVerdict = zone === 'bataan-north' ? 'Daily Commute Friendly' : 'Moderate Commute';
        steps = [
          `From ${originLabel}, ride a San Fernando / Pampanga-bound bus (Genesis / Bataan Transit) or UV Express passing through Layac Junction and JASA (Olongapo–Gapan Road).`,
          `Alight at Lubao / Sta. Catalina or Guagua along JASA and take a short jeepney or tricycle to ${destination.name}.`,
        ];
      } else if (area === 'san-fernando-bacolor') {
        estimatedTime = zone === 'bataan-north' ? '45–70 mins' : '65–105 mins';
        minFare = zone === 'bataan-north' ? 65 : 95;
        maxFare = zone === 'bataan-north' ? 110 : 165;
        commuteVerdict = zone === 'bataan-north' ? 'Moderate Commute' : 'Long Commute / Consider Dorm';
        steps = [
          `From ${originLabel}, take a San Fernando / Cubao / Pasay bus (Genesis or Bataan Transit) via Layac and JASA.`,
          `Drop off at Bacolor (for Pampanga State U Main) or San Fernando Intersection (SM Pampanga / Robinsons Starmills), then ride a MacArthur Highway or city jeepney to ${destination.name}.`,
        ];
      } else {
        estimatedTime = '1 hr 15 mins – 2 hrs';
        minFare = 95;
        maxFare = 190;
        commuteVerdict = 'Long Commute / Consider Dorm';
        steps = [
          `From ${originLabel}, ride a bus or UV Express to San Fernando Intersection (via JASA) or Dau Terminal (via SCTEX from Layac/Subic).`,
          `Transfer at ${
            isAngeles
              ? 'San Fernando or Dau Terminal to an Angeles City / Clark jeepney'
              : isApalit
                ? 'San Fernando Intersection to a Manila/Apalit-bound jeepney along MacArthur Highway'
                : isSanLuis
                  ? 'San Fernando Intersection (Robinsons Starmills / Intersection) to a San Luis / Candaba-bound jeepney'
                  : 'San Fernando Intersection to a Magalang/Arayat/Sta. Ana/Mexico jeepney'
          } heading to ${destination.name}.`,
        ];
      }
    }
  }

  const studentMin = Math.max(11, Math.round(minFare * 0.8));
  const studentMax = Math.max(15, Math.round(maxFare * 0.8));
  const monthlyMin = studentMin * 2 * 20;
  const monthlyMax = studentMax * 2 * 20;
  const nearbyDormEstimate =
    area === 'angeles-clark' || area === 'san-fernando-bacolor'
      ? 'PHP 2,500–4,800/mo bedspace'
      : area === 'mariveles'
        ? 'PHP 1,800–3,500/mo bedspace'
        : 'PHP 2,000–3,800/mo bedspace';

  return {
    originLabel,
    originMapsQuery,
    destinationLabel: destination.name,
    googleMapsUrl,
    estimatedTime,
    regularFareRange: `PHP ${minFare}–${maxFare}`,
    studentFareRange: `PHP ${studentMin}–${studentMax}`,
    roundTripRegularFareRange: `PHP ${minFare * 2}–${maxFare * 2}`,
    roundTripStudentFareRange: `PHP ${studentMin * 2}–${studentMax * 2}`,
    monthlyStudentFareRange: `PHP ${monthlyMin.toLocaleString('en-US')}–${monthlyMax.toLocaleString('en-US')}`,
    monthlyStudentFareMinPhp: monthlyMin,
    monthlyStudentFareMaxPhp: monthlyMax,
    nearbyDormEstimate,
    commuteVerdict,
    steps,
    costTip:
      'Estimates reflect standard PUV/bus fares. Present your valid School ID for the 20% Student Fare Discount (RA 11314); short last-mile tricycle rides add PHP 20–50.',
  };
}

export function buildCommutePlanForBranch(
  originInput: string,
  institution: InstitutionProfile,
  branch?: CampusBranch,
  selectedPresetId?: string,
): CommutePlan {
  const destination = branch
    ? {
        id: branch.id,
        name: `${institution.name} — ${branch.shortName}`,
        province: branch.province,
        location: branch.location,
      }
    : institution;
  return buildCommutePlan(originInput, destination, selectedPresetId);
}

export interface AdmissionFitResult {
  verdictTitle: string;
  verdictTone: 'strong' | 'moderate' | 'caution';
  trackFitText: string;
  gradeAndScholarshipText: string;
  bridgingNote: string;
}

export function evaluateAdmissionFit({
  program,
  studentTrack,
  gwaBand,
}: {
  program: CollegeProgram;
  studentTrack: StrandId;
  gwaBand: GwaBand;
}): AdmissionFitResult {
  const userPathway = getStrandById(studentTrack);
  const programPathway = getStrandById(program.strandId);
  const userCode = userPathway?.code ?? studentTrack.toUpperCase();
  const targetCode = programPathway?.code ?? program.strandId.toUpperCase();

  return {
    verdictTitle: 'Directory category only',
    verdictTone: 'caution',
    trackFitText: `${program.name} is grouped under the ${targetCode} previous-curriculum category in this directory. Your selected category is ${userCode}. This grouping is a browsing aid—not a DepEd equivalency, college admission rule, or guarantee of eligibility.`,
    gradeAndScholarshipText: `Your selected GWA band (${gwaBand}) is only a planning reference. Each college and scholarship provider sets its own grade requirements, selection criteria, and application schedule. Check the current official requirements before applying.`,
    bridgingNote: `Ask the admissions office whether ${program.name} is open to applicants from your SHS curriculum and whether the college requires specific subjects, entrance tests, interviews, or bridging classes. Requirements vary by institution and program.`,
  };
}

export function generateAdmissionLetterTemplate({
  studentName,
  programName,
  schoolName,
}: {
  studentName?: string;
  studentTrack: StrandId;
  programName: string;
  schoolName?: string;
}): string {
  const cleanName = studentName?.trim() || '[Your Full Name]';
  const cleanSchool = schoolName?.trim() || '[Name of Target University / College]';

  return `Date: [Month Day, Year]

The Admissions Office
${cleanSchool}

Subject: Application for College Admission — ${programName}

Dear Admissions Committee,

I am a Grade 12 student from Mother Margherita De Brincat Catholic School, Inc. (MMDBCSI), writing to express my interest in applying for admission to the ${programName} program for the upcoming academic year.

My Senior High School learning experiences have strengthened my interest in ${programName}. I would be grateful for the opportunity to continue my studies at ${cleanSchool} and contribute positively to your academic community.

Attached with this application are my initial requirements (Form 138 / Grade 11–12 report card, Certificate of Good Moral Character, PSA Birth Certificate copy, and ID photos), and I am ready to take the scheduled College Entrance Test or interview if required.

Thank you very much for your time and consideration.

Sincerely,

${cleanName}
Grade 12 Student, MMDBCSI
[Your Contact Number] | [Your Email Address]`;
}

export type SavedEntryKind = 'program' | 'tesda' | 'work';

export interface ParsedSavedEntryId {
  kind: SavedEntryKind;
  rawId: string;
}

export function parseSavedEntryId(entryId: string): ParsedSavedEntryId {
  if (entryId.startsWith('tesda:')) {
    return { kind: 'tesda', rawId: entryId.slice('tesda:'.length) };
  }
  if (entryId.startsWith('work:')) {
    return { kind: 'work', rawId: entryId.slice('work:'.length) };
  }
  return { kind: 'program', rawId: entryId };
}

export interface ShortlistCompareRow {
  entryId: string;
  rawId: string;
  kind: SavedEntryKind;
  title: string;
  subtitle: string;
  provinceCity: string;
  pathwayType:
    | 'College Degree (Exit 1)'
    | 'TESDA NC / Diploma (Exit 2)'
    | 'Employment (Exit 3)'
    | 'Entrepreneurship (Exit 4)';
  estimatedTuitionLabel: string;
  monthlyTuitionMinPhp: number;
  monthlyTuitionMaxPhp: number;
  scholarshipOrSubsidy: string;
  commuteTargetId?: string;
  commuteTargetName: string;
  commutePlan?: CommutePlan;
  monthlyCommuteMinPhp: number;
  monthlyCommuteMaxPhp: number;
  requirementsSummary: string;
  netMonthlyMinPhp: number;
  netMonthlyMaxPhp: number;
  monthlyBudgetLabel: string;
  earningNote?: string;
  availableSchools?: InstitutionProfile[];
  selectedSchool?: InstitutionProfile;
  selectedBranch?: CampusBranch;
  program?: CollegeProgram;
  tesdaCourse?: TesdaQualification;
  workOpportunity?: WorkBusinessOpportunity;
  support?: InstitutionSupportProfile;
}

export interface MonthlyFamilyBudgetSummary {
  itemCount: number;
  minMonthlyOutOfPocketPhp: number;
  maxMonthlyOutOfPocketPhp: number;
  minMonthlyTuitionPhp: number;
  maxMonthlyTuitionPhp: number;
  minMonthlyCommutePhp: number;
  maxMonthlyCommutePhp: number;
  outOfPocketRangeLabel: string;
  tuitionRangeLabel: string;
  commuteRangeLabel: string;
  lowestOptionTitle: string | null;
  earningNotes: string[];
}

function formatPhpRange(min: number, max: number, suffix = '/mo'): string {
  const safeMin = Math.max(0, Math.round(min));
  const safeMax = Math.max(safeMin, Math.round(max));
  if (safeMin === 0 && safeMax === 0) {
    return `PHP 0${suffix}`;
  }
  if (safeMin === safeMax) {
    return `PHP ${safeMin.toLocaleString('en-US')}${suffix}`;
  }
  return `PHP ${safeMin.toLocaleString('en-US')}–${safeMax.toLocaleString('en-US')}${suffix}`;
}

export function resolveShortlistCompareRow({
  entryId,
  customOrigin,
  selectedPresetId,
  selectedSchoolByProgram = {},
  selectedBranchByProgram = {},
}: {
  entryId: string;
  customOrigin: string;
  selectedPresetId: string;
  selectedSchoolByProgram?: Record<string, string>;
  selectedBranchByProgram?: Record<string, string>;
}): ShortlistCompareRow | null {
  const parsed = parseSavedEntryId(entryId);

  if (parsed.kind === 'program') {
    const program = getProgramById(parsed.rawId);
    if (!program) return null;

    const availableSchools = program.offerings
      .map((o) => getInstitutionById(o.institutionId))
      .filter((inst): inst is InstitutionProfile => Boolean(inst))
      .filter((inst) => inst.verificationStatus !== 'Reported Closed / Unverified');

    const chosenId = selectedSchoolByProgram[program.id];
    const chosenSchool = chosenId ? getInstitutionById(chosenId) : undefined;
    const bataanPublic = availableSchools.find(
      (s) => s.province === 'Bataan' && s.sector === 'Public',
    );
    const selectedSchool =
      chosenSchool && chosenSchool.verificationStatus !== 'Reported Closed / Unverified'
        ? chosenSchool
        : bataanPublic ?? availableSchools[0];

    let selectedBranch: CampusBranch | undefined;
    if (selectedSchool?.campuses && selectedSchool.campuses.length > 0) {
      const chosenBranchId = selectedBranchByProgram[program.id];
      const matched = chosenBranchId
        ? selectedSchool.campuses.find((c) => c.id === chosenBranchId)
        : undefined;
      const offering = program.offerings.find((o) => o.institutionId === selectedSchool.id);
      selectedBranch = matched ?? getDefaultBranch(selectedSchool, offering?.branchIds?.[0]);
    }

    const support = selectedSchool
      ? getInstitutionSupportProfile(selectedSchool, program)
      : undefined;
    const commutePlan = selectedSchool
      ? buildCommutePlanForBranch(
          customOrigin,
          selectedSchool,
          selectedBranch,
          selectedPresetId,
        )
      : undefined;

    let monthlyTuitionMinPhp = 0;
    let monthlyTuitionMaxPhp = 0;
    let estimatedTuitionLabel = 'Confirm tuition directly with institution';

    if (selectedSchool && support) {
      if (support.isFreeTuitionEligible) {
        monthlyTuitionMinPhp = 0;
        monthlyTuitionMaxPhp = 0;
        estimatedTuitionLabel = 'PHP 0/mo est. (Potential RA 10931 Free Tuition)';
      } else if (selectedSchool.id === 'maap') {
        monthlyTuitionMinPhp = 0;
        monthlyTuitionMaxPhp = 500;
        estimatedTuitionLabel = 'Full Cadet Sponsorship (confirm misc/medical fees)';
      } else if (selectedSchool.id === 'laverdad') {
        monthlyTuitionMinPhp = 0;
        monthlyTuitionMaxPhp = 1500;
        estimatedTuitionLabel = 'PHP 0–1,500/mo est. (Scholarship-supported)';
      } else {
        monthlyTuitionMinPhp = 2800;
        monthlyTuitionMaxPhp = 5500;
        estimatedTuitionLabel = 'Est. PHP 2,800–5,500/mo (lower with UniFAST TES/grants)';
      }
    }

    const monthlyCommuteMinPhp = commutePlan?.monthlyStudentFareMinPhp ?? 0;
    const monthlyCommuteMaxPhp = commutePlan?.monthlyStudentFareMaxPhp ?? 0;
    const netMonthlyMinPhp = monthlyTuitionMinPhp + monthlyCommuteMinPhp;
    const netMonthlyMaxPhp = monthlyTuitionMaxPhp + monthlyCommuteMaxPhp;

    return {
      entryId,
      rawId: parsed.rawId,
      kind: 'program',
      title: program.name,
      subtitle: `${program.category} · Ref ${program.strandId.toUpperCase()}`,
      provinceCity: selectedBranch
        ? `${selectedBranch.shortName}, ${selectedBranch.province}`
        : selectedSchool
          ? `${selectedSchool.location.split(',')[0]}, ${selectedSchool.province}`
          : 'Bataan / Pampanga (Verify openings)',
      pathwayType: 'College Degree (Exit 1)',
      estimatedTuitionLabel,
      monthlyTuitionMinPhp,
      monthlyTuitionMaxPhp,
      scholarshipOrSubsidy: support
        ? support.scholarshipTags.join(' · ')
        : 'Confirm school scholarship & CHED UniFAST grants',
      commuteTargetId: selectedSchool?.id,
      commuteTargetName: selectedSchool
        ? `${selectedSchool.name}${selectedBranch ? ` — ${selectedBranch.shortName}` : ''}`
        : 'No local school selected',
      commutePlan,
      monthlyCommuteMinPhp,
      monthlyCommuteMaxPhp,
      requirementsSummary: support
        ? support.entranceRequirement
        : 'Form 138, Good Moral, PSA Birth Cert, Admission Test',
      netMonthlyMinPhp,
      netMonthlyMaxPhp,
      monthlyBudgetLabel: formatPhpRange(netMonthlyMinPhp, netMonthlyMaxPhp),
      availableSchools,
      selectedSchool,
      selectedBranch,
      program,
      support,
    };
  }

  if (parsed.kind === 'tesda') {
    const course = TESDA_PROGRAMS.find((c) => c.id === parsed.rawId);
    if (!course) return null;

    const primaryCenter = getTesdaCenterById(course.centerIds[0]);
    const isFreeTvet = primaryCenter ? isPotentialFreeTvetProvider(primaryCenter) : false;
    const target = primaryCenter ? getCommuteTargetById(primaryCenter.id) : undefined;
    const commutePlan = target
      ? buildCommutePlan(customOrigin, target, selectedPresetId)
      : undefined;

    const monthlyTuitionMinPhp = 0;
    const monthlyTuitionMaxPhp = isFreeTvet ? 0 : 1500;
    const estimatedTuitionLabel = isFreeTvet
      ? 'PHP 0/mo est. (Potential UAQTEA Free TVET)'
      : 'PHP 0–1,500/mo est. (Ask TWSP / PESFA scholarship slots)';
    const monthlyCommuteMinPhp = commutePlan?.monthlyStudentFareMinPhp ?? 0;
    const monthlyCommuteMaxPhp = commutePlan?.monthlyStudentFareMaxPhp ?? 0;
    const netMonthlyMinPhp = monthlyTuitionMinPhp + monthlyCommuteMinPhp;
    const netMonthlyMaxPhp = monthlyTuitionMaxPhp + monthlyCommuteMaxPhp;

    return {
      entryId,
      rawId: parsed.rawId,
      kind: 'tesda',
      title: course.title,
      subtitle: `${course.level} · ${course.durationHours}`,
      provinceCity: primaryCenter
        ? `${primaryCenter.shortName}, ${primaryCenter.province}`
        : 'Bataan / Pampanga TESDA Centers',
      pathwayType: 'TESDA NC / Diploma (Exit 2)',
      estimatedTuitionLabel,
      monthlyTuitionMinPhp,
      monthlyTuitionMaxPhp,
      scholarshipOrSubsidy: isFreeTvet
        ? 'UAQTEA (RA 10931 Free TVET) · TWSP · STEP Starter Toolkit'
        : 'TWSP / PESFA / STEP Scholarship Vouchers (Private TVI)',
      commuteTargetId: primaryCenter?.id,
      commuteTargetName: primaryCenter?.name ?? 'TESDA Center',
      commutePlan,
      monthlyCommuteMinPhp,
      monthlyCommuteMaxPhp,
      requirementsSummary:
        'Learner’s Profile, PSA Birth Cert, Form 138/SHS Diploma, 2x2 Photos, Barangay Indigency (for scholars)',
      netMonthlyMinPhp,
      netMonthlyMaxPhp,
      monthlyBudgetLabel: formatPhpRange(netMonthlyMinPhp, netMonthlyMaxPhp),
      earningNote: course.ladderizedTrack?.isLadderized
        ? `Ladderized to ${course.ladderizedTrack.partnerInstitution ?? 'College Degree'}`
        : undefined,
      tesdaCourse: course,
    };
  }

  const workItem = getWorkBusinessById(parsed.rawId);
  if (!workItem) return null;

  const target = getCommuteTargetById(workItem.commuteTargetId);
  const commutePlan = target
    ? buildCommutePlan(customOrigin, target, selectedPresetId)
    : undefined;
  const monthlyCommuteMinPhp = commutePlan?.monthlyStudentFareMinPhp ?? 0;
  const monthlyCommuteMaxPhp = commutePlan?.monthlyStudentFareMaxPhp ?? 0;

  return {
    entryId,
    rawId: parsed.rawId,
    kind: 'work',
    title: workItem.title,
    subtitle: `${workItem.organization} · ${workItem.municipality}`,
    provinceCity: `${workItem.municipality}, ${workItem.province}`,
    pathwayType:
      workItem.exitType === 'employment'
        ? 'Employment (Exit 3)'
        : 'Entrepreneurship (Exit 4)',
    estimatedTuitionLabel: 'PHP 0 tuition (Work / Venture pathway)',
    monthlyTuitionMinPhp: 0,
    monthlyTuitionMaxPhp: 0,
    scholarshipOrSubsidy: workItem.benefitsOrPayRange,
    commuteTargetId: workItem.commuteTargetId,
    commuteTargetName: workItem.location,
    commutePlan,
    monthlyCommuteMinPhp,
    monthlyCommuteMaxPhp,
    requirementsSummary: workItem.requirements.slice(0, 3).join(' · '),
    netMonthlyMinPhp: monthlyCommuteMinPhp,
    netMonthlyMaxPhp: monthlyCommuteMaxPhp,
    monthlyBudgetLabel: `${formatPhpRange(monthlyCommuteMinPhp, monthlyCommuteMaxPhp)} commute`,
    earningNote: workItem.monthlyEstimateLabel,
    workOpportunity: workItem,
  };
}

export function estimateMonthlyFamilyBudget(
  rows: readonly ShortlistCompareRow[],
): MonthlyFamilyBudgetSummary {
  if (rows.length === 0) {
    return {
      itemCount: 0,
      minMonthlyOutOfPocketPhp: 0,
      maxMonthlyOutOfPocketPhp: 0,
      minMonthlyTuitionPhp: 0,
      maxMonthlyTuitionPhp: 0,
      minMonthlyCommutePhp: 0,
      maxMonthlyCommutePhp: 0,
      outOfPocketRangeLabel: 'PHP 0/mo',
      tuitionRangeLabel: 'PHP 0/mo',
      commuteRangeLabel: 'PHP 0/mo',
      lowestOptionTitle: null,
      earningNotes: [],
    };
  }

  let minMonthlyOutOfPocketPhp = Number.POSITIVE_INFINITY;
  let maxMonthlyOutOfPocketPhp = 0;
  let minMonthlyTuitionPhp = Number.POSITIVE_INFINITY;
  let maxMonthlyTuitionPhp = 0;
  let minMonthlyCommutePhp = Number.POSITIVE_INFINITY;
  let maxMonthlyCommutePhp = 0;
  let lowestRow = rows[0];

  const earningNotes: string[] = [];

  for (const row of rows) {
    if (row.netMonthlyMinPhp < lowestRow.netMonthlyMinPhp) {
      lowestRow = row;
    }
    minMonthlyOutOfPocketPhp = Math.min(minMonthlyOutOfPocketPhp, row.netMonthlyMinPhp);
    maxMonthlyOutOfPocketPhp = Math.max(maxMonthlyOutOfPocketPhp, row.netMonthlyMaxPhp);
    minMonthlyTuitionPhp = Math.min(minMonthlyTuitionPhp, row.monthlyTuitionMinPhp);
    maxMonthlyTuitionPhp = Math.max(maxMonthlyTuitionPhp, row.monthlyTuitionMaxPhp);
    minMonthlyCommutePhp = Math.min(minMonthlyCommutePhp, row.monthlyCommuteMinPhp);
    maxMonthlyCommutePhp = Math.max(maxMonthlyCommutePhp, row.monthlyCommuteMaxPhp);

    if (row.kind === 'work' && row.earningNote) {
      earningNotes.push(`${row.title}: ${row.earningNote}`);
    }
  }

  return {
    itemCount: rows.length,
    minMonthlyOutOfPocketPhp,
    maxMonthlyOutOfPocketPhp,
    minMonthlyTuitionPhp,
    maxMonthlyTuitionPhp,
    minMonthlyCommutePhp,
    maxMonthlyCommutePhp,
    outOfPocketRangeLabel: formatPhpRange(
      minMonthlyOutOfPocketPhp,
      maxMonthlyOutOfPocketPhp,
    ),
    tuitionRangeLabel: formatPhpRange(minMonthlyTuitionPhp, maxMonthlyTuitionPhp),
    commuteRangeLabel: formatPhpRange(minMonthlyCommutePhp, maxMonthlyCommutePhp),
    lowestOptionTitle: lowestRow.title,
    earningNotes,
  };
}

export function formatFamilyPlanText({
  studentTrack,
  originLabel,
  items,
  compareRows,
}: {
  studentTrack: StrandId;
  originLabel: string;
  items: Array<{
    program: CollegeProgram;
    school?: InstitutionProfile;
    branch?: CampusBranch;
    commute?: CommutePlan;
    support?: InstitutionSupportProfile;
  }>;
  compareRows?: readonly ShortlistCompareRow[];
}): string {
  const trackCode = getStrandById(studentTrack)?.code ?? studentTrack.toUpperCase();
  if (compareRows && compareRows.length > 0) {
    const budget = estimateMonthlyFamilyBudget(compareRows);
    const lines: string[] = [
      'SHS EXIT (MMDBCSI) — GRADE 12 FAMILY PATHWAY & BUDGET PLAN',
      `Previous SHS Pathway Category: ${trackCode} | Home Origin: ${originLabel}`,
      `Monthly Family Out-of-Pocket Range: ${budget.outOfPocketRangeLabel} (Tuition/Fees: ${budget.tuitionRangeLabel} + 20-Day Commute: ${budget.commuteRangeLabel})`,
      '',
    ];

    compareRows.forEach((row, idx) => {
      lines.push(`${idx + 1}. ${row.title} [${row.pathwayType}]`);
      lines.push(`   Location / Provider: ${row.commuteTargetName} (${row.provinceCity})`);
      lines.push(`   Tuition / Fees: ${row.estimatedTuitionLabel}`);
      lines.push(`   Support / Pay / Grant: ${row.scholarshipOrSubsidy}`);
      if (row.commutePlan) {
        lines.push(
          `   Commute (20 days): ${row.commutePlan.estimatedTime} · ${row.commutePlan.monthlyStudentFareRange}/mo`,
        );
      }
      lines.push(`   Est. Monthly Out-of-Pocket: ${row.monthlyBudgetLabel}`);
      if (row.earningNote) {
        lines.push(`   Earning / Bridge Note: ${row.earningNote}`);
      }
      lines.push('');
    });

    lines.push('Note: Confirm active campus openings, scholarship quotas, and requirements directly with each institution or office.');
    return lines.join('\n');
  }

  if (items.length === 0) {
    return 'SHS Exit (MMDBCSI) — No saved courses yet.';
  }

  const lines: string[] = [
    'SHS EXIT (MMDBCSI) — GRADE 12 COLLEGE PLAN SUMMARY',
    `Previous SHS Pathway Category: ${trackCode} | Home Origin: ${originLabel}`,
    '',
  ];

  items.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.program.name} (previous ${item.program.strandId.toUpperCase()} pathway)`);
    if (item.school && item.support && item.commute) {
      const branchLabel = item.branch ? ` — ${item.branch.shortName} Campus` : '';
      const province = item.branch?.province ?? item.school.province;
      lines.push(`   Target School: ${item.school.name}${branchLabel} (${province} · ${item.school.sector})`);
      lines.push(`   Tuition / Grants: ${item.support.tuitionBadge}`);
      lines.push(`   Commute Estimate: ${item.commute.estimatedTime} · ${item.commute.studentFareRange} student fare`);
      lines.push(`   Admissions: ${item.support.applicationWindow}`);
    } else {
      lines.push(`   Availability: ${getProgramAvailabilitySummary(item.program)}`);
    }
    lines.push('');
  });

  lines.push('Note: Confirm active campus openings, CET dates, and requirements on each school’s official site.');
  return lines.join('\n');
}

export interface ProgramCareerAndLicenseNote {
  hasBoardExam: boolean;
  boardExamEn: string;
  boardExamFil: string;
  careersEn: string[];
  careersFil: string[];
  prepTipEn: string;
  prepTipFil: string;
}

export function getProgramCareerAndLicenseNote(
  program: CollegeProgram,
): ProgramCareerAndLicenseNote {
  const n = program.name.toLowerCase();

  if (n.includes('nursing')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Philippine Nurse Licensure Examination (PNLE)',
      boardExamFil: 'Oo — PRC Nurse Licensure Examination (PNLE)',
      careersEn: ['Hospital Registered Nurse', 'Community Health Nurse', 'Clinical Instructor / Abroad RN'],
      careersFil: ['Registered Nurse sa Ospital', 'Community Health Nurse', 'Clinical Nurse / Pang-Abroad'],
      prepTipEn: 'Expect Related Learning Experience (RLE) hospital duty fees, clinical uniforms, and stethoscope/kit expenses starting 2nd year.',
      prepTipFil: 'Paghandaan ang gastos sa RLE hospital duty, clinical uniform, at nursing kit simula sa ikalawang taon.',
    };
  }
  if (n.includes('accountancy') && !n.includes('information system') && !n.includes('management accounting')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Certified Public Accountant Licensure Exam (CPALE)',
      boardExamFil: 'Oo — PRC CPA Licensure Exam (CPALE)',
      careersEn: ['Certified Public Accountant (CPA)', 'External / Internal Auditor', 'Tax & Financial Controller'],
      careersFil: ['Certified Public Accountant (CPA)', 'Auditor sa Firm o Kompanya', 'Tax at Finance Specialist'],
      prepTipEn: 'Most universities enforce annual retention grade cutoffs and qualifying exams; keep textbooks & review materials early.',
      prepTipFil: 'Maraming paaralan ang may qualifying exam at grade cutoff taon-taon—alagaan ang grado sa Accounting subjects.',
    };
  }
  if (n.includes('education') || n.includes('teaching') || n.includes('physical education')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Licensure Examination for Professional Teachers (LEPT)',
      boardExamFil: 'Oo — PRC Licensure Examination for Teachers (LET)',
      careersEn: ['Public / Private School Teacher', 'DepEd Subject Specialist', 'Academic Coordinator'],
      careersFil: ['Lisensyadong Guro (DepEd / Private)', 'Instructional Coordinator', 'School Subject Specialist'],
      prepTipEn: 'Prepare for practice teaching / student internship wardrobe and teaching demo supplies in 4th year.',
      prepTipFil: 'Maghanda ng budget para sa teaching internship at visual aids sa ika-apat na taon.',
    };
  }
  if (n.includes('criminology')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Criminologist Licensure Examination (CLE)',
      boardExamFil: 'Oo — PRC Criminologist Licensure Examination (CLE)',
      careersEn: ['PNP / BFP / BJMP Officer', 'Forensic & Investigation Specialist', 'Corporate Security Head'],
      careersFil: ['Opisyal sa PNP / BFP / BJMP', 'Forensic Investigator', 'Security Director'],
      prepTipEn: 'Budget early for ROTC/uniform sets, physical agility clearance, and medical exams.',
      prepTipFil: 'Maglaan ng pondo para sa uniporme, medical clearance, at physical fitness requirements.',
    };
  }
  if (n.includes('psychology')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Psychometrician Licensure Exam (BLEPP)',
      boardExamFil: 'Oo — PRC Psychometrician Board Exam (BLEPP)',
      careersEn: ['Registered Psychometrician', 'HR Talent & Recruitment Specialist', 'Guidance / Mental Health Support'],
      careersFil: ['Registered Psychometrician', 'HR Recruitment Specialist', 'Guidance at Counseling Aide'],
      prepTipEn: 'Note the difference between BS Psychology (heavier science labs/pre-med) and AB Psychology (social science focus).',
      prepTipFil: 'Alamin ang kaibahan ng BS Psychology (may science labs) at AB Psychology (social science focus).',
    };
  }
  if (n.includes('architecture')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Architect Licensure Exam (ALE, after 2 yrs apprenticeship)',
      boardExamFil: 'Oo — PRC Architect Board Exam (pagkatapos ng 2-taong apprenticeship)',
      careersEn: ['Licensed Architect', '3D BIM & Urban Designer', 'Design-Build Project Lead'],
      careersFil: ['Lisensyadong Arkitekto', '3D BIM at Interior Designer', 'Construction Project Lead'],
      prepTipEn: 'Expect drafting tables, scale models, CAD-capable laptop specs, and printing expenses for plate submissions.',
      prepTipFil: 'Maghanda sa gastos ng drafting tools, scale model materials, at CAD-ready na laptop.',
    };
  }
  if (n.includes('engineering')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Engineering Board Exam (for CE, EE, ECE, ME, ChE, GE; CpE/IE are non-board)',
      boardExamFil: 'Oo — PRC Board Exam (para sa CE, EE, ECE, ME, ChE; walang board ang CpE at IE)',
      careersEn: ['Site / Design / Plant Engineer', 'AFAB & Clark Industrial Engineer', 'Infrastructure Project Manager'],
      careersFil: ['Site / Design / Plant Engineer', 'Inhinyero sa AFAB o Clark', 'Project Manager'],
      prepTipEn: 'Scientific calculator, engineering drawing kits, and CAD/simulation laptops are essential tools.',
      prepTipFil: 'Kailangan ng scientific calculator, drawing tools, at laptop na kaya ang CAD o simulation.',
    };
  }
  if (n.includes('dental') || n.includes('dentistry')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Dentist Licensure Examination (DLE, Written & Practical)',
      boardExamFil: 'Oo — PRC Dentist Licensure Exam (DLE, Written at Practical)',
      careersEn: ['Licensed Dentist (DMD)', 'Orthodontic / Oral Surgery Specialist', 'Public Health / School Dentist'],
      careersFil: ['Lisensyadong Dentista (DMD)', 'Oral Surgery / Orthodontist', 'Public Health Dentist'],
      prepTipEn: 'Six-year degree with heavy pre-clinical typodont, dental instrument, and clinic patient requirements; confirm nearby CEU Malolos or Metro Manila campuses.',
      prepTipFil: 'Anim na taong kurso na may dental instruments at clinical requirements; i-check ang CEU Malolos o mga unibersidad sa Metro Manila.',
    };
  }
  if (n.includes('optometry')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Optometrist Licensure Examination',
      boardExamFil: 'Oo — PRC Optometrist Board Exam',
      careersEn: ['Clinical Optometrist (OD)', 'Pediatric & Low-Vision Specialist', 'Optical Clinic Practice Owner'],
      careersFil: ['Lisensyadong Optometrist (OD)', 'Vision & Eye-Care Specialist', 'May-ari ng Optical Clinic'],
      prepTipEn: 'Requires optical diagnostic kits and pre-clinical eye refraction training starting middle years.',
      prepTipFil: 'Nangangailangan ng diagnostic lens sets at clinical vision training sa gitnang bahagi ng kurso.',
    };
  }
  if (n.includes('forensic')) {
    return {
      hasBoardExam: false,
      boardExamEn: 'Non-Board — Crime Lab, Digital Forensics & Investigative Careers (CLE/Civil Service optional)',
      boardExamFil: 'Walang Board Exam — Handa sa Crime Lab, Digital Forensics at Imbestigasyon',
      careersEn: ['Forensic Science Analyst', 'Digital Forensics Examiner', 'Crime Scene & Evidence Specialist'],
      careersFil: ['Forensic Lab Analyst', 'Digital Forensics Examiner', 'Crime Scene Evidence Specialist'],
      prepTipEn: 'Combines chemistry/biology lab skills with criminology chain-of-custody training and digital investigation tools.',
      prepTipFil: 'Pinagsasama ang laboratory science, imbestigasyon, at digital evidence skills.',
    };
  }
  if (n.includes('library')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Librarians Licensure Examination (LLE)',
      boardExamFil: 'Oo — PRC Librarians Licensure Exam (LLE)',
      careersEn: ['Licensed Academic / School Librarian', 'Digital Archivist & Records Manager', 'Corporate Knowledge Specialist'],
      careersFil: ['Lisensyadong Librarian', 'Digital Archivist at Records Head', 'Knowledge Management Specialist'],
      prepTipEn: 'Strong demand in schools, universities, and government archives with public-sector eligibility.',
      prepTipFil: 'Mataas ang pangangailangan sa mga paaralan, unibersidad, at pampublikong aklatan.',
    };
  }
  if (n.includes('pharmacy') || n.includes('medical technology') || n.includes('physical therapy') || n.includes('radiologic')) {
    return {
      hasBoardExam: true,
      boardExamEn: 'Yes — PRC Allied Health Professional Licensure Examination',
      boardExamFil: 'Oo — PRC Allied Health Board Exam',
      careersEn: ['Hospital / Diagnostic Clinician', 'Licensed Pharmacist / MedTech / PT', 'Pre-Med Pathway to MD'],
      careersFil: ['Hospital / Clinic Specialist', 'Lisensyadong Pharmacist / MedTech / PT', 'Pre-Med patungong Doktor'],
      prepTipEn: 'Account for lab gowns, diagnostic kits, and full-year 4th-year clinical hospital internship.',
      prepTipFil: 'Isama sa budget ang laboratory gown, clinical tools, at isang taong hospital internship.',
    };
  }
  if (n.includes('hospitality') || n.includes('tourism') || n.includes('culinary') || n.includes('nutrition')) {
    return {
      hasBoardExam: n.includes('nutrition'),
      boardExamEn: n.includes('nutrition')
        ? 'Yes — PRC Nutritionist-Dietitian Licensure Exam'
        : 'Non-Board — Industry TESDA NC II/III & Hotel OJT Ready',
      boardExamFil: n.includes('nutrition')
        ? 'Oo — PRC Nutritionist-Dietitian Board Exam'
        : 'Walang Board Exam — Handa sa TESDA NC II/III at Hotel/Airline OJT',
      careersEn: ['Hotel / Resort & Cruise Specialist', 'Culinary Chef / Pastry Lead', 'Tourism & Events Coordinator'],
      careersFil: ['Hotel, Resort at Cruise Staff', 'Chef o Food Business Owner', 'Tourism at Events Coordinator'],
      prepTipEn: 'Kitchen laboratory ingredients, chef uniform sets, and domestic/international OJT travel form the main extra costs.',
      prepTipFil: 'Pangunahing dagdag-gastos ang kitchen ingredients, chef uniform, at paghahanda sa hotel/airline OJT.',
    };
  }
  if (program.strandId === 'ict' || n.includes('computer') || n.includes('information technology') || n.includes('cybersecurity')) {
    return {
      hasBoardExam: false,
      boardExamEn: 'Non-Board — Tech Portfolio, Internships & Industry Certs (TESDA / Cisco / CompTIA / Cloud)',
      boardExamFil: 'Walang Board Exam — Portfolio, OJT, at TESDA / Cisco / Security Certificates ang bentahe',
      careersEn: ['Software / Security Engineer', 'IT Systems & Network Admin', 'Data / SOC Analyst'],
      careersFil: ['Software / Cybersecurity Developer', 'IT Support at Network Admin', 'Data / Security Analyst'],
      prepTipEn: 'A reliable mid-range laptop and home internet are your biggest study tools; many campuses have free coding and cyber labs.',
      prepTipFil: 'Pinakamahalagang gamit ang maayos na laptop at internet; maraming campus ang may libreng computer lab.',
    };
  }

  return {
    hasBoardExam: program.strandId === 'abm' && n.includes('customs'),
    boardExamEn: 'Non-Board — Evaluated by College Portfolio, Internships & Civil Service Eligibility',
    boardExamFil: 'Walang Board Exam — OJT, Portfolio, at Civil Service Exam ang karaniwang batayan',
    careersEn: [
      `${program.category} Specialist`,
      'Corporate / Government Analyst',
      'Entrepreneur or Graduate Studies',
    ],
    careersFil: [
      `Espesyalista sa ${program.category}`,
      'Kawani sa Pribado o Gobyerno',
      'Negosyante o Tuloy sa Masteral/Law',
    ],
    prepTipEn: 'Ask about book allowances, OJT internship partner companies, and CHED/LGU scholarship tie-ups during enrollment.',
    prepTipFil: 'Magtanong tungkol sa libro, OJT partner companies, at lokal na iskolarsyip ng munisipyo o CHED.',
  };
}
