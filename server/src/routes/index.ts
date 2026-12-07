import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import symptomRoutes from './symptomRoutes';
import diseaseRoutes from './diseaseRoutes';
import assessmentRoutes from './assessmentRoutes';
import facilityRoutes from './facilityRoutes';
import articleRoutes from './articleRoutes';
import medicineRoutes from './medicineRoutes';
import feedbackRoutes from './feedbackRoutes';
import adminRoutes from './adminRoutes';
import { checkDatabaseConnection } from '../lib/prisma';

const router = Router();

router.get('/health', async (req, res) => {
  const dbConnected = await checkDatabaseConnection();
  res.status(200).json({
    status: 'healthy',
    platform: 'CareConnect API',
    version: '2.0.0',
    database: dbConnected ? 'connected (PostgreSQL)' : 'fallback-catalog',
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
router.use('/care', medicineRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/admin', adminRoutes);

export default router;
