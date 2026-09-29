import { type Request, type Response } from 'express';
import { eq, or } from 'drizzle-orm';
// @ts-expect-error jsonwebtoken lacks type declarations in dependencies
import jwt from 'jsonwebtoken';
import { db, users } from '../../db/index';
import { verifyPassword } from '../../utils/password';

export async function loginUser(req: Request, res: Response) {
    try {
        const { email, username, password } = req.body || {};
        const identifier = (
            typeof email === 'string' && email
                ? email
                : typeof username === 'string'
                    ? username
                    : ''
        ).trim();

        if (!identifier || typeof password !== 'string' || !password) {
            return res.status(400).json({ error: 'Email/username and password are required.' });
        }

        const [user] = await db
            .select()
            .from(users)
            .where(
                or(
                    eq(users.email, identifier.toLowerCase()),
                    eq(users.username, identifier)
                )
            )
            .limit(1);

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        if (user.bannedAt) {
            return res.status(403).json({ error: 'Your account has been suspended.' });
        }

        const isMatch = await verifyPassword(user.password, password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const secret = process.env.JWT_SECRET || 'secret';
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                username: user.username,
            },
            secret,
            { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            message: 'Signed in successfully.',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Error during login:', error);
        return res
            .status(500)
            .json({ error: 'An internal error occurred while trying to log in.' });
    }
}

export default loginUser;
