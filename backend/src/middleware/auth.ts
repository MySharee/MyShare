import { type Request, type Response, type NextFunction } from 'express';
import { verifyJwtToken, type TokenPayload } from '../utils/jwt';
import { UnauthorizedError } from '../utils/Error';

function readToken(req: Request): string | undefined {
    const header = req.headers['authorization'];
    if (typeof header === 'string' && header.trim()) {
        return header.startsWith('Bearer ') ? header.slice(7).trim() : header.trim();
    }
    if (req.cookies && typeof req.cookies.token === 'string' && req.cookies.token) {
        return req.cookies.token;
    }
    return undefined;
}

/** Requires a valid token. Stores the decoded user on res.locals.user. */
export function authenticate(req: Request, res: Response, next: NextFunction) {
    const token = readToken(req);
    if (!token) {
        return next(new UnauthorizedError('You are not signed in.'));
    }
    try {
        res.locals.user = verifyJwtToken(token);
        next();
    } catch {
        next(new UnauthorizedError('Invalid or expired authentication token.'));
    }
}

/** Like authenticate, but lets the request through without a user. */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
    const token = readToken(req);
    if (token) {
        try {
            res.locals.user = verifyJwtToken(token);
        } catch {
            // Treat a bad token as anonymous on public routes.
        }
    }
    next();
}

/** The signed-in user, or undefined on routes using optionalAuth. */
export function currentUser(res: Response): TokenPayload | undefined {
    return res.locals.user as TokenPayload | undefined;
}

/** The signed-in user; throws 401 if missing. */
export function requireUser(res: Response): TokenPayload {
    const user = currentUser(res);
    if (!user) throw new UnauthorizedError('You are not signed in.');
    return user;
}

export default authenticate;
