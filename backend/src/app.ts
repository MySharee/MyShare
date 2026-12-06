import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler';
import { NotFoundError } from './utils/Error';
import authRouter from './routes/auth';
import notesRouter from './routes/notes';
import usersRouter from './routes/users';
import instanceRouter from './routes/instance';

export const app: Application = express();

app.use(cookieParser());
app.use(express.json());

const apiRouter = express.Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/notes', notesRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/', instanceRouter);
apiRouter.use((req, _res, next) => {
    next(new NotFoundError(`No API route for ${req.method} ${req.originalUrl}`));
});

app.use('/api', apiRouter);

// Error handlers must come after the routes, or Express never reaches them.
app.use(errorHandler);
