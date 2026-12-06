import { BadRequestError, NotFoundError } from '../../utils/Error';
import { type NoteWithTags, type TagInput } from '../../db/queries/notes';

export const TITLE_MAX = 32;
export const CONTENT_MAX = 6000;
export const TAGS_MAX = 20;
export const TAG_TEXT_MAX = 64;
export const FILE_MAX = 255;
const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function parseNoteId(raw: unknown): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
        throw new NotFoundError('Note not found.');
    }
    return id;
}

/** Shape returned to the frontend. `content` mirrors `body` for the UI. */
export function toApiNote(note: NoteWithTags) {
    return {
        id: note.id,
        userId: note.userId,
        title: note.title,
        content: note.body,
        body: note.body,
        file: note.file,
        tags: note.tagList,
        isPublic: note.visibility,
        author: note.author,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
    };
}

function parseTags(raw: unknown): TagInput[] {
    if (raw === undefined || raw === null) return [];
    if (!Array.isArray(raw)) throw new BadRequestError('Tags must be a list.');
    if (raw.length > TAGS_MAX)
        throw new BadRequestError(`A note can have at most ${TAGS_MAX} tags.`);

    const seen = new Set<string>();
    const result: TagInput[] = [];
    for (const item of raw) {
        const text = (typeof item === 'string' ? item : (item?.text ?? ''))
            .toString()
            .trim()
            .replace(/^#+/, '');
        if (!text) continue;
        if (text.length > TAG_TEXT_MAX) {
            throw new BadRequestError(`Tags cannot exceed ${TAG_TEXT_MAX} characters.`);
        }
        const key = text.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const color =
            typeof item?.color === 'string' && COLOR_REGEX.test(item.color) ? item.color : null;
        result.push({ text, color });
    }
    return result;
}

export interface NoteInput {
    title?: string;
    body?: string;
    file?: string | null;
    visibility?: boolean;
    tags?: TagInput[];
}

/**
 * Validates a note request body. With `partial`, only the fields present are
 * checked (for PATCH); otherwise a title is required.
 */
export function parseNoteInput(raw: unknown, partial = false): NoteInput {
    const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const out: NoteInput = {};

    if (!partial || input.title !== undefined) {
        if (typeof input.title !== 'string' || !input.title.trim()) {
            throw new BadRequestError('Title is required.');
        }
        const title = input.title.trim();
        if (title.length > TITLE_MAX) {
            throw new BadRequestError(`Title cannot exceed ${TITLE_MAX} characters.`);
        }
        out.title = title;
    }

    const rawContent = input.content ?? input.body;
    if (!partial || rawContent !== undefined) {
        if (rawContent !== undefined && rawContent !== null && typeof rawContent !== 'string') {
            throw new BadRequestError('Content must be text.');
        }
        const body = typeof rawContent === 'string' ? rawContent : '';
        if (body.length > CONTENT_MAX) {
            throw new BadRequestError(`Content cannot exceed ${CONTENT_MAX} characters.`);
        }
        out.body = body;
    }

    if (input.file !== undefined) {
        if (input.file !== null && typeof input.file !== 'string') {
            throw new BadRequestError('File must be a link.');
        }
        const file = typeof input.file === 'string' ? input.file.trim() : '';
        if (file.length > FILE_MAX) throw new BadRequestError('File link is too long.');
        out.file = file || null;
    }

    if (input.isPublic !== undefined) {
        if (typeof input.isPublic !== 'boolean') {
            throw new BadRequestError('isPublic must be true or false.');
        }
        out.visibility = input.isPublic;
    } else if (!partial) {
        out.visibility = false;
    }

    if (!partial || input.tags !== undefined) {
        out.tags = parseTags(input.tags);
    }

    return out;
}
