import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore, TestStoredUser } from '../lib/dataStore';
import { AuthResponse, UserProfile } from '@careconnect/shared';

function mapPrismaUserToProfile(u: any): UserProfile {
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

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    if (await checkDatabaseConnection()) {
      const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      const created = await prisma.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          role: 'PATIENT', // Prevent role escalation on public registration
          profile: {
            create: {
              fullName: fullName.trim(),
            },
          },
        },
        include: { profile: true },
      });

      const userProfile = mapPrismaUserToProfile(created);
      const token = jwt.sign(
        { id: created.id, email: created.email, role: created.role },
        ENV.JWT_SECRET,
        { expiresIn: ENV.JWT_EXPIRES_IN as any }
      );

      const responseData: AuthResponse = { user: userProfile, token };
      return res.status(201).json({
        success: true,
        message: 'Account registered successfully',
        data: responseData,
      });
    }

    // Isolated test fallback
    const existing = testStore.users.find((u) => u.email === normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const newId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newUserProfile: UserProfile = {
      id: newId,
      email: normalizedEmail,
      fullName: fullName.trim(),
      role: 'PATIENT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const newStoredUser: TestStoredUser = {
      id: newId,
      email: normalizedEmail,
      passwordHash,
      role: 'PATIENT',
      isActive: true,
      profile: newUserProfile,
    };
    testStore.users.push(newStoredUser);

    const token = jwt.sign(
      { id: newStoredUser.id, email: newStoredUser.email, role: newStoredUser.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN as any }
    );

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: { user: newUserProfile, token } as AuthResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: { profile: true },
      });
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

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: { user: mapPrismaUserToProfile(user), token } as AuthResponse,
      });
    }

    const user = testStore.users.find((u) => u.email === normalizedEmail);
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

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { user: user.profile, token } as AuthResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { profile: true },
      });
      if (!user) {
        return res.status(404).json({ success: false, message: 'User account not found' });
      }
      return res.status(200).json({ success: true, data: mapPrismaUserToProfile(user) });
    }

    const user = testStore.users.find((u) => u.id === req.user!.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found' });
    }
    return res.status(200).json({ success: true, data: user.profile });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const { currentPassword, newPassword } = req.body;
    const newHash = await bcrypt.hash(newPassword, 10);

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });

      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }

      await prisma.user.update({
        where: { id: req.user.id },
        data: { passwordHash: newHash },
      });

      return res.status(200).json({ success: true, message: 'Password updated successfully.' });
    }

    const user = testStore.users.find((u) => u.id === req.user!.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    user.passwordHash = newHash;
    return res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const resetToken = crypto.randomInt(100000, 999999).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { resetToken, resetTokenExpires: expires },
        });
        if (ENV.NODE_ENV === 'development') {
          console.log(`[Password Reset Dev Notice] Token generated for ${normalizedEmail}: ${resetToken}`);
        }
      }
      return res.status(200).json({
        success: true,
        message: 'If an account matches this email, a password reset code has been generated. Contact your administrator or check server logs if email SMTP is not configured.',
      });
    }

    const user = testStore.users.find((u) => u.email === normalizedEmail);
    if (user) {
      user.resetToken = resetToken;
      user.resetTokenExpires = expires;
    }
    return res.status(200).json({
      success: true,
      message: 'If an account matches this email, a password reset code has been generated.',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const { token, newPassword } = req.body;
    const newHash = await bcrypt.hash(newPassword, 10);

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (!user || user.resetToken !== token || !user.resetTokenExpires || user.resetTokenExpires < new Date()) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash, resetToken: null, resetTokenExpires: null },
      });
      return res.status(200).json({ success: true, message: 'Password reset successfully. Please sign in.' });
    }

    const user = testStore.users.find((u) => u.email === normalizedEmail);
    if (!user || user.resetToken !== token || !user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }
    user.passwordHash = newHash;
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    return res.status(200).json({ success: true, message: 'Password reset successfully. Please sign in.' });
  } catch (error) {
    next(error);
  }
};
