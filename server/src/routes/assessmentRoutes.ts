import { Router } from 'express';
import {
  submitAssessment,
  getAssessmentHistory,
  claimGuestAssessment,
  getAssessmentById,
  deleteAssessment,
} from '../controllers/assessmentController';
import { validate } from '../middleware/validate';
import { assessmentRequestSchema } from '../validators/assessmentValidators';
import { optionalAuth, authenticateJwt } from '../middleware/auth';

const router = Router();

router.post('/submit', optionalAuth, validate(assessmentRequestSchema), submitAssessment);
router.get('/history', authenticateJwt, getAssessmentHistory);
router.post('/:id/claim', authenticateJwt, claimGuestAssessment);
router.get('/:id', optionalAuth, getAssessmentById);
router.delete('/:id', authenticateJwt, deleteAssessment);

export default router;
