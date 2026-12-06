import { type Request, type Response } from 'express';
import { findPublicNotes, findUserNotes } from '../../db/queries/notes';
import { requireUser } from '../../middleware/auth';
import { toApiNote } from './helpers';

/** GET /api/notes every public note on the instance. */
export async function getPublicNotes(_req: Request, res: Response) {
    const notes = await findPublicNotes();
    return res.status(200).json({ count: notes.length, notes: notes.map(toApiNote) });
}

/** GET /api/notes/me all notes owned by the signed-in user. */
export async function getMyNotes(_req: Request, res: Response) {
    const user = requireUser(res);
    const notes = await findUserNotes(user.id);
    return res.status(200).json({ count: notes.length, notes: notes.map(toApiNote) });
}

export default getPublicNotes;
