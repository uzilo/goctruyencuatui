import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  readerBookmarks,
  readerPreferences,
  readingProgress,
  users,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export type ReaderPreferencesInput = {
  theme: "paper" | "sepia" | "night";
  fontScale: string;
  lineHeight: string;
  letterSpacing: string;
  showOriginal: boolean;
  learnedWpm: number;
  paceSamples: number;
};

export async function listReadingProgress(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db.select().from(readingProgress).where(eq(readingProgress.userId, userId)).orderBy(desc(readingProgress.updatedAt));
}

export async function saveReadingProgress(input: {
  userId: number;
  bookId: string;
  chapterNumber: number;
  scrollTop: number;
  progressPercent: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const lastReadAt = new Date();
  await db.insert(readingProgress).values({ ...input, lastReadAt }).onDuplicateKeyUpdate({
    set: {
      chapterNumber: input.chapterNumber,
      scrollTop: input.scrollTop,
      progressPercent: input.progressPercent,
      lastReadAt,
    },
  });
}

export async function clearReadingProgress(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.delete(readingProgress).where(eq(readingProgress.userId, userId));
}

export async function listReaderBookmarks(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db.select().from(readerBookmarks).where(eq(readerBookmarks.userId, userId)).orderBy(desc(readerBookmarks.createdAt));
}

export async function saveReaderBookmark(input: {
  userId: number;
  bookId: string;
  chapterNumber: number;
  chapterTitle: string;
  bookTitle: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.insert(readerBookmarks).values(input).onDuplicateKeyUpdate({
    set: {
      chapterTitle: input.chapterTitle,
      bookTitle: input.bookTitle,
    },
  });
}

export async function deleteReaderBookmark(userId: number, bookId: string, chapterNumber: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.delete(readerBookmarks).where(and(
    eq(readerBookmarks.userId, userId),
    eq(readerBookmarks.bookId, bookId),
    eq(readerBookmarks.chapterNumber, chapterNumber),
  ));
}

export async function getReaderPreferences(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const result = await db.select().from(readerPreferences).where(eq(readerPreferences.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function saveReaderPreferences(userId: number, preferences: ReaderPreferencesInput) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.insert(readerPreferences).values({ userId, ...preferences }).onDuplicateKeyUpdate({
    set: preferences,
  });
}
