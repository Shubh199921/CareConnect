import { Coordinates, FacilityType, HealthcareFacility, Doctor } from '@careconnect/shared';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const geoCache = new Map<string, CacheEntry<{ coords: Coordinates; displayName: string; city?: string }>>();
const osmFacilityCache = new Map<string, CacheEntry<HealthcareFacility[]>>();
const osmDoctorCache = new Map<string, CacheEntry<Doctor[]>>();

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes polite cache to respect OSM rate limits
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

function mapOsmTagsToFacilityType(tags: Record<string, string>): FacilityType {
  const amenity = (tags.amenity || '').toLowerCase();
  const healthcare = (tags.healthcare || '').toLowerCase();

  if (amenity === 'pharmacy' || healthcare === 'pharmacy') return 'pharmacy';
  if (
    healthcare === 'laboratory' ||
    healthcare === 'diagnostic' ||
    healthcare === 'blood_donation' ||
    amenity === 'diagnostic' ||
    (tags.name || '').toLowerCase().includes('diagnostic') ||
    (tags.name || '').toLowerCase().includes('pathology')
  ) {
    return 'diagnostic_center';
  }
  if (amenity === 'clinic' || amenity === 'doctors' || healthcare === 'clinic' || healthcare === 'doctor') {
    return 'clinic';
  }
  return 'hospital';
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
  return tags['addr:full'] || fallbackCity || 'Location coordinates verified via OpenStreetMap';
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
[out:json][timeout:15];
(
  node["amenity"~"^(hospital|clinic|pharmacy|doctors)$"](around:${radiusMeters},${lat},${lng});
  way["amenity"~"^(hospital|clinic|pharmacy|doctors)$"](around:${radiusMeters},${lat},${lng});
  node["healthcare"~"^(hospital|clinic|pharmacy|laboratory|diagnostic|doctor)$"](around:${radiusMeters},${lat},${lng});
  way["healthcare"~"^(hospital|clinic|pharmacy|laboratory|diagnostic|doctor)$"](around:${radiusMeters},${lat},${lng});
);
out center 60;
`;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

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
      const json = (await response.json()) as { elements?: any[] };
      if (!json.elements) continue;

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

      mapped.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
      osmFacilityCache.set(cacheKey, { data: mapped, expiresAt: Date.now() + CACHE_TTL_MS });
      return mapped;
    } catch (err) {
      console.warn(`Overpass endpoint ${endpoint} failed:`, (err as Error).message);
    }
  }

  return [];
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

  const query = `
[out:json][timeout:12];
(
  node["amenity"="doctors"](around:${radiusMeters},${lat},${lng});
  way["amenity"="doctors"](around:${radiusMeters},${lat},${lng});
  node["healthcare"="doctor"](around:${radiusMeters},${lat},${lng});
);
out center 30;
`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': USER_AGENT,
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return [];

    const json = (await response.json()) as { elements?: any[] };
    const docs: Doctor[] = [];

    for (const el of json.elements || []) {
      const tags = el.tags || {};
      const name = (tags.name || '').trim();
      if (!name) continue;

      docs.push({
        id: `osm_doc_${el.type}_${el.id}`,
        name,
        specialization: tags['healthcare:speciality'] || 'General Practice / Clinic',
        qualifications: 'Listed Practitioner (OpenStreetMap)',
        experienceYears: 0,
        associatedFacilityName: tags.operator || name,
        city: tags['addr:city'] || fallbackCity || 'India',
        address: formatOsmAddress(tags, fallbackCity),
        contactNumber: tags.phone || tags['contact:phone'] || undefined,
        availableDays: tags.opening_hours ? [tags.opening_hours] : [],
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
