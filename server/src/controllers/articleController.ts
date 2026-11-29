import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../lib/dbStore';

export const listArticles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, query } = req.query;

    let articles = [...dbStore.articles];

    if (category && category !== 'all') {
      articles = articles.filter((a) => a.category === category);
    }

    if (query) {
      const q = String(query).toLowerCase();
      articles = articles.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      data: articles,
    });
  } catch (error) {
    next(error);
  }
};

export const getArticleBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const article = dbStore.articles.find((a) => a.slug === slug);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Health article not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    next(error);
  }
};
