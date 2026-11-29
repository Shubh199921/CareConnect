import { Router } from 'express';
import { listDiseases, getDiseaseById } from '../controllers/diseaseController';

const router = Router();

router.get('/', listDiseases);
router.get('/:id', getDiseaseById);

export default router;
