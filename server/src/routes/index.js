import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import medicalReportRoutes from './medicalReportRoutes.js';
import prescriptionRoutes from './prescriptionRoutes.js';
import medicalTermRoutes from './medicalTermRoutes.js';
import nutritionRoutes from './nutritionRoutes.js';
import medicalHistoryRoutes from './medicalHistoryRoutes.js';
import aiRoutes from './aiRoutes.js';
import documentRoutes from './documentRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/reports', medicalReportRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/terminology', medicalTermRoutes);
router.use('/nutrition', nutritionRoutes);
router.use('/medical-history', medicalHistoryRoutes);
router.use('/ai', aiRoutes);
router.use('/documents', documentRoutes);

export default router;
