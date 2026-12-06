import fs from 'fs';
import path from 'path';
import { type Request, type Response } from 'express';

// Works from both src/ (dev) and dist/ (prod): package.json sits three levels up.
let cachedVersion: string | undefined;
function readVersion(): string {
    if (cachedVersion) return cachedVersion;
    try {
        const pkg = JSON.parse(
            fs.readFileSync(path.join(__dirname, '../../../package.json'), 'utf8'),
        ) as { version?: string };
        cachedVersion = pkg.version || 'unknown';
    } catch {
        cachedVersion = 'unknown';
    }
    return cachedVersion;
}

/** GET /api/version */
export function getVersion(_req: Request, res: Response) {
    return res.status(200).json({ version: readVersion() });
}

export default getVersion;
