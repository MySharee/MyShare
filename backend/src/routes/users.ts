import express from 'express';
import { optionalAuth } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import getUser from '../controllers/user/getUser';
import patchUser from '../controllers/user/patchUser';

const router = express.Router();

// /me needs a signed-in user; the controllers check that themselves.
router.get('/:id', optionalAuth, asyncHandler(getUser));
router.patch('/:id', optionalAuth, asyncHandler(patchUser));

export default router;
