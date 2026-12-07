import { Router } from 'express';
import { listMedicines, listFirstAidProtocols } from '../controllers/medicineController';

const router = Router();

router.get('/medicines', listMedicines);
router.get('/first-aid', listFirstAidProtocols);

export default router;
