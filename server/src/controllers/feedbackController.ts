import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { z } from 'zod';

export const feedbackSchema = z.object({
  type: z.enum(['facility_correction', 'content_correction', 'bug_report', 'general']),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().min(10, 'Please provide at least 10 characters of detail').max(2000),
  targetEntityId: z.string().optional(),
});

export const submitFeedback = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, subject, message, targetEntityId } = req.body;

    if (await checkDatabaseConnection()) {
      const created = await prisma.feedbackReport.create({
        data: {
          userId: req.user?.id || null,
          type,
          subject,
          message,
          targetEntityId: targetEntityId || null,
        },
      });
      return res.status(201).json({
        success: true,
        message: 'Thank you! Your report has been submitted to CareConnect moderators for verification.',
        data: created,
      });
    }

    const item = {
      id: `fb_${Date.now()}`,
      type,
      subject,
      message,
      targetEntityId,
      status: 'PENDING' as const,
      createdAt: new Date().toISOString(),
    };
    testStore.feedbackReports.unshift(item);
    return res.status(201).json({
      success: true,
      message: 'Thank you! Your report has been submitted.',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};
