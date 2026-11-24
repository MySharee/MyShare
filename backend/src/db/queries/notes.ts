import { and, desc, eq, inArray } from 'drizzle-orm';
import { db, notes, tags, users, type Note, type NewNote } from '../index';

export interface TagInput {
    text: string;
    color?: string | null;
}

export interface NoteWithTags extends Note {
    tagList: TagInput[];
    author?: string;
}

async function attachTags(rows: { note: Note; author?: string | null }[]): Promise<NoteWithTags[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.note.id);
    const tagRows = await db.select().from(tags).where(inArray(tags.noteId, ids));
    const byNote = new Map<number, TagInput[]>();
    for (const t of tagRows) {
        const list = byNote.get(t.noteId) ?? [];
        list.push({ text: t.text, color: t.color });
        byNote.set(t.noteId, list);
    }
    return rows.map((r) => ({
        ...r.note,
        tagList: byNote.get(r.note.id) ?? [],
        author: r.author ?? undefined,
    }));
}

export async function findNoteById(id: number): Promise<NoteWithTags | undefined> {
    const rows = await db
        .select({ note: notes, author: users.username })
        .from(notes)
        .leftJoin(users, eq(users.id, notes.userId))
        .where(eq(notes.id, id))
        .limit(1);
    const [withTags] = await attachTags(rows);
    return withTags;
}

export async function findUserNotes(userId: number): Promise<NoteWithTags[]> {
    const rows = await db
        .select({ note: notes, author: users.username })
        .from(notes)
        .leftJoin(users, eq(users.id, notes.userId))
        .where(eq(notes.userId, userId))
        .orderBy(desc(notes.id));
    return attachTags(rows);
}

export async function findPublicNotes(): Promise<NoteWithTags[]> {
    const rows = await db
        .select({ note: notes, author: users.username })
        .from(notes)
        .leftJoin(users, eq(users.id, notes.userId))
        .where(eq(notes.visibility, true))
        .orderBy(desc(notes.id));
    return attachTags(rows);
}

export async function createNoteWithTags(noteData: NewNote, tagList: TagInput[]): Promise<Note> {
    return await db.transaction(async (tx) => {
        const [inserted] = await tx.insert(notes).values(noteData).$returningId();
        if (tagList.length > 0) {
            await tx.insert(tags).values(
                tagList.map((t) => ({
                    noteId: inserted.id,
                    text: t.text,
                    color: t.color ?? null,
                })),
            );
        }
        const [created] = await tx.select().from(notes).where(eq(notes.id, inserted.id));
        return created;
    });
}

export async function updateNoteWithTags(
    id: number,
    userId: number,
    changes: Partial<Pick<NewNote, 'title' | 'body' | 'file' | 'visibility'>>,
    tagList?: TagInput[],
): Promise<void> {
    await db.transaction(async (tx) => {
        if (Object.keys(changes).length > 0) {
            await tx
                .update(notes)
                .set(changes)
                .where(and(eq(notes.id, id), eq(notes.userId, userId)));
        }
        if (tagList) {
            await tx.delete(tags).where(eq(tags.noteId, id));
            if (tagList.length > 0) {
                await tx
                    .insert(tags)
                    .values(
                        tagList.map((t) => ({ noteId: id, text: t.text, color: t.color ?? null })),
                    );
            }
        }
    });
}

export async function deleteNoteById(id: number, userId: number): Promise<void> {
    await db.delete(notes).where(and(eq(notes.id, id), eq(notes.userId, userId)));
}
