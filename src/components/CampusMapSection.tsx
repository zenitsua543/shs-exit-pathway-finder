import { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import { getAllInstitutions } from '../utils/directory';
import type { InstitutionProfile } from '../types/directory';

interface CampusMapSectionProps {
  onSelectInstitution: (institutionId: string) => void;
  onOpenCommute: (institutionId: string) => void;
}

const API_KEY =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_GOOGLE_MAPS_API_KEY || '';

const INSTITUTION_COORDS: Record<string, { lat: number; lng: number; address: string }> = {
  bpsu: { lat: 14.6781, lng: 120.5432, address: 'Capitol Compound, Balanga City, Bataan' },
  'letran-bataan': { lat: 14.7175, lng: 120.5369, address: 'Dominican Ave., Abucay, Bataan' },
  maap: { lat: 14.4347, lng: 120.5186, address: 'Kamaya Point, Mariveles, Bataan' },
  'pup-bataan': { lat: 14.4321, lng: 120.4893, address: 'AFAB, Mariveles, Bataan' },
  trc: { lat: 14.6792, lng: 120.5451, address: 'Capitol Drive, Balanga City, Bataan' },
  'pwu-bataan': { lat: 14.6765, lng: 120.5401, address: 'Balanga City, Bataan' },
  aclc: { lat: 14.6801, lng: 120.5422, address: 'Balanga City, Bataan' },
  apcas: { lat: 14.6845, lng: 120.5468, address: 'Ibayo, Balanga City, Bataan' },
  eastwoods: { lat: 14.6750, lng: 120.5390, address: 'Balanga City & Dinalupihan, Bataan' },
  psu: { lat: 15.0012, lng: 120.6419, address: 'Cabambangan, Bacolor, Pampanga' },
  psau: { lat: 15.3165, lng: 120.5832, address: 'Magalang, Pampanga' },
  mcc: { lat: 15.2285, lng: 120.5734, address: 'Mabalacat City, Pampanga' },
  cca: { lat: 15.1523, lng: 120.6012, address: 'Angeles City, Pampanga' },
  auf: { lat: 15.1451, lng: 120.5905, address: 'MacArthur Hwy, Angeles City, Pampanga' },
  hau: { lat: 15.1332, lng: 120.5891, address: 'Sto. Rosario St., Angeles City, Pampanga' },
  olfu: { lat: 15.0321, lng: 120.6843, address: 'MacArthur Highway, San Fernando, Pampanga' },
  nu: { lat: 15.1764, lng: 120.5521, address: 'SM City Clark, Mabalacat City, Pampanga' },
  ua: { lat: 15.0298, lng: 120.6881, address: 'Del Pilar, San Fernando, Pampanga' },
  'feu-pampanga': { lat: 15.0382, lng: 120.6795, address: 'San Fernando, Pampanga' },
  sti: { lat: 15.0354, lng: 120.6821, address: 'San Fernando & Angeles, Pampanga' },
};

export function CampusMapSection({
  onSelectInstitution,
  onOpenCommute,
}: CampusMapSectionProps) {
  const [selectedInst, setSelectedInst] = useState<InstitutionProfile | null>(null);
  const institutions = getAllInstitutions();

  if (!API_KEY) {
    return (
      <div className="ios-card rounded-[24px] p-8 text-center">
        <MapPin className="mx-auto h-10 w-10 text-[#9A6B00]" aria-hidden="true" />
        <h3 className="mt-3 font-display text-lg font-bold text-[#231710]">
          Google Maps Campus Locator
        </h3>
        <p className="mt-2 text-xs text-[#5C4738]">
          Google Maps API key is provisioning or not configured. Please ensure the API key is active.
        </p>
      </div>
    );
  }

  return (
    <div className="ios-card rounded-[26px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5C3A21]/10 pb-4">
        <div>
          <span className="text-xs font-bold text-[#9A6B00]">Interactive Campus Map</span>
          <h2 className="font-display text-xl font-bold text-[#231710]">
            Bataan &amp; Pampanga University &amp; College Locations
          </h2>
        </div>
        <p className="text-xs text-[#5C4738]">
          Click any pin to inspect campus offerings, admissions, and commute routes.
        </p>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border-2 border-[#D99B00]/45 shadow-inner" style={{ height: '500px' }}>
        <APIProvider apiKey={API_KEY}>
          <Map
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat: 14.8850, lng: 120.5900 }}
            defaultZoom={10}
            style={{ width: '100%', height: '100%' }}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          >
            {institutions.map((inst) => {
              const coord = INSTITUTION_COORDS[inst.id];
              if (!coord) return null;

              return (
                <AdvancedMarker
                  key={inst.id}
                  position={{ lat: coord.lat, lng: coord.lng }}
                  onClick={() => setSelectedInst(inst)}
                  title={inst.name}
                >
                  <Pin
                    background={inst.sector === 'Public' ? '#F4B400' : '#4A2E1A'}
                    borderColor="#231710"
                    glyphColor={inst.sector === 'Public' ? '#231710' : '#FDE68A'}
                  />
                </AdvancedMarker>
              );
            })}

            {selectedInst && INSTITUTION_COORDS[selectedInst.id] && (
              <InfoWindow
                position={INSTITUTION_COORDS[selectedInst.id]}
                onCloseClick={() => setSelectedInst(null)}
              >
                <div className="p-2 max-w-xs text-[#231710]">
                  <span className="inline-block rounded bg-[#FFFBEB] border border-[#D99B00]/30 px-2 py-0.5 text-[10px] font-bold text-[#9A6B00]">
                    {selectedInst.province} · {selectedInst.sector}
                  </span>
                  <h4 className="mt-1 font-display text-sm font-bold">
                    {selectedInst.name}
                  </h4>
                  <p className="mt-1 text-xs text-[#5C4738]">
                    {INSTITUTION_COORDS[selectedInst.id].address}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectInstitution(selectedInst.id)}
                      className="ios26-btn-dark min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCommute(selectedInst.id)}
                      className="ios26-btn-amber-soft min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[#4A2E1A] cursor-pointer"
                    >
                      Plan Commute
                    </button>
                  </div>
                </div>
              </InfoWindow>
            )}
          </Map>
        </APIProvider>
      </div>
    </div>
  );
}
