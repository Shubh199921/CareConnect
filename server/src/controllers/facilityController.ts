import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { ENV } from '../config/env';
import {
  calculateHaversineDistance,
  fetchOsmDoctorsNear,
  fetchOsmFacilitiesNear,
  geocodeLocationIndia,
} from '../services/osmService';
import { HealthcareFacility, Coordinates, Doctor } from '@careconnect/shared';

function mapPrismaFacility(f: any): HealthcareFacility {
  return {
    id: f.id,
    externalOsmId: f.externalOsmId ?? undefined,
    name: f.name,
    type: f.type,
    address: f.address,
    city: f.city,
    state: f.state,
    pincode: f.pincode,
    coordinates: { lat: f.latitude, lng: f.longitude },
    phoneNumber: f.phoneNumber ?? undefined,
    emergencyNumber: f.emergencyNumber ?? undefined,
    openingHours: f.openingHours ?? undefined,
    isOpen24Hours: f.isOpen24Hours,
    isVerified: f.isVerified,
    source: f.source,
    lastVerifiedDate: f.lastVerifiedDate ? f.lastVerifiedDate.toISOString().split('T')[0] : undefined,
    servicesAvailable: f.servicesAvailable || [],
    website: f.website ?? undefined,
  };
}

export const searchFacilities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, query, locationQuery, lat, lng, radiusKm, isVerifiedOnly, isOpen24HoursOnly, includeOsm } = req.query;

    let searchCenter: Coordinates | null = null;
    let resolvedCity = '';
    let resolvedDisplayName = '';

    if (lat && lng && !isNaN(parseFloat(String(lat))) && !isNaN(parseFloat(String(lng)))) {
      searchCenter = { lat: parseFloat(String(lat)), lng: parseFloat(String(lng)) };
    } else if (locationQuery && String(locationQuery).trim().length >= 2) {
      const geo = await geocodeLocationIndia(String(locationQuery));
      if (geo) {
        searchCenter = geo.coords;
        resolvedCity = geo.city || String(locationQuery).trim();
        resolvedDisplayName = geo.displayName;
      }
    }

    const radius = radiusKm ? Math.min(parseFloat(String(radiusKm)) || 10, 25) : 8;

    // 1. Fetch Admin-verified / stored facilities from PostgreSQL
    let dbFacilities: HealthcareFacility[] = [];
    if (await checkDatabaseConnection()) {
      const rows = await prisma.healthcareFacility.findMany({
        where: {
          ...(type && type !== 'all' ? { type: String(type) as any } : {}),
          ...(isVerifiedOnly === 'true' ? { isVerified: true } : {}),
          ...(isOpen24HoursOnly === 'true' ? { isOpen24Hours: true } : {}),
        },
        orderBy: [{ isVerified: 'desc' }, { updatedAt: 'desc' }],
      });
      dbFacilities = rows.map(mapPrismaFacility);
    } else {
      dbFacilities = [...testStore.facilities];
    }

    // 2. Fetch live OpenStreetMap facilities when coordinates are available (and not verified-only)
    let osmFacilities: HealthcareFacility[] = [];
    const shouldQueryOsm = ENV.NODE_ENV !== 'test' && includeOsm !== 'false' && isVerifiedOnly !== 'true';

    if (shouldQueryOsm) {
      const targetCenter = searchCenter || { lat: ENV.DEFAULT_LAT, lng: ENV.DEFAULT_LNG };
      osmFacilities = await fetchOsmFacilitiesNear(
        targetCenter.lat,
        targetCenter.lng,
        radius,
        resolvedCity || ENV.DEFAULT_CITY
      );
    }

    // 3. Merge & deduplicate (DB-verified entries take priority over raw OSM)
    const seenOsmIds = new Set(dbFacilities.map((f) => f.externalOsmId).filter(Boolean));
    const seenNameCoords = new Set(
      dbFacilities.map((f) => `${f.name.toLowerCase()}_${f.coordinates.lat.toFixed(3)}`)
    );

    let combined: HealthcareFacility[] = [...dbFacilities];
    for (const osmItem of osmFacilities) {
      if (osmItem.externalOsmId && seenOsmIds.has(osmItem.externalOsmId)) continue;
      if (seenNameCoords.has(`${osmItem.name.toLowerCase()}_${osmItem.coordinates.lat.toFixed(3)}`)) continue;
      combined.push(osmItem);
    }

    // 4. Apply filters
    if (type && type !== 'all') {
      combined = combined.filter((f) => f.type === type);
    }
    if (isVerifiedOnly === 'true') {
      combined = combined.filter((f) => f.isVerified);
    }
    if (isOpen24HoursOnly === 'true') {
      combined = combined.filter((f) => f.isOpen24Hours);
    }
    if (query) {
      const q = String(query).toLowerCase().trim();
      combined = combined.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q) ||
          f.city.toLowerCase().includes(q) ||
          f.pincode.includes(q) ||
          (f.servicesAvailable || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    // 5. Compute distance & sort
    if (searchCenter) {
      combined = combined
        .map((f) => ({
          ...f,
          distanceKm: calculateHaversineDistance(searchCenter!, f.coordinates),
        }))
        .sort((a, b) => {
          if (a.isVerified !== b.isVerified && Math.abs((a.distanceKm ?? 0) - (b.distanceKm ?? 0)) < 2) {
            return a.isVerified ? -1 : 1;
          }
          return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
        });
    }

    return res.status(200).json({
      success: true,
      data: combined.slice(0, 60),
      meta: {
        center: searchCenter,
        resolvedCity,
        resolvedDisplayName,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const geocodeLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(400).json({ success: false, message: 'Search query (city, area, or PIN code) is required' });
    }
    const result = await geocodeLocationIndia(q);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Could not locate that Indian city, area, or PIN code. Try a broader city name.',
      });
    }
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getFacilityById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (await checkDatabaseConnection()) {
      const facility = await prisma.healthcareFacility.findUnique({
        where: { id },
        include: { doctors: true },
      });

      if (facility) {
        return res.status(200).json({
          success: true,
          data: {
            ...mapPrismaFacility(facility),
            associatedDoctors: facility.doctors,
          },
        });
      }
    }

    const testFac = testStore.facilities.find((f) => f.id === id);
    if (!testFac) {
      return res.status(404).json({ success: false, message: 'Healthcare facility not found' });
    }
    return res.status(200).json({ success: true, data: { ...testFac, associatedDoctors: [] } });
  } catch (error) {
    next(error);
  }
};

export const listDoctors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { specialization, city, query, lat, lng } = req.query;

    let dbDoctors: Doctor[] = [];
    if (await checkDatabaseConnection()) {
      const rows = await prisma.doctor.findMany({
        where: {
          ...(specialization ? { specialization: { contains: String(specialization), mode: 'insensitive' } } : {}),
          ...(city ? { city: { contains: String(city), mode: 'insensitive' } } : {}),
        },
        orderBy: [{ isVerified: 'desc' }, { name: 'asc' }],
      });

      dbDoctors = rows.map((d) => ({
        id: d.id,
        name: d.name,
        specialization: d.specialization,
        qualifications: d.qualifications,
        experienceYears: d.experienceYears,
        associatedFacilityName: d.associatedFacilityName,
        associatedFacilityId: d.facilityId ?? undefined,
        city: d.city,
        address: d.address,
        consultationFee: d.consultationFee ?? undefined,
        contactNumber: d.contactNumber ?? undefined,
        availableDays: d.availableDays,
        isVerified: d.isVerified,
        registrationNumber: d.registrationNumber ?? undefined,
        verificationSource: d.verificationSource ?? 'AdminVerified',
      }));
    } else {
      dbDoctors = [...testStore.doctors];
    }

    // Supplement with real OpenStreetMap clinic/doctor listings when not in test
    let osmDoctors: Doctor[] = [];
    if (ENV.NODE_ENV !== 'test') {
      let center: Coordinates | null = null;
      let resolvedCity = String(city || ENV.DEFAULT_CITY);

      if (lat && lng && !isNaN(parseFloat(String(lat))) && !isNaN(parseFloat(String(lng)))) {
        center = { lat: parseFloat(String(lat)), lng: parseFloat(String(lng)) };
      } else if (city && String(city).trim().length >= 2) {
        const geo = await geocodeLocationIndia(String(city));
        if (geo) {
          center = geo.coords;
          resolvedCity = geo.city || resolvedCity;
        }
      } else {
        center = { lat: ENV.DEFAULT_LAT, lng: ENV.DEFAULT_LNG };
      }

      if (center) {
        osmDoctors = await fetchOsmDoctorsNear(center.lat, center.lng, 8, resolvedCity);
      }
    }

    let combined = [...dbDoctors, ...osmDoctors];
    if (specialization) {
      const s = String(specialization).toLowerCase();
      combined = combined.filter((d) => d.specialization.toLowerCase().includes(s));
    }
    if (query) {
      const q = String(query).toLowerCase();
      combined = combined.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          d.associatedFacilityName.toLowerCase().includes(q) ||
          d.city.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({ success: true, data: combined });
  } catch (error) {
    next(error);
  }
};
