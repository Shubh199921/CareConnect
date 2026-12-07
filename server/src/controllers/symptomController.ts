import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';

export const listSymptoms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bodyArea, category, query } = req.query;

    if (await checkDatabaseConnection()) {
      const dbSymptoms = await prisma.symptom.findMany({
        where: {
          ...(bodyArea && bodyArea !== 'all' ? { bodyArea: String(bodyArea) as any } : {}),
          ...(category && category !== 'all' ? { categoryId: String(category) } : {}),
          ...(query
            ? {
                OR: [
                  { name: { contains: String(query), mode: 'insensitive' } },
                  { description: { contains: String(query), mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: [{ isRedFlag: 'desc' }, { name: 'asc' }],
      });

      const mapped = dbSymptoms.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.categoryId,
        bodyArea: s.bodyArea,
        description: s.description,
        isRedFlag: s.isRedFlag,
        commonQuestions: Array.isArray(s.commonQuestions) ? s.commonQuestions : [],
      }));

      return res.status(200).json({ success: true, data: mapped });
    }

    let results = [...testStore.symptoms];
    if (bodyArea && bodyArea !== 'all') results = results.filter((s) => s.bodyArea === bodyArea);
    if (category && category !== 'all') results = results.filter((s) => s.category === category);
    if (query) {
      const q = String(query).toLowerCase();
      results = results.filter(
        (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};
