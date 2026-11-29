import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { dbStore, StoredUser } from '../lib/dbStore';
import { AuthResponse, UserProfile } from '@careconnect/shared';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, email, password, role } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = dbStore.users.find((u) => u.email === normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newUserProfile: UserProfile = {
      id: newId,
      email: normalizedEmail,
      fullName: fullName.trim(),
      role: role || 'PATIENT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newStoredUser: StoredUser = {
      id: newId,
      email: normalizedEmail,
      passwordHash,
      role: role || 'PATIENT',
      isActive: true,
      profile: newUserProfile,
    };

    dbStore.users.push(newStoredUser);

    const token = jwt.sign(
      { id: newStoredUser.id, email: newStoredUser.email, role: newStoredUser.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN as any }
    );

    const responseData: AuthResponse = {
      user: newUserProfile,
      token,
    };

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = dbStore.users.find((u) => u.email === normalizedEmail);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN as any }
    );

    const responseData: AuthResponse = {
      user: user.profile,
      token,
    };

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    const user = dbStore.users.find((u) => u.id === req.user!.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user.profile,
    });
  } catch (error) {
    next(error);
  }
};
