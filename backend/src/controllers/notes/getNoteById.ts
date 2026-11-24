import { type Request, type Response } from 'express';
import { findNoteById } from '../../db/queries/notes';
import { currentUser } from '../../middleware/auth';
import { NotFoundError } from '../../utils/Error';
import { parseNoteId, toApiNote } from './helpers';

/** GET /api/notes/:id — public notes for anyone, private notes for their owner only. */
export async function getNoteById(req: Request, res: Response) {
    const id = parseNoteId(req.params.id);
    const note = await findNoteById(id);
    const user = currentUser(res);

    // Private notes 404 for everyone but the owner, so their existence isn't leaked.
    if (!note || (!note.visibility && note.userId !== user?.id)) {
        throw new NotFoundError('Note not found.');
    }

    return res.status(200).json({ note: toApiNote(note) });
}

export default getNoteById;
