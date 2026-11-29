import { z } from 'zod';

export const facilityFilterSchema = z.object({
  type: z.enum(['hospital', 'clinic', 'pharmacy', 'diagnostic_center']).optional(),
  query: z.string().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().default(15),
  isVerifiedOnly: z.coerce.boolean().optional(),
  isOpen24HoursOnly: z.coerce.boolean().optional(),
});

export const createFacilitySchema = z.object({
  name: z.string().min(2, 'Facility name must be at least 2 characters'),
  type: z.enum(['hospital', 'clinic', 'pharmacy', 'diagnostic_center']),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().default('Maharashtra'),
  pincode: z.string().min(6, 'Valid PIN code required'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phoneNumber: z.string().optional(),
  emergencyNumber: z.string().optional(),
  openingHours: z.string().optional(),
  isOpen24Hours: z.boolean().default(false),
  servicesAvailable: z.array(z.string()).default([]),
  website: z.string().url().optional().or(z.literal('')),
});
