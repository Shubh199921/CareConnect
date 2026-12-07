import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { UserProfile, HealthcareFacility } from '@careconnect/shared';

function mapPrismaProfile(u: any): UserProfile {
  return {
    id: u.id,
    email: u.email,
    fullName: u.profile?.fullName || u.email.split('@')[0],
    role: u.role,
    age: u.profile?.age ?? undefined,
    gender: u.profile?.gender ?? undefined,
    city: u.profile?.city ?? undefined,
    state: u.profile?.state ?? undefined,
    pincode: u.profile?.pincode ?? undefined,
    emergencyContactName: u.profile?.emergencyContactName ?? undefined,
    emergencyContactPhone: u.profile?.emergencyContactPhone ?? undefined,
    bloodGroup: u.profile?.bloodGroup ?? undefined,
    medicalHistory: u.profile?.medicalHistory ?? [],
    allergies: u.profile?.allergies ?? [],
    currentMedications: u.profile?.currentMedications ?? [],
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  };
}

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { profile: true },
      });
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      return res.status(200).json({ success: true, data: mapPrismaProfile(user) });
    }

    const user = testStore.users.find((u) => u.id === req.user!.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, data: user.profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updates = req.body;

    if (await checkDatabaseConnection()) {
      const existing = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { profile: true },
      });
      if (!existing) return res.status(404).json({ success: false, message: 'User not found' });

      const updatedUser = await prisma.user.update({
        where: { id: req.user!.id },
        data: {
          profile: {
            upsert: {
              create: {
                fullName: updates.fullName || existing.email.split('@')[0],
                age: updates.age,
                gender: updates.gender,
                city: updates.city,
                state: updates.state,
                pincode: updates.pincode,
                emergencyContactName: updates.emergencyContactName,
                emergencyContactPhone: updates.emergencyContactPhone,
                bloodGroup: updates.bloodGroup,
                medicalHistory: updates.medicalHistory || [],
                allergies: updates.allergies || [],
                currentMedications: updates.currentMedications || [],
              },
              update: {
                ...(updates.fullName !== undefined && { fullName: updates.fullName }),
                ...(updates.age !== undefined && { age: updates.age }),
                ...(updates.gender !== undefined && { gender: updates.gender }),
                ...(updates.city !== undefined && { city: updates.city }),
                ...(updates.state !== undefined && { state: updates.state }),
                ...(updates.pincode !== undefined && { pincode: updates.pincode }),
                ...(updates.emergencyContactName !== undefined && { emergencyContactName: updates.emergencyContactName }),
                ...(updates.emergencyContactPhone !== undefined && { emergencyContactPhone: updates.emergencyContactPhone }),
                ...(updates.bloodGroup !== undefined && { bloodGroup: updates.bloodGroup }),
                ...(updates.medicalHistory !== undefined && { medicalHistory: updates.medicalHistory }),
                ...(updates.allergies !== undefined && { allergies: updates.allergies }),
                ...(updates.currentMedications !== undefined && { currentMedications: updates.currentMedications }),
              },
            },
          },
        },
        include: { profile: true },
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: mapPrismaProfile(updatedUser),
      });
    }

    const user = testStore.users.find((u) => u.id === req.user!.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const updatedProfile: UserProfile = {
      ...user.profile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    user.profile = updatedProfile;
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      await prisma.user.delete({ where: { id: req.user!.id } });
      return res.status(200).json({
        success: true,
        message: 'Your account and personal health data have been permanently deleted.',
      });
    }

    const index = testStore.users.findIndex((u) => u.id === req.user!.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });

    testStore.users.splice(index, 1);
    testStore.assessments = testStore.assessments.filter((a) => a.userId !== req.user!.id);
    testStore.savedFacilities = testStore.savedFacilities.filter((s) => s.userId !== req.user!.id);

    return res.status(200).json({
      success: true,
      message: 'Your account and personal health data have been safely removed.',
    });
  } catch (error) {
    next(error);
  }
};

export const listSavedFacilities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const saved = await prisma.savedFacility.findMany({
        where: { userId: req.user!.id },
        include: { facility: true },
        orderBy: { createdAt: 'desc' },
      });

      const mapped: HealthcareFacility[] = saved.map((s) => ({
        id: s.facility.id,
        externalOsmId: s.facility.externalOsmId ?? undefined,
        name: s.facility.name,
        type: s.facility.type,
        address: s.facility.address,
        city: s.facility.city,
        state: s.facility.state,
        pincode: s.facility.pincode,
        coordinates: { lat: s.facility.latitude, lng: s.facility.longitude },
        phoneNumber: s.facility.phoneNumber ?? undefined,
        emergencyNumber: s.facility.emergencyNumber ?? undefined,
        openingHours: s.facility.openingHours ?? undefined,
        isOpen24Hours: s.facility.isOpen24Hours,
        isVerified: s.facility.isVerified,
        source: s.facility.source as any,
        lastVerifiedDate: s.facility.lastVerifiedDate?.toISOString().split('T')[0],
        servicesAvailable: s.facility.servicesAvailable,
        website: s.facility.website ?? undefined,
      }));

      return res.status(200).json({ success: true, data: mapped });
    }

    const items = testStore.savedFacilities
      .filter((s) => s.userId === req.user!.id)
      .map((s) => s.facility);
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const saveFacility = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const facility: HealthcareFacility = req.body;
    if (!facility || !facility.name || !facility.coordinates) {
      return res.status(400).json({ success: false, message: 'Valid facility payload is required' });
    }

    if (await checkDatabaseConnection()) {
      let dbFacilityId = facility.id;

      // Check if already in HealthcareFacility by id or externalOsmId
      const existingById = await prisma.healthcareFacility.findUnique({ where: { id: facility.id } }).catch(() => null);
      if (existingById) {
        dbFacilityId = existingById.id;
      } else if (facility.externalOsmId) {
        const existingOsm = await prisma.healthcareFacility.findFirst({
          where: { externalOsmId: facility.externalOsmId },
        });
        if (existingOsm) {
          dbFacilityId = existingOsm.id;
        } else {
          const createdOsm = await prisma.healthcareFacility.create({
            data: {
              externalOsmId: facility.externalOsmId,
              name: facility.name,
              type: facility.type,
              address: facility.address,
              city: facility.city || 'India',
              state: facility.state || 'India',
              pincode: facility.pincode || '',
              latitude: facility.coordinates.lat,
              longitude: facility.coordinates.lng,
              phoneNumber: facility.phoneNumber,
              emergencyNumber: facility.emergencyNumber,
              openingHours: facility.openingHours,
              isOpen24Hours: facility.isOpen24Hours || false,
              isVerified: facility.isVerified || false,
              source: facility.source || 'OpenStreetMap',
              servicesAvailable: facility.servicesAvailable || [],
              website: facility.website,
            },
          });
          dbFacilityId = createdOsm.id;
        }
      } else {
        const created = await prisma.healthcareFacility.create({
          data: {
            name: facility.name,
            type: facility.type,
            address: facility.address,
            city: facility.city || 'India',
            state: facility.state || 'India',
            pincode: facility.pincode || '',
            latitude: facility.coordinates.lat,
            longitude: facility.coordinates.lng,
            phoneNumber: facility.phoneNumber,
            emergencyNumber: facility.emergencyNumber,
            openingHours: facility.openingHours,
            isOpen24Hours: facility.isOpen24Hours || false,
            isVerified: facility.isVerified || false,
            source: facility.source || 'OpenStreetMap',
            servicesAvailable: facility.servicesAvailable || [],
            website: facility.website,
          },
        });
        dbFacilityId = created.id;
      }

      await prisma.savedFacility.upsert({
        where: { userId_facilityId: { userId: req.user!.id, facilityId: dbFacilityId } },
        update: {},
        create: { userId: req.user!.id, facilityId: dbFacilityId },
      });

      return res.status(200).json({
        success: true,
        message: 'Facility bookmarked to your health dashboard',
        data: { facilityId: dbFacilityId },
      });
    }

    const exists = testStore.savedFacilities.some(
      (s) => s.userId === req.user!.id && s.facility.id === facility.id
    );
    if (!exists) {
      testStore.savedFacilities.push({ userId: req.user!.id, facility });
    }
    return res.status(200).json({
      success: true,
      message: 'Facility bookmarked to your health dashboard',
      data: { facilityId: facility.id },
    });
  } catch (error) {
    next(error);
  }
};

export const unsaveFacility = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { facilityId } = req.params;
    if (await checkDatabaseConnection()) {
      await prisma.savedFacility.deleteMany({
        where: {
          userId: req.user!.id,
          OR: [{ facilityId }, { facility: { externalOsmId: facilityId } }],
        },
      });
      return res.status(200).json({ success: true, message: 'Removed from saved facilities' });
    }

    testStore.savedFacilities = testStore.savedFacilities.filter(
      (s) => !(s.userId === req.user!.id && s.facility.id === facilityId)
    );
    return res.status(200).json({ success: true, message: 'Removed from saved facilities' });
  } catch (error) {
    next(error);
  }
};
