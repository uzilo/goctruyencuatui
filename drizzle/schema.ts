import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const readingProgress = mysqlTable("reading_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bookId: varchar("bookId", { length: 128 }).notNull(),
  chapterNumber: int("chapterNumber").notNull(),
  scrollTop: int("scrollTop").notNull().default(0),
  progressPercent: int("progressPercent").notNull().default(0),
  lastReadAt: timestamp("lastReadAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  uniqueIndex("reading_progress_user_book_unique").on(table.userId, table.bookId),
  index("reading_progress_user_updated_idx").on(table.userId, table.updatedAt),
]);

export const readerBookmarks = mysqlTable("reader_bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bookId: varchar("bookId", { length: 128 }).notNull(),
  chapterNumber: int("chapterNumber").notNull(),
  chapterTitle: varchar("chapterTitle", { length: 512 }).notNull(),
  bookTitle: varchar("bookTitle", { length: 512 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("reader_bookmarks_user_chapter_unique").on(table.userId, table.bookId, table.chapterNumber),
  index("reader_bookmarks_user_created_idx").on(table.userId, table.createdAt),
]);

export const readerPreferences = mysqlTable("reader_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  theme: mysqlEnum("theme", ["paper", "sepia", "night"]).notNull().default("paper"),
  fontScale: varchar("fontScale", { length: 12 }).notNull().default("1"),
  lineHeight: varchar("lineHeight", { length: 12 }).notNull().default("1.9"),
  letterSpacing: varchar("letterSpacing", { length: 12 }).notNull().default("0"),
  showOriginal: boolean("showOriginal").notNull().default(true),
  learnedWpm: int("learnedWpm").notNull().default(200),
  paceSamples: int("paceSamples").notNull().default(0),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  uniqueIndex("reader_preferences_user_unique").on(table.userId),
]);

export type ReadingProgress = typeof readingProgress.$inferSelect;
export type ReaderBookmark = typeof readerBookmarks.$inferSelect;
export type ReaderPreferences = typeof readerPreferences.$inferSelect;
