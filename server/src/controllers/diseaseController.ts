import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';

export const listDiseases = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, query } = req.query;

    let results = [...dbStore.diseases];

    if (category && category !== 'all') {
      results = results.filter((d) => d.category === category);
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

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

export const getDiseaseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const disease = dbStore.diseases.find((d) => d.id === id);

    if (!disease) {
      return res.status(404).json({
        success: false,
        message: 'Medical condition not found in catalog',
      });
    }

    return res.status(200).json({
      success: true,
      data: disease,
    });
  } catch (error) {
    next(error);
  }
};
