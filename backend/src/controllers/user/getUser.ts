import { type Request, type Response } from 'express';
import { findUserById } from '../../db/queries/users';
import { requireUser } from '../../middleware/auth';
import { NotFoundError } from '../../utils/Error';

/** GET /api/users/me — your own account. GET /api/users/:id — someone's public profile. */
export async function getUser(req: Request, res: Response) {
    if (req.params.id === 'me') {
        const me = requireUser(res);
        const user = await findUserById(me.id);
        if (!user) throw new NotFoundError('User not found.');
        return res.status(200).json({
            id: user.id,
            username: user.username,
            email: user.email,
            createdAt: user.createdAt,
        });
    }

    const id = Number(req.params.id);
    const user = Number.isInteger(id) && id > 0 ? await findUserById(id) : undefined;
    if (!user || user.bannedAt) throw new NotFoundError('User not found.');

    return res
        .status(200)
        .json({ id: user.id, username: user.username, createdAt: user.createdAt });
}

export default getUser;
