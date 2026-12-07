import { Router } from 'express';
import {
  getStats,
  listUsers,
  toggleUserStatus,
  addFacility,
  verifyFacility,
  deleteFacility,
  addDoctor,
  addDisease,
  listFeedback,
  resolveFeedback,
  listAuditLogs,
} from '../controllers/adminController';
import { authenticateJwt } from '../middleware/auth';
import { requireAdmin } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { createFacilitySchema } from '../validators/facilityValidators';

const router = Router();

router.use(authenticateJwt, requireAdmin);

router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.post('/facilities', validate(createFacilitySchema), addFacility);
router.patch('/facilities/:id/verify', verifyFacility);
router.delete('/facilities/:id', deleteFacility);
router.post('/doctors', addDoctor);
router.post('/diseases', addDisease);
router.get('/feedback', listFeedback);
router.patch('/feedback/:id', resolveFeedback);
router.get('/audit-logs', listAuditLogs);

export default router;
