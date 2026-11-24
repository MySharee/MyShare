import { type Request, type Response } from 'express';
import { createNoteWithTags, findNoteById } from '../../db/queries/notes';
import { requireUser } from '../../middleware/auth';
import { parseNoteInput, toApiNote } from './helpers';

/** POST /api/notes — create a note owned by the signed-in user. */
export async function postNote(req: Request, res: Response) {
    const user = requireUser(res);
    const input = parseNoteInput(req.body);

    const created = await createNoteWithTags(
        {
            userId: user.id,
            title: input.title!,
            body: input.body ?? '',
            file: input.file ?? null,
            visibility: input.visibility ?? false,
        },
        input.tags ?? [],
    );

    const note = await findNoteById(created.id);
    return res.status(201).json({ message: 'Note created successfully!', note: toApiNote(note!) });
}

export default postNote;
