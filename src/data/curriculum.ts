import type { ClusterId, StrandId, TrackId } from '../types/directory';

export interface ShsCluster {
  id: ClusterId;
  trackId: TrackId;
  name: string;
  summary: string;
  relatedPreviousPathways: StrandId[];
}

export interface ShsTrack {
  id: TrackId;
  name: string;
  shortName: string;
  description: string;
  clusterIds: ClusterId[];
}

/**
 * DepEd's Strengthened SHS structure: two tracks and fifteen elective clusters.
 * The relatedPreviousPathways arrays are navigational suggestions only. They
 * are not an official equivalency, admission prerequisite, or course mapping.
 */
export const SHS_CLUSTERS: readonly ShsCluster[] = [
  {
    id: 'arts-social-sciences-humanities', trackId: 'academic',
    name: 'Arts, Social Sciences, and Humanities',
    summary: 'Electives focused on people, culture, communication, society, and the arts.',
    relatedPreviousPathways: ['humss'],
  },
  {
    id: 'business-entrepreneurship', trackId: 'academic',
    name: 'Business and Entrepreneurship',
    summary: 'Electives related to business practice, enterprise, finance, and management.',
    relatedPreviousPathways: ['abm'],
  },
  {
    id: 'stem', trackId: 'academic',
    name: 'Science, Technology, Engineering, and Mathematics (STEM)',
    summary: 'Electives in scientific inquiry, mathematics, technology, and engineering.',
    relatedPreviousPathways: ['stem'],
  },
  {
    id: 'sports-health-wellness', trackId: 'academic',
    name: 'Sports, Health, and Wellness',
    summary: 'Electives involving physical activity, health, wellness, and sports-related learning.',
    relatedPreviousPathways: ['sports'],
  },
  {
    id: 'field-experience', trackId: 'academic',
    name: 'Field Experience',
    summary: 'Experiential learning such as field exposure, arts apprenticeship, research, and design-based work.',
    relatedPreviousPathways: [],
  },
  {
    id: 'aesthetic-wellness-human-care', trackId: 'techpro',
    name: 'Aesthetic, Wellness, and Human Care',
    summary: 'Applied skills connected with personal care, wellness services, and human care.',
    relatedPreviousPathways: ['he'],
  },
  {
    id: 'agri-fishery-business-food-innovation', trackId: 'techpro',
    name: 'Agri-Fishery Business and Food Innovation',
    summary: 'Applied learning related to agriculture, fisheries, food production, and related enterprise.',
    relatedPreviousPathways: ['stem', 'he'],
  },
  {
    id: 'artisanry-creative-enterprise', trackId: 'techpro',
    name: 'Artisanry and Creative Enterprise',
    summary: 'Creative production, craft, design, and small creative-business skills.',
    relatedPreviousPathways: ['ict', 'he'],
  },
  {
    id: 'automotive-small-engine-technologies', trackId: 'techpro',
    name: 'Automotive and Small Engine Technologies',
    summary: 'Hands-on technical skills involving vehicle and small-engine systems.',
    relatedPreviousPathways: ['stem'],
  },
  {
    id: 'construction-building-technologies', trackId: 'techpro',
    name: 'Construction and Building Technology',
    summary: 'Applied skills related to building, construction, drafting, and the built environment.',
    relatedPreviousPathways: ['stem'],
  },
  {
    id: 'creative-arts-design-technologies', trackId: 'techpro',
    name: 'Creative Arts and Design Technology',
    summary: 'Digital and practical creative skills in visual communication, media, and design.',
    relatedPreviousPathways: ['ict', 'humss'],
  },
  {
    id: 'hospitality-tourism', trackId: 'techpro',
    name: 'Hospitality and Tourism',
    summary: 'Service-industry skills for accommodation, food service, travel, and tourism.',
    relatedPreviousPathways: ['he', 'abm'],
  },
  {
    id: 'ict-support-computer-programming-technologies', trackId: 'techpro',
    name: 'ICT Support and Computer Programming Technologies',
    summary: 'Applied digital skills in computing, technical support, systems, and programming.',
    relatedPreviousPathways: ['ict', 'stem'],
  },
  {
    id: 'industrial-technologies', trackId: 'techpro',
    name: 'Industrial Technologies',
    summary: 'Hands-on industrial and technical skills for production, maintenance, and related fields.',
    relatedPreviousPathways: ['stem'],
  },
  {
    id: 'maritime', trackId: 'techpro',
    name: 'Maritime Transport',
    summary: 'Applied maritime learning and preparation for sea-going and maritime-related work.',
    relatedPreviousPathways: ['stem', 'he'],
  },
] as const;

export const SHS_TRACKS: readonly ShsTrack[] = [
  {
    id: 'academic',
    name: 'Academic Track',
    shortName: 'Academic',
    description: 'A broad academic route with electives across academic clusters, supporting different higher-education and career goals.',
    clusterIds: [
      'arts-social-sciences-humanities',
      'business-entrepreneurship',
      'stem',
      'sports-health-wellness',
      'field-experience',
    ],
  },
  {
    id: 'techpro',
    name: 'Technical-Professional Track',
    shortName: 'TechPro',
    description: 'A skills-oriented route that organizes applied and technical electives across industry-related clusters.',
    clusterIds: [
      'aesthetic-wellness-human-care',
      'agri-fishery-business-food-innovation',
      'artisanry-creative-enterprise',
      'automotive-small-engine-technologies',
      'construction-building-technologies',
      'creative-arts-design-technologies',
      'hospitality-tourism',
      'ict-support-computer-programming-technologies',
      'industrial-technologies',
      'maritime',
    ],
  },
] as const;

export function getClusterById(id: ClusterId): ShsCluster | undefined {
  return SHS_CLUSTERS.find((cluster) => cluster.id === id);
}
