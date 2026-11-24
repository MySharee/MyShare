import { type Request, type Response, type NextFunction, type RequestHandler } from 'express';

/** Express 4 doesn't catch rejected promises, so forward them to the error handler. */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown> | unknown,
): RequestHandler {
    return (req, res, next) => {
        Promise.resolve()
            .then(() => fn(req, res, next))
            .catch(next);
    };
}

export default asyncHandler;
