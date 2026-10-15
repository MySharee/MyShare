import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs';
import path from 'path';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { app } from './app';
import { db, poolConnection } from './db/index';

const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || '0.0.0.0';

async function bootstrap() {
    try {
        const conn = await poolConnection.getConnection();
        conn.release();
        console.log('Database connection pool established.');

        console.log('Applying database migrations...');
        const migrationsFolder = fs.existsSync(path.join(__dirname, 'db/migrations'))
            ? path.join(__dirname, 'db/migrations')
            : path.join(__dirname, '../src/db/migrations');

        await migrate(db, { migrationsFolder });
        console.log('Database migrations applied successfully.');

        const server = app.listen(PORT, HOST, () => {
            console.log(`Server listening on ${HOST}:${PORT}`);
        });

        const shutdown = async (signal: string) => {
            console.log(`Received ${signal}. Shutting down gracefully...`);
            server.close(async () => {
                await poolConnection.end();
                console.log('Database pool drained.');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    } catch (error) {
        console.error('Failed to start application:', error);
        process.exit(1);
    }
}

bootstrap();
