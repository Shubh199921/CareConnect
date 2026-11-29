import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';
import { HealthcareFacility, DiseaseInfo } from '@careconnect/shared';

export const getStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = {
      totalUsers: dbStore.users.length,
      totalAssessments: dbStore.assessments.length,
      totalFacilities: dbStore.facilities.length,
      totalDiseases: dbStore.diseases.length,
      totalDoctors: dbStore.doctors.length,
      totalArticles: dbStore.articles.length,
      verifiedFacilities: dbStore.facilities.filter((f) => f.isVerified).length,
    };

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = dbStore.users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      profile: u.profile,
    }));

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = dbStore.users.find((u) => u.id === id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;

    return res.status(200).json({
      success: true,
      message: `User account has been ${user.isActive ? 'activated' : 'deactivated'}`,
      data: { id: user.id, isActive: user.isActive },
    });
  } catch (error) {
    next(error);
  }
};

export const addFacility = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newFacility: HealthcareFacility = {
      id: `fac_${Date.now()}`,
      ...req.body,
      isVerified: true,
      source: 'AdminVerified',
      lastVerifiedDate: new Date().toISOString().split('T')[0],
      coordinates: {
        lat: req.body.latitude,
        lng: req.body.longitude,
      },
    };

    dbStore.facilities.unshift(newFacility);

    return res.status(201).json({
      success: true,
      message: 'Healthcare facility added and verified successfully',
      data: newFacility,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyFacility = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const facility = dbStore.facilities.find((f) => f.id === id);

    if (!facility) {
      return res.status(404).json({ success: false, message: 'Facility not found' });
    }

    facility.isVerified = true;
    facility.lastVerifiedDate = new Date().toISOString().split('T')[0];

    return res.status(200).json({
      success: true,
      message: 'Facility verified successfully',
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};

export const addDisease = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newDisease: DiseaseInfo = {
      id: req.body.id || `disease_${Date.now()}`,
      reviewedBy: 'CareConnect Admin Board',
      lastReviewedDate: new Date().toISOString().split('T')[0],
      ...req.body,
    };

    dbStore.diseases.unshift(newDisease);

    return res.status(201).json({
      success: true,
      message: 'Medical condition added successfully to catalog',
      data: newDisease,
    });
  } catch (error) {
    next(error);
  }
};
