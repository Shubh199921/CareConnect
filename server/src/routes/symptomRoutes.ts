import { Router } from 'express';
import { listSymptoms } from '../controllers/symptomController';

const router = Router();

router.get('/', listSymptoms);

export default router;
