import { count, eq } from 'drizzle-orm';
import { db, notes, users, type User } from '../index';

export async function findUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
}

export async function findUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
}

export async function updateUser(
    id: number,
    changes: Partial<Pick<User, 'username' | 'email' | 'password'>>,
): Promise<void> {
    await db.update(users).set(changes).where(eq(users.id, id));
}

export async function countUsersAndNotes(): Promise<{ totalUsers: number; totalNotes: number }> {
    const [[u], [n]] = await Promise.all([
        db.select({ value: count() }).from(users),
        db.select({ value: count() }).from(notes),
    ]);
    return { totalUsers: u?.value ?? 0, totalNotes: n?.value ?? 0 };
}
