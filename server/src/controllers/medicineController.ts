import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';

export const listMedicines = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { query, category } = req.query;

    if (await checkDatabaseConnection()) {
      const rows = await prisma.medicineInfo.findMany({
        where: {
          ...(category && category !== 'all' ? { category: { contains: String(category), mode: 'insensitive' } } : {}),
          ...(query
            ? {
                OR: [
                  { genericName: { contains: String(query), mode: 'insensitive' } },
                  { activeIngredient: { contains: String(query), mode: 'insensitive' } },
                  { generalPurpose: { contains: String(query), mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: { genericName: 'asc' },
      });

      const mapped = rows.map((m) => ({
        id: m.id,
        genericName: m.genericName,
        category: m.category,
        activeIngredient: m.activeIngredient,
        generalPurpose: m.generalPurpose,
        commonPrecautions: m.commonPrecautions,
        possibleSideEffects: m.possibleSideEffects,
        storageInfo: m.storageInfo,
        prescriptionStatus: m.prescriptionStatus,
        relatedConditions: m.relatedConditions,
        sourceName: m.sourceName,
        sourceUrl: m.sourceUrl,
        lastReviewedDate: m.lastReviewedDate.toISOString().split('T')[0],
      }));

      return res.status(200).json({ success: true, data: mapped });
    }

    let items = [...testStore.medicines];
    if (category && category !== 'all') {
      items = items.filter((m) => m.category.toLowerCase().includes(String(category).toLowerCase()));
    }
    if (query) {
      const q = String(query).toLowerCase();
      items = items.filter(
        (m) =>
          m.genericName.toLowerCase().includes(q) ||
          m.activeIngredient.toLowerCase().includes(q) ||
          m.generalPurpose.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const listFirstAidProtocols = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (await checkDatabaseConnection()) {
      const rows = await prisma.firstAidProtocol.findMany({ orderBy: { urgencyLevel: 'asc' } });
      const mapped = rows.map((fa) => ({
        id: fa.id,
        title: fa.title,
        category: fa.category,
        urgencyLevel: fa.urgencyLevel,
        summary: fa.summary,
        doSteps: fa.doSteps,
        dontSteps: fa.dontSteps,
        whenToCallEmergency: fa.whenToCallEmergency,
        sourceName: fa.sourceName,
        sourceUrl: fa.sourceUrl,
        lastReviewedDate: fa.lastReviewedDate.toISOString().split('T')[0],
      }));
      return res.status(200).json({ success: true, data: mapped });
    }

    return res.status(200).json({ success: true, data: testStore.firstAid });
  } catch (error) {
    next(error);
  }
};
