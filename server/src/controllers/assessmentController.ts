import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { runClinicalAssessment } from '../services/assessmentEngine';
import { DiseaseSeed } from '../data/govtMedicalCatalog';
import { AssessmentRequest, AssessmentResult } from '@careconnect/shared';

export const submitAssessment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inputs: AssessmentRequest = req.body;

    if (await checkDatabaseConnection()) {
      // Load curated diseases + symptom weights + red-flag symptoms from PostgreSQL
      const [dbDiseases, dbRedFlags] = await Promise.all([
        prisma.disease.findMany({
          include: {
            diseaseSymptoms: true,
            precautions: true,
            references: true,
          },
        }),
        prisma.symptom.findMany({
          where: { isRedFlag: true },
          select: { id: true },
        }),
      ]);

      const catalog: DiseaseSeed[] = dbDiseases.map((d) => ({
        id: d.id,
        name: d.name,
        category: d.category,
        overview: d.overview,
        causes: d.causes,
        commonSymptoms: [],
        riskFactors: d.riskFactors,
        prevention: d.precautions.sort((a, b) => a.order - b.order).map((p) => p.description),
        warningSigns: d.warningSigns,
        generalCare: d.generalCare,
        consultSpecialist: d.consultSpecialist,
        references: d.references.map((r) => ({ sourceName: r.sourceName, url: r.url })),
        reviewedBy: d.reviewedBy,
        lastReviewedDate: d.lastReviewedDate.toISOString().split('T')[0],
        symptomWeights: d.diseaseSymptoms.map((ds) => ({
          symptomId: ds.symptomId,
          weight: ds.weight,
          isMandatory: ds.isMandatory,
        })),
      }));

      const redFlagSet = new Set(dbRedFlags.map((r) => r.id));

      // Create AssessmentSession + Responses + Result inside PostgreSQL
      const session = await prisma.assessmentSession.create({
        data: {
          userId: req.user?.id || null,
          age: inputs.age,
          gender: inputs.gender || null,
          preExistingConditions: inputs.preExistingConditions || [],
          allergies: inputs.allergies || [],
          currentMedications: inputs.currentMedications || [],
          additionalNotes: inputs.additionalNotes || null,
          followUpAnswers: (inputs.followUpAnswers || []) as any,
          responses: {
            create: inputs.symptoms.map((s) => ({
              symptomId: s.symptomId,
              symptomName: s.symptomName,
              severity: s.severity,
              durationDays: s.durationDays,
              progression: s.progression,
              notes: s.notes || null,
            })),
          },
        },
      });

      const result = runClinicalAssessment(session.id, inputs, catalog, redFlagSet);

      await prisma.assessmentResult.create({
        data: {
          sessionId: session.id,
          urgency: result.urgency,
          isEmergency: result.isEmergency,
          emergencyReason: result.emergencyReason || null,
          summary: result.summary,
          resultData: result as any,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Assessment completed successfully',
        data: result,
      });
    }

    // Isolated test fallback
    const assessmentId = `assess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const redFlagSet = new Set(testStore.symptoms.filter((s) => s.isRedFlag).map((s) => s.id));
    const result = runClinicalAssessment(assessmentId, inputs, testStore.diseases, redFlagSet);

    testStore.assessments.push({
      id: assessmentId,
      userId: req.user?.id,
      timestamp: result.timestamp,
      inputs,
      result,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment completed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (await checkDatabaseConnection()) {
      const sessions = await prisma.assessmentSession.findMany({
        where: { userId: req.user.id },
        include: { result: true },
        orderBy: { createdAt: 'desc' },
      });

      const results: AssessmentResult[] = sessions
        .filter((s) => s.result && s.result.resultData)
        .map((s) => s.result!.resultData as unknown as AssessmentResult);

      return res.status(200).json({ success: true, data: results });
    }

    const userAssessments = testStore.assessments
      .filter((a) => a.userId === req.user!.id)
      .map((a) => a.result)
      .reverse();

    return res.status(200).json({ success: true, data: userAssessments });
  } catch (error) {
    next(error);
  }
};

export const claimGuestAssessment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Please sign in to save this assessment to your account.' });
    }

    if (await checkDatabaseConnection()) {
      const session = await prisma.assessmentSession.findUnique({ where: { id } });
      if (!session) {
        return res.status(404).json({ success: false, message: 'Assessment report not found' });
      }
      if (session.userId && session.userId !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: Assessment belongs to another account' });
      }
      await prisma.assessmentSession.update({
        where: { id },
        data: { userId: req.user.id },
      });
      return res.status(200).json({ success: true, message: 'Assessment saved to your health history.' });
    }

    const record = testStore.assessments.find((a) => a.id === id);
    if (!record) return res.status(404).json({ success: false, message: 'Assessment report not found' });
    if (record.userId && record.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    record.userId = req.user.id;
    return res.status(200).json({ success: true, message: 'Assessment saved to your health history.' });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (await checkDatabaseConnection()) {
      const session = await prisma.assessmentSession.findUnique({
        where: { id },
        include: { result: true },
      });
      if (!session || !session.result) {
        return res.status(404).json({ success: false, message: 'Assessment report not found' });
      }
      if (session.userId && (!req.user || (req.user.id !== session.userId && req.user.role !== 'ADMIN'))) {
        return res.status(403).json({ success: false, message: 'Forbidden: Cannot access another user’s private assessment' });
      }
      return res.status(200).json({ success: true, data: session.result.resultData });
    }

    const assessment = testStore.assessments.find((a) => a.id === id);
    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment report not found' });
    }
    return res.status(200).json({ success: true, data: assessment.result });
  } catch (error) {
    next(error);
  }
};

export const deleteAssessment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (await checkDatabaseConnection()) {
      const session = await prisma.assessmentSession.findUnique({ where: { id } });
      if (!session) {
        return res.status(404).json({ success: false, message: 'Assessment not found' });
      }
      if (session.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
        return res.status(403).json({ success: false, message: 'Unauthorized to delete this assessment' });
      }
      await prisma.assessmentSession.delete({ where: { id } });
      return res.status(200).json({ success: true, message: 'Assessment record deleted successfully' });
    }

    const index = testStore.assessments.findIndex(
      (a) => a.id === id && (a.userId === req.user!.id || req.user!.role === 'ADMIN')
    );
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Assessment not found or unauthorized' });
    }
    testStore.assessments.splice(index, 1);
    return res.status(200).json({ success: true, message: 'Assessment record deleted successfully' });
  } catch (error) {
    next(error);
  }
};
