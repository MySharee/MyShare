import { type Request, type Response } from 'express';
import { findNoteById, updateNoteWithTags } from '../../db/queries/notes';
import { requireUser } from '../../middleware/auth';
import { ForbiddenError, NotFoundError } from '../../utils/Error';
import { parseNoteId, parseNoteInput, toApiNote } from './helpers';

/** PATCH /api/notes/:id - edit one of your own notes. Only the fields sent are changed. */
export async function patchNote(req: Request, res: Response) {
    const user = requireUser(res);
    const id = parseNoteId(req.params.id);

    const existing = await findNoteById(id);
    if (!existing) throw new NotFoundError('Note not found.');
    if (existing.userId !== user.id)
        throw new ForbiddenError("You can't edit notes that aren't yours.");

    const { tags, ...changes } = parseNoteInput(req.body, true);
    await updateNoteWithTags(id, user.id, changes, tags);

    const note = await findNoteById(id);
    return res.status(200).json({ message: 'Note updated.', note: toApiNote(note!) });
}

export default patchNote;
