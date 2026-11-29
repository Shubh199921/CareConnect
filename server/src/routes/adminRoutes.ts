import { Router } from 'express';
import { 
  getStats, 
  listUsers, 
  toggleUserStatus, 
  addFacility, 
  verifyFacility, 
  addDisease 
} from '../controllers/adminController';
import { authenticateJwt } from '../middleware/auth';
import { requireAdmin } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { createFacilitySchema } from '../validators/facilityValidators';

const router = Router();

// Protect all admin routes with JWT and ADMIN role check
router.use(authenticateJwt, requireAdmin);

router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.post('/facilities', validate(createFacilitySchema), addFacility);
router.patch('/facilities/:id/verify', verifyFacility);
router.post('/diseases', addDisease);

export default router;
