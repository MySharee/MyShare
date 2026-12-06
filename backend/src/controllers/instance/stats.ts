import { type Request, type Response } from 'express';
import { countUsersAndNotes } from '../../db/queries/users';

/** GET /api/stats — instance-wide user and note counts. */
export async function getInstanceStats(_req: Request, res: Response) {
    const stats = await countUsersAndNotes();
    return res.status(200).json(stats);
}

export default getInstanceStats;
