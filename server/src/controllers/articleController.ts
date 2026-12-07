import { Request, Response, NextFunction } from 'express';
import { prisma, checkDatabaseConnection } from '../lib/prisma';
import { testStore } from '../lib/dataStore';
import { HealthArticle } from '@careconnect/shared';

function mapPrismaArticle(a: any): HealthArticle {
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    category: a.category,
    summary: a.summary,
    content: a.content,
    author: a.author,
    reviewedBy: a.reviewedBy ?? undefined,
    reviewDate: a.reviewDate ? a.reviewDate.toISOString().split('T')[0] : undefined,
    sourceReferences: a.sourceReferences || [],
    readTimeMinutes: a.readTimeMinutes,
    publishedAt: a.publishedAt.toISOString().split('T')[0],
    isFeatured: a.isFeatured,
  };
}

export const listArticles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, query } = req.query;

    if (await checkDatabaseConnection()) {
      const rows = await prisma.healthArticle.findMany({
        where: {
          isPublished: true,
          ...(category && category !== 'all' ? { category: String(category) } : {}),
          ...(query
            ? {
                OR: [
                  { title: { contains: String(query), mode: 'insensitive' } },
                  { summary: { contains: String(query), mode: 'insensitive' } },
                  { content: { contains: String(query), mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
      });

      return res.status(200).json({ success: true, data: rows.map(mapPrismaArticle) });
    }

    let articles = [...testStore.articles];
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

    return res.status(200).json({ success: true, data: articles });
  } catch (error) {
    next(error);
  }
};

export const getArticleBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    if (await checkDatabaseConnection()) {
      const row = await prisma.healthArticle.findUnique({ where: { slug } });
      if (!row || !row.isPublished) {
        return res.status(404).json({ success: false, message: 'Health article not found' });
      }
      return res.status(200).json({ success: true, data: mapPrismaArticle(row) });
    }

    const article = testStore.articles.find((a) => a.slug === slug);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Health article not found' });
    }
    return res.status(200).json({ success: true, data: article });
  } catch (error) {
    next(error);
  }
};
