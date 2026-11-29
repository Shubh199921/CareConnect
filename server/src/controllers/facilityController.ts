import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';
import { HealthcareFacility, Coordinates } from '@careconnect/shared';

// Haversine distance formula in kilometers
function calculateHaversineDistance(c1: Coordinates, c2: Coordinates): number {
  const R = 6371; // Earth radius in km
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal place
}

export const searchFacilities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, query, lat, lng, radiusKm, isVerifiedOnly, isOpen24HoursOnly } = req.query;

    let facilities = [...dbStore.facilities];

    if (type && type !== 'all') {
      facilities = facilities.filter((f) => f.type === type);
    }

    if (query) {
      const q = String(query).toLowerCase();
      facilities = facilities.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q) ||
          f.city.toLowerCase().includes(q) ||
          f.pincode.includes(q) ||
          f.servicesAvailable?.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (isVerifiedOnly === 'true') {
      facilities = facilities.filter((f) => f.isVerified);
    }

    if (isOpen24HoursOnly === 'true') {
      facilities = facilities.filter((f) => f.isOpen24Hours);
    }

    // Distance calculation if coordinates are passed
    if (lat && lng) {
      const userCoords: Coordinates = {
        lat: parseFloat(String(lat)),
        lng: parseFloat(String(lng)),
      };
      const radius = radiusKm ? parseFloat(String(radiusKm)) : 30;

      facilities = facilities
        .map((f) => {
          const dist = calculateHaversineDistance(userCoords, f.coordinates);
          return { ...f, distanceKm: dist };
        })
        .filter((f) => f.distanceKm <= radius)
        .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
    }

    return res.status(200).json({
      success: true,
      data: facilities,
    });
  } catch (error) {
    next(error);
  }
};

export const getFacilityById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const facility = dbStore.facilities.find((f) => f.id === id);

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Healthcare facility not found',
      });
    }

    const doctors = dbStore.doctors.filter(
      (d) => d.associatedFacilityId === id || d.associatedFacilityName === facility.name
    );

    return res.status(200).json({
      success: true,
      data: {
        ...facility,
        associatedDoctors: doctors,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listDoctors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { specialization, city, query } = req.query;

    let doctors = [...dbStore.doctors];

    if (specialization) {
      const spec = String(specialization).toLowerCase();
      doctors = doctors.filter((d) => d.specialization.toLowerCase().includes(spec));
    }

    if (city) {
      const c = String(city).toLowerCase();
      doctors = doctors.filter((d) => d.city.toLowerCase().includes(c));
    }

    if (query) {
      const q = String(query).toLowerCase();
      doctors = doctors.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          d.associatedFacilityName.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};
