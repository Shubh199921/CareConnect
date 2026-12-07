import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { DiseaseInfo } from '@careconnect/shared';

function mapPrismaDisease(d: any): DiseaseInfo {
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    overview: d.overview,
    causes: d.causes || [],
    commonSymptoms: (d.diseaseSymptoms || []).map((ds: any) => ds.symptom?.name || ds.symptomId),
    riskFactors: d.riskFactors || [],
    prevention: (d.precautions || [])
      .sort((a: any, b: any) => a.order - b.order)
      .map((p: any) => p.description),
    warningSigns: d.warningSigns || [],
    generalCare: d.generalCare || [],
    consultSpecialist: d.consultSpecialist,
    references: (d.references || []).map((r: any) => ({
      sourceName: r.sourceName,
      url: r.url,
    })),
    reviewedBy: d.reviewedBy,
    lastReviewedDate: d.lastReviewedDate.toISOString().split('T')[0],
  };
}

export const listDiseases = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, query } = req.query;

    if (await checkDatabaseConnection()) {
      const rows = await prisma.disease.findMany({
        where: {
          ...(category && category !== 'all' ? { category: { contains: String(category), mode: 'insensitive' } } : {}),
        },
        include: {
          diseaseSymptoms: { include: { symptom: true } },
          precautions: true,
          references: true,
        },
        orderBy: { name: 'asc' },
      });

      let mapped = rows.map(mapPrismaDisease);
      if (query) {
        const q = String(query).toLowerCase();
        mapped = mapped.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.overview.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q) ||
            d.commonSymptoms.some((s) => s.toLowerCase().includes(q))
        );
      }

      return res.status(200).json({ success: true, data: mapped });
    }

    let results = [...testStore.diseases];
    if (category && category !== 'all') {
      results = results.filter((d) => d.category.toLowerCase().includes(String(category).toLowerCase()));
    }
    if (query) {
      const q = String(query).toLowerCase();
      results = results.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.overview.toLowerCase().includes(q) ||
          d.commonSymptoms.some((s) => s.toLowerCase().includes(q))
      );
    }

    return res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const getDiseaseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (await checkDatabaseConnection()) {
      const row = await prisma.disease.findUnique({
        where: { id },
        include: {
          diseaseSymptoms: { include: { symptom: true } },
          precautions: true,
          references: true,
        },
      });
      if (!row) {
        return res.status(404).json({ success: false, message: 'Medical condition not found in catalog' });
      }
      return res.status(200).json({ success: true, data: mapPrismaDisease(row) });
    }

    const disease = testStore.diseases.find((d) => d.id === id);
    if (!disease) {
      return res.status(404).json({ success: false, message: 'Medical condition not found in catalog' });
    }
    return res.status(200).json({ success: true, data: disease });
  } catch (error) {
    next(error);
  }
};
