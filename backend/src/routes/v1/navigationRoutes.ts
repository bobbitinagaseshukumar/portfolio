import { Router } from 'express';
import { navigationController } from '../../controllers/navigationController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public
router.get('/navigation', navigationController.getPublicNav);

// Protected Admin
router.get('/navigation/admin', requireAuth, navigationController.getAllNav);
router.post('/navigation', requireAuth, navigationController.createNavItem);
router.put('/navigation/:id', requireAuth, navigationController.updateNavItem);
router.delete('/navigation/:id', requireAuth, navigationController.deleteNavItem);
router.post('/navigation/reorder', requireAuth, navigationController.reorderNavItems);
router.post('/navigation/bulk-visibility', requireAuth, navigationController.bulkVisibility);

export default router;
