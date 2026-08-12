import { describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const db = vi.hoisted(() => ({
  clearReadingProgress: vi.fn(),
  listReadingProgress: vi.fn(),
  listReaderBookmarks: vi.fn(),
  getReaderPreferences: vi.fn(),
  saveReadingProgress: vi.fn(),
  saveReaderBookmark: vi.fn(),
  deleteReaderBookmark: vi.fn(),
  saveReaderPreferences: vi.fn(),
}));

vi.mock("./db", () => db);

import { appRouter } from "./routers";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(userId = 42): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `reader-${userId}`,
    email: null,
    name: "Reader",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("reader persistence procedures", () => {
  it("loads only the signed-in reader state", async () => {
    db.listReadingProgress.mockResolvedValue([]);
    db.listReaderBookmarks.mockResolvedValue([]);
    db.getReaderPreferences.mockResolvedValue(null);

    const result = await appRouter.createCaller(createContext(77)).reader.state();

    expect(result).toEqual({ progress: [], bookmarks: [], preferences: null });
    expect(db.listReadingProgress).toHaveBeenCalledWith(77);
    expect(db.listReaderBookmarks).toHaveBeenCalledWith(77);
    expect(db.getReaderPreferences).toHaveBeenCalledWith(77);
  });

  it("persists validated progress with the current user id", async () => {
    db.saveReadingProgress.mockResolvedValue(undefined);

    await appRouter.createCaller(createContext(15)).reader.saveProgress({
      bookId: "look-closer",
      chapterNumber: 2,
      scrollTop: 384,
      progressPercent: 48,
    });

    expect(db.saveReadingProgress).toHaveBeenCalledWith({
      userId: 15,
      bookId: "look-closer",
      chapterNumber: 2,
      scrollTop: 384,
      progressPercent: 48,
    });
  });

  it("clears only the current reader's progress", async () => {
    db.clearReadingProgress.mockResolvedValue(undefined);

    await appRouter.createCaller(createContext(21)).reader.clearProgress();

    expect(db.clearReadingProgress).toHaveBeenCalledWith(21);
  });

  it("rejects pace preferences outside the allowed range", async () => {
    await expect(appRouter.createCaller(createContext()).reader.savePreferences({
      theme: "paper",
      fontScale: "1",
      lineHeight: "1.9",
      letterSpacing: "0",
      showOriginal: true,
      learnedWpm: 900,
      paceSamples: 0,
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
