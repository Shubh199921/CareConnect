import { Router } from 'express';
import { submitFeedback, feedbackSchema } from '../controllers/feedbackController';
import { optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.post('/', optionalAuth, validate(feedbackSchema), submitFeedback);

export default router;
