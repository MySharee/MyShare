import express from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import getHealth from '../controllers/instance/health';
import getInstanceStats from '../controllers/instance/stats';
import getInstanceVersion from '../controllers/instance/version';

const router = express.Router();

router.get('/health', getHealth);
router.get('/stats', asyncHandler(getInstanceStats));
router.get('/version', getInstanceVersion);

export default router;
