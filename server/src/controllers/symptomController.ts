import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';

export const listSymptoms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bodyArea, category, query } = req.query;

    let results = [...dbStore.symptoms];

    if (bodyArea) {
      results = results.filter((s) => s.bodyArea === bodyArea);
    }

    if (category) {
      results = results.filter((s) => s.category === category);
    }

    if (query) {
      const q = String(query).toLowerCase();
      results = results.filter(
        (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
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
