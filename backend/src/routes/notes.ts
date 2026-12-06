import express from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import postNote from '../controllers/notes/postNote';
import patchNote from '../controllers/notes/patchNote';
import deleteNote from '../controllers/notes/deleteNote';
import getNoteById from '../controllers/notes/getNoteById';
import { getMyNotes, getPublicNotes } from '../controllers/notes/getNotes';

const router = express.Router();

router.get('/', asyncHandler(getPublicNotes));
router.post('/', authenticate, asyncHandler(postNote));
router.get('/me', authenticate, asyncHandler(getMyNotes));
router.get('/:id', optionalAuth, asyncHandler(getNoteById));
router.patch('/:id', authenticate, asyncHandler(patchNote));
router.delete('/:id', authenticate, asyncHandler(deleteNote));

export default router;
