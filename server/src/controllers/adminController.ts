import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { HealthcareFacility } from '@careconnect/shared';

async function recordAudit(userId: string | undefined, action: string, entity: string, entityId?: string, details?: any) {
  if (await checkDatabaseConnection()) {
    await prisma.auditLog.create({
      data: { userId: userId || null, action, entity, entityId: entityId || null, details: details || null },
    });
  } else {
    testStore.auditLogs.unshift({
      id: `audit_${Date.now()}`,
      userId,
      action,
      entity,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    });
  }
}

export const getStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const [
        totalUsers,
        totalAssessments,
        totalFacilities,
        verifiedFacilities,
        totalDiseases,
        totalDoctors,
        totalArticles,
        pendingFeedback,
        urgencyBreakdown,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.assessmentSession.count(),
        prisma.healthcareFacility.count(),
        prisma.healthcareFacility.count({ where: { isVerified: true } }),
        prisma.disease.count(),
        prisma.doctor.count(),
        prisma.healthArticle.count(),
        prisma.feedbackReport.count({ where: { status: 'PENDING' } }),
        prisma.assessmentResult.groupBy({
          by: ['urgency'],
          _count: { urgency: true },
        }),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          totalUsers,
          totalAssessments,
          totalFacilities,
          verifiedFacilities,
          totalDiseases,
          totalDoctors,
          totalArticles,
          pendingFeedback,
          urgencyBreakdown: urgencyBreakdown.map((u) => ({
            urgency: u.urgency,
            count: u._count.urgency,
          })),
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: testStore.users.length,
        totalAssessments: testStore.assessments.length,
        totalFacilities: testStore.facilities.length,
        verifiedFacilities: testStore.facilities.filter((f) => f.isVerified).length,
        totalDiseases: testStore.diseases.length,
        totalDoctors: testStore.doctors.length,
        totalArticles: testStore.articles.length,
        pendingFeedback: testStore.feedbackReports.filter((f) => f.status === 'PENDING').length,
        urgencyBreakdown: [],
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const rows = await prisma.user.findMany({
        include: { profile: true, _count: { select: { assessments: true } } },
        orderBy: { createdAt: 'desc' },
      });
      const mapped = rows.map((u) => ({
        id: u.id,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        fullName: u.profile?.fullName || u.email.split('@')[0],
        city: u.profile?.city || '',
        assessmentCount: u._count.assessments,
        createdAt: u.createdAt.toISOString(),
      }));
      return res.status(200).json({ success: true, data: mapped });
    }

    const users = testStore.users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      fullName: u.profile.fullName,
      city: u.profile.city || '',
      assessmentCount: testStore.assessments.filter((a) => a.userId === u.id).length,
      createdAt: u.profile.createdAt,
    }));
    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (id === req.user!.id) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate your own administrator account.' });
    }

    if (await checkDatabaseConnection()) {
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });

      const updated = await prisma.user.update({
        where: { id },
        data: { isActive: !user.isActive },
      });
      await recordAudit(req.user!.id, 'TOGGLE_USER_STATUS', 'User', id, { isActive: updated.isActive });

      return res.status(200).json({
        success: true,
        message: `User account has been ${updated.isActive ? 'activated' : 'deactivated'}`,
        data: { id: updated.id, isActive: updated.isActive },
      });
    }

    const user = testStore.users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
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
    const body = req.body;

    if (await checkDatabaseConnection()) {
      const created = await prisma.healthcareFacility.create({
        data: {
          name: body.name,
          type: body.type,
          address: body.address,
          city: body.city,
          state: body.state || 'India',
          pincode: body.pincode || '',
          latitude: body.latitude,
          longitude: body.longitude,
          phoneNumber: body.phoneNumber || null,
          emergencyNumber: body.emergencyNumber || null,
          openingHours: body.openingHours || (body.isOpen24Hours ? 'Open 24/7' : null),
          isOpen24Hours: Boolean(body.isOpen24Hours),
          isVerified: true,
          source: 'AdminVerified',
          lastVerifiedDate: new Date(),
          servicesAvailable: body.servicesAvailable || [],
          website: body.website || null,
        },
      });
      await recordAudit(req.user!.id, 'CREATE', 'Facility', created.id, { name: created.name });

      const mapped: HealthcareFacility = {
        id: created.id,
        name: created.name,
        type: created.type,
        address: created.address,
        city: created.city,
        state: created.state,
        pincode: created.pincode,
        coordinates: { lat: created.latitude, lng: created.longitude },
        phoneNumber: created.phoneNumber ?? undefined,
        emergencyNumber: created.emergencyNumber ?? undefined,
        openingHours: created.openingHours ?? undefined,
        isOpen24Hours: created.isOpen24Hours,
        isVerified: created.isVerified,
        source: 'AdminVerified',
        lastVerifiedDate: created.lastVerifiedDate?.toISOString().split('T')[0],
        servicesAvailable: created.servicesAvailable,
        website: created.website ?? undefined,
      };
      return res.status(201).json({
        success: true,
        message: 'Healthcare facility added and verified successfully',
        data: mapped,
      });
    }

    const newFacility: HealthcareFacility = {
      id: `fac_${Date.now()}`,
      name: body.name,
      type: body.type,
      address: body.address,
      city: body.city,
      state: body.state || 'India',
      pincode: body.pincode || '',
      coordinates: { lat: body.latitude, lng: body.longitude },
      phoneNumber: body.phoneNumber,
      emergencyNumber: body.emergencyNumber,
      openingHours: body.openingHours,
      isOpen24Hours: Boolean(body.isOpen24Hours),
      isVerified: true,
      source: 'AdminVerified',
      lastVerifiedDate: new Date().toISOString().split('T')[0],
      servicesAvailable: body.servicesAvailable || [],
    };
    testStore.facilities.unshift(newFacility);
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

    if (await checkDatabaseConnection()) {
      const updated = await prisma.healthcareFacility.update({
        where: { id },
        data: { isVerified: true, source: 'AdminVerified', lastVerifiedDate: new Date() },
      });
      await recordAudit(req.user!.id, 'VERIFY', 'Facility', id, { name: updated.name });
      return res.status(200).json({
        success: true,
        message: 'Facility verified successfully',
        data: updated,
      });
    }

    const facility = testStore.facilities.find((f) => f.id === id);
    if (!facility) return res.status(404).json({ success: false, message: 'Facility not found' });
    facility.isVerified = true;
    facility.lastVerifiedDate = new Date().toISOString().split('T')[0];
    return res.status(200).json({ success: true, message: 'Facility verified successfully', data: facility });
  } catch (error) {
    next(error);
  }
};

export const deleteFacility = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (await checkDatabaseConnection()) {
      await prisma.healthcareFacility.delete({ where: { id } });
      await recordAudit(req.user!.id, 'DELETE', 'Facility', id);
      return res.status(200).json({ success: true, message: 'Facility removed successfully' });
    }
    testStore.facilities = testStore.facilities.filter((f) => f.id !== id);
    return res.status(200).json({ success: true, message: 'Facility removed successfully' });
  } catch (error) {
    next(error);
  }
};

export const addDoctor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body;
    if (await checkDatabaseConnection()) {
      const created = await prisma.doctor.create({
        data: {
          name: body.name,
          specialization: body.specialization,
          qualifications: body.qualifications,
          experienceYears: Number(body.experienceYears) || 5,
          facilityId: body.facilityId || null,
          associatedFacilityName: body.associatedFacilityName,
          city: body.city,
          address: body.address,
          consultationFee: body.consultationFee || null,
          contactNumber: body.contactNumber || null,
          availableDays: body.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          isVerified: true,
          registrationNumber: body.registrationNumber,
          verificationSource: body.verificationSource || 'NMC_IMR / AdminVerified',
        },
      });
      await recordAudit(req.user!.id, 'CREATE', 'Doctor', created.id, { name: created.name, reg: created.registrationNumber });
      return res.status(201).json({ success: true, message: 'Verified doctor added to directory', data: created });
    }

    const doc = { id: `doc_${Date.now()}`, ...body, isVerified: true };
    testStore.doctors.unshift(doc);
    return res.status(201).json({ success: true, message: 'Verified doctor added to directory', data: doc });
  } catch (error) {
    next(error);
  }
};

export const addDisease = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body;
    const id = body.id || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    if (await checkDatabaseConnection()) {
      const created = await prisma.disease.create({
        data: {
          id,
          name: body.name,
          category: body.category,
          overview: body.overview,
          causes: body.causes || [],
          riskFactors: body.riskFactors || [],
          warningSigns: body.warningSigns || [],
          generalCare: body.generalCare || [],
          consultSpecialist: body.consultSpecialist || 'General Physician',
          reviewedBy: body.reviewedBy || 'CareConnect Clinical Admin',
          lastReviewedDate: new Date(),
          references: {
            create: (body.references || []).map((r: any) => ({
              sourceName: r.sourceName,
              url: r.url,
            })),
          },
          precautions: {
            create: (body.prevention || []).map((p: string, idx: number) => ({
              description: p,
              order: idx + 1,
            })),
          },
        },
      });
      await recordAudit(req.user!.id, 'CREATE', 'Disease', created.id, { name: created.name });
      return res.status(201).json({ success: true, message: 'Medical condition added successfully', data: created });
    }

    const newDisease = {
      id,
      reviewedBy: 'CareConnect Clinical Admin',
      lastReviewedDate: new Date().toISOString().split('T')[0],
      symptomWeights: [],
      ...body,
    };
    testStore.diseases.unshift(newDisease);
    return res.status(201).json({ success: true, message: 'Medical condition added successfully', data: newDisease });
  } catch (error) {
    next(error);
  }
};

export const listFeedback = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const rows = await prisma.feedbackReport.findMany({ orderBy: { createdAt: 'desc' } });
      return res.status(200).json({ success: true, data: rows });
    }
    return res.status(200).json({ success: true, data: testStore.feedbackReports });
  } catch (error) {
    next(error);
  }
};

export const resolveFeedback = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, resolution } = req.body;

    if (await checkDatabaseConnection()) {
      const updated = await prisma.feedbackReport.update({
        where: { id },
        data: { status: status || 'RESOLVED', resolution: resolution || 'Reviewed by administrator' },
      });
      await recordAudit(req.user!.id, 'RESOLVE_FEEDBACK', 'FeedbackReport', id, { status: updated.status });
      return res.status(200).json({ success: true, message: 'Feedback report updated', data: updated });
    }

    const fb = testStore.feedbackReports.find((f) => f.id === id);
    if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found' });
    fb.status = status || 'RESOLVED';
    fb.resolution = resolution || 'Reviewed by administrator';
    return res.status(200).json({ success: true, message: 'Feedback report updated', data: fb });
  } catch (error) {
    next(error);
  }
};

export const listAuditLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const rows = await prisma.auditLog.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true } } },
      });
      return res.status(200).json({ success: true, data: rows });
    }
    return res.status(200).json({ success: true, data: testStore.auditLogs });
  } catch (error) {
    next(error);
  }
};
