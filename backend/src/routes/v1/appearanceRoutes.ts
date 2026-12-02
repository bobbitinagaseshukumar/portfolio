import { Router } from 'express';
import { appearanceController } from '../../controllers/appearanceController';
import { requireAuth } from '../../middleware/auth';
import { validate, Rules } from '../../middleware/validator';

const router = Router();

// ==========================================
// PUBLIC ROUTES (for live frontend hydration)
// ==========================================
router.get('/fonts', appearanceController.getFonts);
router.get('/typography', appearanceController.getTypography);
router.get('/colors', appearanceController.getColors);
router.get('/themes/active', appearanceController.getActiveTheme);
router.get('/themes', appearanceController.getThemes);

// ==========================================
// PROTECTED ADMIN ROUTES
// ==========================================
// Font Library
router.post(
  '/fonts',
  requireAuth,
  validate({
    body: {
      family: [Rules.required('Font Family')],
      category: [Rules.required('Category')],
    },
  }),
  appearanceController.addFont
);
router.post('/fonts/upload', requireAuth, appearanceController.uploadCustomFont);
router.delete('/fonts/:id', requireAuth, appearanceController.deleteFont);

// Color Management (Draft & Publish)
router.patch('/colors', requireAuth, appearanceController.updateColors);
router.put('/colors', requireAuth, appearanceController.updateColors);

// Typography & Presets
router.put('/typography', requireAuth, appearanceController.updateTypography);
router.patch('/typography', requireAuth, appearanceController.updateTypography);
router.get('/fonts/settings', appearanceController.getTypography);
router.patch('/fonts/settings', requireAuth, appearanceController.updateTypography);
router.post(
  '/typography/ai-generate',
  requireAuth,
  validate({
    body: {
      prompt: [Rules.required('AI prompt')],
    },
  }),
  appearanceController.generateAiTypography
);
router.get('/typography/presets', appearanceController.getPresets);
router.post('/typography/presets', requireAuth, appearanceController.savePreset);

// Themes Management
router.post(
  '/themes',
  requireAuth,
  validate({
    body: {
      name: [Rules.required('Theme name')],
    },
  }),
  appearanceController.createTheme
);
router.put('/themes/:id', requireAuth, appearanceController.updateTheme);
router.patch('/themes/:id', requireAuth, appearanceController.updateTheme);
router.post('/themes/:id/apply', requireAuth, appearanceController.applyThemeDraft);
router.post('/themes/:id/duplicate', requireAuth, appearanceController.duplicateTheme);
router.post('/themes/:id/publish', requireAuth, appearanceController.publishTheme);
router.get('/themes/:id/history', requireAuth, appearanceController.getThemeHistory);
router.post('/themes/rollback/:historyId', requireAuth, appearanceController.rollbackTheme);
router.delete('/themes/:id', requireAuth, appearanceController.deleteTheme);

export default router;
