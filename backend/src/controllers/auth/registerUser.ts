import { type Request, type Response } from 'express';
import { eq, or } from 'drizzle-orm';
// @ts-expect-error jsonwebtoken lacks type declarations in dependencies
import jwt from 'jsonwebtoken';
import { db, users } from '../../db/index';
import { hashPassword } from '../../utils/password';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

export async function registerUser(req: Request, res: Response) {
    try {
        if (process.env.ALLOW_REGISTERING === 'false') {
            return res.status(400).json({
                error: 'Registering is not allowed. Please contact the site administrator for more information.',
            });
        }

        const { username, email, password } = req.body || {};

        if (!username || typeof username !== 'string') {
            return res.status(400).json({ error: 'Username is required.' });
        }

        const trimmedUsername = username.trim();
        if (!USERNAME_REGEX.test(trimmedUsername)) {
            return res.status(400).json({
                error: 'Username must be between 3 and 32 characters long and contain only letters, numbers, underscores, or hyphens.',
            });
        }

        if (!email || typeof email !== 'string') {
            return res.status(400).json({ error: 'Email is required.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 255) {
            return res.status(400).json({ error: 'A valid email address is required.' });
        }

        if (!password || typeof password !== 'string') {
            return res.status(400).json({ error: 'Password is required.' });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        }

        if (password.length > 128) {
            return res.status(400).json({ error: 'Password cannot exceed 128 characters.' });
        }

        const [existing] = await db
            .select()
            .from(users)
            .where(or(eq(users.email, trimmedEmail), eq(users.username, trimmedUsername)))
            .limit(1);

        if (existing) {
            if (existing.email.toLowerCase() === trimmedEmail) {
                return res.status(400).json({ error: 'User already exists!' });
            }
            return res.status(400).json({ error: 'Username is already taken!' });
        }

        const hashedPassword = await hashPassword(password);

        const [inserted] = await db
            .insert(users)
            .values({
                username: trimmedUsername,
                email: trimmedEmail,
                password: hashedPassword,
            })
            .$returningId();

        const [newUser] = await db.select().from(users).where(eq(users.id, inserted.id));

        const secret = process.env.JWT_SECRET || 'secret';
        const token = jwt.sign(
            {
                id: newUser.id,
                email: newUser.email,
                username: newUser.username,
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

        return res.status(201).json({
            message: 'User created.',
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
            },
        });
    } catch (error) {
        console.error('Error during registration:', error);
        return res.status(500).json({
            error: 'An internal error occurred while trying to make your account.',
        });
    }
}

export default registerUser;
