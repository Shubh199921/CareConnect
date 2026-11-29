import { Router } from 'express';
import { listArticles, getArticleBySlug } from '../controllers/articleController';

const router = Router();

router.get('/', listArticles);
router.get('/:slug', getArticleBySlug);

export default router;
