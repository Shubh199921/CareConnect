import { Router } from 'express';
import { 
  submitAssessment, 
  getAssessmentHistory, 
  getAssessmentById, 
  deleteAssessment 
} from '../controllers/assessmentController';
import { validate } from '../middleware/validate';
import { assessmentRequestSchema } from '../validators/assessmentValidators';
import { optionalAuth, authenticateJwt } from '../middleware/auth';

const router = Router();

// Submitting assessment can be done with optional authentication (supports guest triage)
router.post('/submit', optionalAuth, validate(assessmentRequestSchema), submitAssessment);

// Assessment history & management requires authentication
router.get('/history', authenticateJwt, getAssessmentHistory);
router.get('/:id', optionalAuth, getAssessmentById);
router.delete('/:id', authenticateJwt, deleteAssessment);

export default router;
