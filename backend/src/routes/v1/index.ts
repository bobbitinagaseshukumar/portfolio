import { Router } from 'express';

import healthRoutes from './healthRoutes';
import profileRoutes from './profileRoutes';
import educationRoutes from './educationRoutes';
import skillsRoutes from './skillsRoutes';
import projectsRoutes from './projectsRoutes';
import experienceRoutes from './experienceRoutes';
import achievementsRoutes from './achievementsRoutes';
import certificationsRoutes from './certificationsRoutes';
import resumeRoutes from './resumeRoutes';
import documentsRoutes from './documentsRoutes';
import socialLinksRoutes from './socialLinksRoutes';
import contactRoutes from './contactRoutes';
import authRoutes from './authRoutes';
import adminRoutes from './adminRoutes';
import publishingRoutes from './publishingRoutes';
import settingsRoutes from './settingsRoutes';
import analyticsRoutes from './analyticsRoutes';
import qualityRoutes from './qualityRoutes';
import backupRoutes from './backupRoutes';
import emailRoutes from './emailRoutes';
import appearanceRoutes from './appearanceRoutes';
import navigationRoutes from './navigationRoutes';
import sectionsRoutes from './sectionsRoutes';
import websiteEditorRoutes from './websiteEditorRoutes';
import mediaCenterRoutes from './mediaCenterRoutes';

const router = Router();

// Mount all v1 sub-resources
router.use('/auth', authRoutes);
router.use('/', healthRoutes);
router.use('/', profileRoutes);
router.use('/', educationRoutes);
router.use('/', skillsRoutes);
router.use('/', projectsRoutes);
router.use('/', experienceRoutes);
router.use('/', achievementsRoutes);
router.use('/', certificationsRoutes);
router.use('/', resumeRoutes);
router.use('/', documentsRoutes);
router.use('/', socialLinksRoutes);
router.use('/appearance', appearanceRoutes);
router.use('/', contactRoutes);
router.use('/admin', adminRoutes);
router.use('/', publishingRoutes);
router.use('/', settingsRoutes);
router.use('/', navigationRoutes);
router.use('/', sectionsRoutes);
router.use('/', websiteEditorRoutes);
router.use('/', mediaCenterRoutes);
router.use('/', analyticsRoutes);
router.use('/', qualityRoutes);
router.use('/', backupRoutes);
router.use('/', emailRoutes);

export default router;
