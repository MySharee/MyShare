// @ts-expect-error jsonwebtoken lacks type declarations in dependencies
import jwt from 'jsonwebtoken';

export interface TokenPayload {
    id: number;
    email: string;
    username: string;
}

export function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret && process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET environment variable is missing in production!');
    }
    return secret || 'supersecret_myshare_revival_jwt_key_2026!';
}

export function signToken(payload: TokenPayload): string {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyJwtToken(token: string): TokenPayload {
    return jwt.verify(token, getJwtSecret()) as TokenPayload;
}
