import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import symptomRoutes from './symptomRoutes';
import diseaseRoutes from './diseaseRoutes';
import assessmentRoutes from './assessmentRoutes';
import facilityRoutes from './facilityRoutes';
import articleRoutes from './articleRoutes';
import adminRoutes from './adminRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'CareConnect API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/symptoms', symptomRoutes);
router.use('/diseases', diseaseRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/facilities', facilityRoutes);
router.use('/articles', articleRoutes);
router.use('/admin', adminRoutes);

export default router;
