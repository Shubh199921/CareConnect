import { Router } from 'express';
import { searchFacilities, geocodeLocation, getFacilityById, listDoctors } from '../controllers/facilityController';

const router = Router();

router.get('/', searchFacilities);
router.get('/geocode', geocodeLocation);
router.get('/doctors', listDoctors);
router.get('/:id', getFacilityById);

export default router;
