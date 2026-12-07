import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  deleteAccount,
  listSavedFacilities,
  saveFacility,
  unsaveFacility,
} from '../controllers/userController';
import { authenticateJwt } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateProfileSchema } from '../validators/authValidators';

const router = Router();

router.use(authenticateJwt);

router.get('/profile', getProfile);
router.put('/profile', validate(updateProfileSchema), updateProfile);
router.delete('/account', deleteAccount);

router.get('/saved-facilities', listSavedFacilities);
router.post('/saved-facilities', saveFacility);
router.delete('/saved-facilities/:facilityId', unsaveFacility);

export default router;
