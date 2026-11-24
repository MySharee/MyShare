import { type Request, type Response } from 'express';
import {
    findUserByEmail,
    findUserById,
    findUserByUsername,
    updateUser,
} from '../../db/queries/users';
import { requireUser } from '../../middleware/auth';
import {
    BadRequestError,
    ConflictError,
    NotFoundError,
    NotImplementedError,
    UnauthorizedError,
} from '../../utils/Error';
import { hashPassword, verifyPassword } from '../../utils/password';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

/**
 * PATCH /api/users/me — change your username, email or password.
 * Changing the password requires `currentPassword`.
 */
export async function patchUser(req: Request, res: Response) {
    if (req.params.id !== 'me') {
        throw new NotImplementedError('Managing other users is not implemented yet.');
    }

    const me = requireUser(res);
    const user = await findUserById(me.id);
    if (!user) throw new NotFoundError('User not found.');

    const { username, email, password, currentPassword } = (req.body || {}) as Record<
        string,
        unknown
    >;
    const changes: { username?: string; email?: string; password?: string } = {};

    if (username !== undefined) {
        const trimmed = typeof username === 'string' ? username.trim() : '';
        if (!USERNAME_REGEX.test(trimmed)) {
            throw new BadRequestError(
                'Username must be between 3 and 32 characters long and contain only letters, numbers, underscores, or hyphens.',
            );
        }
        if (trimmed !== user.username) {
            const taken = await findUserByUsername(trimmed);
            if (taken && taken.id !== user.id)
                throw new ConflictError('Username is already taken!');
            changes.username = trimmed;
        }
    }

    if (email !== undefined) {
        const trimmed = typeof email === 'string' ? email.trim().toLowerCase() : '';
        if (!EMAIL_REGEX.test(trimmed) || trimmed.length > 255) {
            throw new BadRequestError('A valid email address is required.');
        }
        if (trimmed !== user.email) {
            const taken = await findUserByEmail(trimmed);
            if (taken && taken.id !== user.id)
                throw new ConflictError('That email is already in use.');
            changes.email = trimmed;
        }
    }

    if (password !== undefined) {
        if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
            throw new BadRequestError('Password must be between 8 and 128 characters long.');
        }
        if (
            typeof currentPassword !== 'string' ||
            !(await verifyPassword(user.password, currentPassword))
        ) {
            throw new UnauthorizedError('Your current password is incorrect.');
        }
        changes.password = await hashPassword(password);
    }

    if (Object.keys(changes).length > 0) {
        await updateUser(user.id, changes);
    }

    const updated = await findUserById(user.id);
    return res.status(200).json({
        message: 'Account updated.',
        user: { id: updated!.id, username: updated!.username, email: updated!.email },
    });
}

export default patchUser;
