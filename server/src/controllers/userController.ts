import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';
import { UserProfile } from '@careconnect/shared';

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = dbStore.users.find((u) => u.id === req.user!.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.status(200).json({ success: true, data: user.profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = dbStore.users.find((u) => u.id === req.user!.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updates = req.body;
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
    const index = dbStore.users.findIndex((u) => u.id === req.user!.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Soft delete or remove
    dbStore.users.splice(index, 1);
    // Remove user assessments
    dbStore.assessments = dbStore.assessments.filter((a) => a.userId !== req.user!.id);

    return res.status(200).json({
      success: true,
      message: 'Your account and personal health data have been safely removed.',
    });
  } catch (error) {
    next(error);
  }
};
