import { Coordinates, FacilityType, HealthcareFacility, Doctor } from '@careconnect/shared';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const geoCache = new Map<string, CacheEntry<{ coords: Coordinates; displayName: string; city?: string }>>();
const osmFacilityCache = new Map<string, CacheEntry<HealthcareFacility[]>>();
const osmDoctorCache = new Map<string, CacheEntry<Doctor[]>>();

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache to respect OSM/Nominatim rate limits
const USER_AGENT = 'CareConnect-Healthcare-Assistance/2.0 (https://github.com/Shubh199921/CareConnect)';

export function calculateHaversineDistance(c1: Coordinates, c2: Coordinates): number {
  const R = 6371;
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export async function geocodeLocationIndia(
  query: string
): Promise<{ coords: Coordinates; displayName: string; city?: string } | null> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const cached = geoCache.get(normalized);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=1&q=${encodeURIComponent(
      query.trim()
    )}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) return null;
    const results = (await response.json()) as any[];
    if (!Array.isArray(results) || results.length === 0) return null;

    const hit = results[0];
    const addr = hit.address || {};
    const parsed = {
      coords: {
        lat: parseFloat(hit.lat),
        lng: parseFloat(hit.lon),
      },
      displayName: hit.display_name,
      city: addr.city || addr.town || addr.village || addr.state_district || addr.county || '',
    };

    geoCache.set(normalized, { data: parsed, expiresAt: Date.now() + CACHE_TTL_MS });
    return parsed;
  } catch (err) {
    console.warn('Nominatim geocoding fallback/timeout:', (err as Error).message);
    return null;
  }
}

function mapOsmTagsToFacilityType(tags: Record<string, string>, fallbackType: FacilityType = 'hospital'): FacilityType {
  const amenity = (tags.amenity || '').toLowerCase();
  const healthcare = (tags.healthcare || '').toLowerCase();
  const nameLower = (tags.name || '').toLowerCase();

  if (amenity === 'pharmacy' || healthcare === 'pharmacy') return 'pharmacy';
  if (
    healthcare === 'laboratory' ||
    healthcare === 'diagnostic' ||
    healthcare === 'blood_donation' ||
    amenity === 'diagnostic' ||
    nameLower.includes('diagnostic') ||
    nameLower.includes('pathology') ||
    nameLower.includes('scan')
  ) {
    return 'diagnostic_center';
  }
  if (amenity === 'clinic' || amenity === 'doctors' || healthcare === 'clinic' || healthcare === 'doctor') {
    return 'clinic';
  }
  if (amenity === 'hospital' || healthcare === 'hospital') return 'hospital';
  return fallbackType;
}

function formatOsmAddress(tags: Record<string, string>, fallbackCity: string): string {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'] || tags['addr:road'],
    tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:locality'],
    tags['addr:city'] || tags['addr:town'] || fallbackCity,
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(', ');
  return tags['addr:full'] || fallbackCity || 'Verified OpenStreetMap coordinates';
}

async function fetchNominatimFallbackFacilities(
  lat: number,
  lng: number,
  radiusKm: number,
  fallbackCity: string
): Promise<HealthcareFacility[]> {
  // ~0.009 degrees per km
  const delta = Math.min(Math.max(radiusKm * 0.012, 0.05), 0.25);
  const viewbox = `${(lng - delta).toFixed(4)},${(lat + delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat - delta).toFixed(4)}`;

  const queries: { q: string; defaultType: FacilityType }[] = [
    { q: 'hospital', defaultType: 'hospital' },
    { q: 'clinic', defaultType: 'clinic' },
    { q: 'pharmacy', defaultType: 'pharmacy' },
    { q: 'diagnostic', defaultType: 'diagnostic_center' },
  ];

  const results: HealthcareFacility[] = [];
  const seen = new Set<string>();

  for (const item of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&countrycodes=in&viewbox=${viewbox}&bounded=1&limit=12&q=${encodeURIComponent(
        item.q
      )}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) continue;

      const list = (await res.json()) as any[];
      if (!Array.isArray(list)) continue;

      for (const hit of list) {
        const name = (hit.name || hit.display_name?.split(',')[0] || '').trim();
        if (!name) continue;
        const elLat = parseFloat(hit.lat);
        const elLng = parseFloat(hit.lon);
        if (isNaN(elLat) || isNaN(elLng)) continue;

        const key = `${name.toLowerCase()}_${elLat.toFixed(3)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const addr = hit.address || {};
        const extra = hit.extratags || {};
        const type = mapOsmTagsToFacilityType(
          { amenity: hit.type, healthcare: extra.healthcare, name },
          item.defaultType
        );
        const distanceKm = calculateHaversineDistance({ lat, lng }, { lat: elLat, lng: elLng });

        results.push({
          id: `nom_${hit.osm_type || 'node'}_${hit.osm_id || Math.random().toString(36).slice(2, 8)}`,
          externalOsmId: hit.osm_id ? `${hit.osm_type}/${hit.osm_id}` : undefined,
          name,
          type,
          address: hit.display_name || formatOsmAddress(addr, fallbackCity),
          city: addr.city || addr.town || addr.state_district || fallbackCity || 'India',
          state: addr.state || 'India',
          pincode: addr.postcode || '',
          coordinates: { lat: elLat, lng: elLng },
          phoneNumber: extra.phone || extra['contact:phone'] || undefined,
          emergencyNumber: extra['emergency:phone'] || undefined,
          openingHours: extra.opening_hours || undefined,
          isOpen24Hours: (extra.opening_hours || '').toLowerCase().includes('24/7') || extra.emergency === 'yes',
          isVerified: false,
          source: 'OpenStreetMap',
          servicesAvailable: extra['healthcare:speciality']
            ? String(extra['healthcare:speciality']).split(';').map((s) => s.trim()).filter(Boolean)
            : [],
          website: extra.website || extra['contact:website'] || undefined,
          distanceKm,
        });
      }
    } catch (err) {
      console.warn(`Nominatim fallback query '${item.q}' failed:`, (err as Error).message);
    }
  }

  results.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  return results;
}

export async function fetchOsmFacilitiesNear(
  lat: number,
  lng: number,
  radiusKm = 6,
  fallbackCity = ''
): Promise<HealthcareFacility[]> {
  const radiusMeters = Math.min(Math.max(Math.round(radiusKm * 1000), 1000), 15000);
  const cacheKey = `${lat.toFixed(2)}_${lng.toFixed(2)}_${radiusMeters}`;
  const cached = osmFacilityCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const query = `
[out:json][timeout:10];
(
  node["amenity"~"^(hospital|clinic|pharmacy|doctors)$"](around:${radiusMeters},${lat},${lng});
  way["amenity"~"^(hospital|clinic|pharmacy|doctors)$"](around:${radiusMeters},${lat},${lng});
  node["healthcare"~"^(hospital|clinic|pharmacy|laboratory|diagnostic|doctor)$"](around:${radiusMeters},${lat},${lng});
  way["healthcare"~"^(hospital|clinic|pharmacy|laboratory|diagnostic|doctor)$"](around:${radiusMeters},${lat},${lng});
);
out center 50;
`;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': USER_AGENT,
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) continue;
      const text = await response.text();
      if (!text.trim().startsWith('{')) continue;
      const json = JSON.parse(text) as { elements?: any[] };
      if (!json.elements || json.elements.length === 0) continue;

      const mapped: HealthcareFacility[] = [];
      const seenNames = new Set<string>();

      for (const el of json.elements) {
        const tags = el.tags || {};
        const name = (tags.name || tags['name:en'] || '').trim();
        if (!name) continue;

        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

        const dedupeKey = `${name.toLowerCase()}_${elLat.toFixed(3)}_${elLng.toFixed(3)}`;
        if (seenNames.has(dedupeKey)) continue;
        seenNames.add(dedupeKey);

        const type = mapOsmTagsToFacilityType(tags);
        const openingHours = tags.opening_hours || undefined;
        const isOpen24Hours =
          (openingHours || '').toLowerCase().includes('24/7') ||
          (tags.emergency || '').toLowerCase() === 'yes';

        const services: string[] = [];
        if (tags.emergency === 'yes') services.push('Emergency Care');
        if (tags['healthcare:speciality']) {
          services.push(
            ...String(tags['healthcare:speciality'])
              .split(';')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 4)
          );
        }
        if (tags.dispensing === 'yes') services.push('Medicine Dispensing');
        if (tags.wheelchair === 'yes') services.push('Wheelchair Accessible');

        const coords = { lat: elLat, lng: elLng };
        const distanceKm = calculateHaversineDistance({ lat, lng }, coords);

        mapped.push({
          id: `osm_${el.type}_${el.id}`,
          externalOsmId: `${el.type}/${el.id}`,
          name,
          type,
          address: formatOsmAddress(tags, fallbackCity),
          city: tags['addr:city'] || tags['addr:town'] || fallbackCity || 'India',
          state: tags['addr:state'] || 'India',
          pincode: tags['addr:postcode'] || '',
          coordinates: coords,
          phoneNumber: tags.phone || tags['contact:phone'] || undefined,
          emergencyNumber: tags['emergency:phone'] || undefined,
          openingHours,
          isOpen24Hours,
          isVerified: false,
          source: 'OpenStreetMap',
          servicesAvailable: services,
          website: tags.website || tags['contact:website'] || undefined,
          distanceKm,
        });
      }

      if (mapped.length > 0) {
        mapped.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
        osmFacilityCache.set(cacheKey, { data: mapped, expiresAt: Date.now() + CACHE_TTL_MS });
        return mapped;
      }
    } catch (err) {
      console.warn(`Overpass endpoint ${endpoint} failed:`, (err as Error).message);
    }
  }

  // Reliable Nominatim Bounded POI Fallback when Overpass is busy/502
  const nominatimResults = await fetchNominatimFallbackFacilities(lat, lng, radiusKm, fallbackCity);
  if (nominatimResults.length > 0) {
    osmFacilityCache.set(cacheKey, { data: nominatimResults, expiresAt: Date.now() + CACHE_TTL_MS });
  }
  return nominatimResults;
}

export async function fetchOsmDoctorsNear(
  lat: number,
  lng: number,
  radiusKm = 8,
  fallbackCity = ''
): Promise<Doctor[]> {
  const radiusMeters = Math.min(Math.max(Math.round(radiusKm * 1000), 1000), 15000);
  const cacheKey = `doc_${lat.toFixed(2)}_${lng.toFixed(2)}_${radiusMeters}`;
  const cached = osmDoctorCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const delta = Math.min(Math.max(radiusKm * 0.012, 0.05), 0.25);
  const viewbox = `${(lng - delta).toFixed(4)},${(lat + delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat - delta).toFixed(4)}`;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&countrycodes=in&viewbox=${viewbox}&bounded=1&limit=15&q=clinic`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return [];

    const list = (await response.json()) as any[];
    const docs: Doctor[] = [];

    for (const hit of list || []) {
      const name = (hit.name || '').trim();
      if (!name) continue;
      const addr = hit.address || {};
      const extra = hit.extratags || {};

      docs.push({
        id: `osm_doc_${hit.osm_type || 'node'}_${hit.osm_id || Math.random().toString(36).slice(2, 8)}`,
        name,
        specialization: extra['healthcare:speciality'] || 'General Practice / Clinic',
        qualifications: 'Public Clinic Listing (OpenStreetMap)',
        experienceYears: 0,
        associatedFacilityName: extra.operator || name,
        city: addr.city || addr.town || fallbackCity || 'India',
        address: hit.display_name || formatOsmAddress(addr, fallbackCity),
        contactNumber: extra.phone || extra['contact:phone'] || undefined,
        availableDays: extra.opening_hours ? [extra.opening_hours] : [],
        isVerified: false,
        verificationSource: 'OpenStreetMap (Verify registration on NMC IMR)',
      });
    }

    osmDoctorCache.set(cacheKey, { data: docs, expiresAt: Date.now() + CACHE_TTL_MS });
    return docs;
  } catch {
    return [];
  }
}
