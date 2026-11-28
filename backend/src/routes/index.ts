import { Router } from 'express';
import v1Routes from './v1';

const router = Router();

// 1. Versioned API routes -> /api/v1/*
router.use('/v1', v1Routes);

// 2. Backward-compatible unversioned aliases -> /api/*
// Mirrors v1 routes so existing client calls never break
router.use('/', v1Routes);

export default router;
