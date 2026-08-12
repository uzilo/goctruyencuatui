import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import {
  clearReadingProgress,
  deleteReaderBookmark,
  getReaderPreferences,
  listReaderBookmarks,
  listReadingProgress,
  saveReaderBookmark,
  saveReaderPreferences,
  saveReadingProgress,
} from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

const progressInput = z.object({
  bookId: z.string().min(1).max(128),
  chapterNumber: z.number().int().positive(),
  scrollTop: z.number().int().min(0).max(20_000_000),
  progressPercent: z.number().int().min(0).max(100),
});

const preferencesInput = z.object({
  theme: z.enum(["paper", "sepia", "night"]),
  fontScale: z.string().max(12),
  lineHeight: z.string().max(12),
  letterSpacing: z.string().max(12),
  showOriginal: z.boolean(),
  learnedWpm: z.number().int().min(80).max(600),
  paceSamples: z.number().int().min(0).max(100_000),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  reader: router({
    state: protectedProcedure.query(async ({ ctx }) => {
      const [progress, bookmarks, preferences] = await Promise.all([
        listReadingProgress(ctx.user.id),
        listReaderBookmarks(ctx.user.id),
        getReaderPreferences(ctx.user.id),
      ]);
      return { progress, bookmarks, preferences };
    }),
    saveProgress: protectedProcedure.input(progressInput).mutation(async ({ ctx, input }) => {
      await saveReadingProgress({ userId: ctx.user.id, ...input });
      return { success: true } as const;
    }),
    clearProgress: protectedProcedure.mutation(async ({ ctx }) => {
      await clearReadingProgress(ctx.user.id);
      return { success: true } as const;
    }),
    addBookmark: protectedProcedure.input(z.object({
      bookId: z.string().min(1).max(128),
      chapterNumber: z.number().int().positive(),
      chapterTitle: z.string().min(1).max(512),
      bookTitle: z.string().min(1).max(512),
    })).mutation(async ({ ctx, input }) => {
      await saveReaderBookmark({ userId: ctx.user.id, ...input });
      return { success: true } as const;
    }),
    removeBookmark: protectedProcedure.input(z.object({
      bookId: z.string().min(1).max(128),
      chapterNumber: z.number().int().positive(),
    })).mutation(async ({ ctx, input }) => {
      await deleteReaderBookmark(ctx.user.id, input.bookId, input.chapterNumber);
      return { success: true } as const;
    }),
    savePreferences: protectedProcedure.input(preferencesInput).mutation(async ({ ctx, input }) => {
      await saveReaderPreferences(ctx.user.id, input);
      return { success: true } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
