import { type Request, type Response, type NextFunction } from 'express';
import { AppError } from '../utils/Error';

export const errorHandler = (err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ error: err.message });
    }

    // Malformed JSON bodies and other body-parser errors carry their own 4xx status.
    const status = (err as { status?: number }).status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
        return res.status(status).json({ error: 'Invalid request body.' });
    }

    console.error(err.stack);
    return res.status(500).json({ error: 'Internal server error' });
};

export default errorHandler;
