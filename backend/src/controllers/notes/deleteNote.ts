import { type Request, type Response } from 'express';
import { deleteNoteById, findNoteById } from '../../db/queries/notes';
import { requireUser } from '../../middleware/auth';
import { ForbiddenError, NotFoundError } from '../../utils/Error';
import { parseNoteId } from './helpers';

/** DELETE /api/notes/:id — delete one of your own notes. */
export async function deleteNote(req: Request, res: Response) {
    const user = requireUser(res);
    const id = parseNoteId(req.params.id);

    const existing = await findNoteById(id);
    if (!existing) throw new NotFoundError('Note not found.');
    if (existing.userId !== user.id) {
        throw new ForbiddenError("You can't delete notes that aren't yours.");
    }

    await deleteNoteById(id, user.id);
    return res.status(200).json({ message: 'Note deleted.' });
}

export default deleteNote;
