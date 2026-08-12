// Editorial Nocturne shell: the site behaves like an independent bookstore index.
// Keep the paper-and-ink palette, vertical spine motif, and restrained transitions intact.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  Command,
  History,
  Menu,
  LogIn,
  LogOut,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { books, type ReaderHistoryItem } from "@/data/books";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";

const HISTORY_KEY = "goctruyen-history";
const BOOKMARKS_KEY = "goctruyen-bookmarks";
const SCROLL_KEY = "goctruyen-scroll-positions";

export type ReaderBookmark = {
  id: string;
  bookId: string;
  chapterNumber: number;
  chapterTitle: string;
  bookTitle: string;
  savedAt: number;
};

export function readHistory(): ReaderHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ReaderHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function writeHistory(item: ReaderHistoryItem) {
  const current = readHistory().filter((entry) => entry.bookId !== item.bookId);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([item, ...current].slice(0, 10)));
}

function readBookmarks(): ReaderBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as ReaderBookmark[]) : [];
  } catch {
    return [];
  }
}

export function hasBookmark(bookId: string, chapterNumber: number) {
  return readBookmarks().some((bookmark) => bookmark.bookId === bookId && bookmark.chapterNumber === chapterNumber);
}

export function setBookmark(bookmark: Omit<ReaderBookmark, "id" | "savedAt">, saved: boolean) {
  const current = readBookmarks();
  const id = `${bookmark.bookId}-${bookmark.chapterNumber}`;
  const next = saved
    ? [{ ...bookmark, id, savedAt: Date.now() }, ...current.filter((entry) => entry.id !== id)]
    : current.filter((entry) => entry.id !== id);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next.slice(0, 50)));
  return saved;
}

function readStoredScrollTop(bookId: string, chapterNumber: number) {
  try {
    const raw = localStorage.getItem(SCROLL_KEY);
    const positions = raw ? (JSON.parse(raw) as Record<string, { top?: number }>) : {};
    const top = positions[`${bookId}-${chapterNumber}`]?.top;
    return Number.isFinite(top) ? Math.max(0, Math.round(top ?? 0)) : 0;
  } catch {
    return 0;
  }
}

function ReaderPersistenceBridge() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const readerState = trpc.reader.state.useQuery(undefined, { enabled: isAuthenticated, staleTime: 30_000 });
  const saveProgressMutation = trpc.reader.saveProgress.useMutation();
  const addBookmarkMutation = trpc.reader.addBookmark.useMutation();
  const savePreferencesMutation = trpc.reader.savePreferences.useMutation();
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !user || !readerState.data || syncingRef.current) return;

    const remoteProgress = new Map(readerState.data.progress.map((item) => [item.bookId, item]));
    const remoteBookmarks = new Set(readerState.data.bookmarks.map((item) => `${item.bookId}-${item.chapterNumber}`));
    const progressToMigrate = readHistory().filter((entry) => {
      const remote = remoteProgress.get(entry.bookId);
      return !remote || entry.savedAt > remote.lastReadAt.getTime();
    });
    const bookmarksToMigrate = readBookmarks().filter((bookmark) => !remoteBookmarks.has(`${bookmark.bookId}-${bookmark.chapterNumber}`));
    const needsPreferences = !readerState.data.preferences;

    if (progressToMigrate.length === 0 && bookmarksToMigrate.length === 0 && !needsPreferences) return;

    const savedTheme = localStorage.getItem("goctruyen-reader-theme");
    const theme = savedTheme === "sepia" || savedTheme === "night" ? savedTheme : "paper";
    const storedPace = (() => {
      try {
        const raw = localStorage.getItem("goctruyen-reader-learned-pace");
        return raw ? (JSON.parse(raw) as { wpm?: number; samples?: number }) : {};
      } catch {
        return {};
      }
    })();
    const operations = [
      ...progressToMigrate.map((entry) => saveProgressMutation.mutateAsync({
        bookId: entry.bookId,
        chapterNumber: entry.chapterNumber,
        scrollTop: readStoredScrollTop(entry.bookId, entry.chapterNumber),
        progressPercent: Math.max(0, Math.min(100, Math.round(entry.progress))),
      })),
      ...bookmarksToMigrate.map((bookmark) => addBookmarkMutation.mutateAsync({
        bookId: bookmark.bookId,
        chapterNumber: bookmark.chapterNumber,
        chapterTitle: bookmark.chapterTitle,
        bookTitle: bookmark.bookTitle,
      })),
      ...(needsPreferences ? [savePreferencesMutation.mutateAsync({
        theme,
        fontScale: localStorage.getItem("goctruyen-reader-font-scale") || "1",
        lineHeight: localStorage.getItem("goctruyen-reader-line-height") || "1.9",
        letterSpacing: localStorage.getItem("goctruyen-reader-letter-spacing") || "0",
        showOriginal: localStorage.getItem("goctruyen-reader-show-original") !== "false",
        learnedWpm: Math.max(80, Math.min(600, Math.round(Number(storedPace.wpm) || 200))),
        paceSamples: Math.max(0, Math.round(Number(storedPace.samples) || 0)),
      })] : []),
    ];

    syncingRef.current = true;
    void Promise.all(operations)
      .then(() => utils.reader.state.invalidate())
      .finally(() => {
        syncingRef.current = false;
      });
  }, [addBookmarkMutation, isAuthenticated, readerState.data, savePreferencesMutation, saveProgressMutation, user, utils]);

  return null;
}

export function toggleBookmark(bookmark: Omit<ReaderBookmark, "id" | "savedAt">) {
  return setBookmark(bookmark, !hasBookmark(bookmark.bookId, bookmark.chapterNumber));
}

function formatReadTime(timestamp: number) {
  const minutes = Math.max(1, Math.round((Date.now() - timestamp) / 60000));
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.round(hours / 24)} ngày trước`;
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    if (!normalized) return [];
    return books.filter((book) =>
      [book.title, book.localTitle, book.author, book.genre, ...book.tags]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-ink/55 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className="search-panel mx-auto max-w-2xl overflow-hidden bg-paper shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
          <Search className="size-5 text-coral" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm tên truyện, tác giả, thể loại..."
            className="min-w-0 flex-1 bg-transparent font-body text-base text-ink outline-none placeholder:text-ink/40"
          />
          <button type="button" onClick={onClose} className="icon-button" aria-label="Đóng tìm kiếm">
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-3">
          {!query && (
            <div className="px-4 py-10 text-center">
              <Command className="mx-auto mb-3 size-7 text-coral/70" />
              <p className="font-display text-xl text-ink">Mở đúng trang đang khiến bạn tò mò.</p>
              <p className="mt-2 font-body text-sm text-ink/55">Gõ để tìm trong toàn bộ tuyển tập.</p>
            </div>
          )}
          {query && results.length === 0 && (
            <div className="px-4 py-10 text-center font-body text-sm text-ink/55">Chưa tìm thấy trang nào phù hợp.</div>
          )}
          {results.map((book) => (
            <Link key={book.id} href={`/book/${book.id}`} onClick={onClose} className="search-result group">
              <img src={book.cover} alt={book.coverAlt} className="size-14 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-display text-lg text-ink group-hover:text-coral">{book.title}</h3>
                  <span className="chapter-marker">{book.statusLabel}</span>
                </div>
                <p className="mt-1 truncate font-body text-xs text-ink/55">{book.author} · {book.genre}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function HistoryDrawer({ onClose }: { onClose: () => void }) {
  const [localHistory, setLocalHistory] = useState<ReaderHistoryItem[]>(readHistory);
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const readerState = trpc.reader.state.useQuery(undefined, { enabled: isAuthenticated, staleTime: 30_000 });
  const clearProgressMutation = trpc.reader.clearProgress.useMutation({ onSuccess: () => utils.reader.state.invalidate() });
  const history = isAuthenticated && readerState.data
    ? readerState.data.progress.map((item) => ({ bookId: item.bookId, chapterNumber: item.chapterNumber, progress: item.progressPercent, savedAt: item.lastReadAt.getTime() }))
    : localHistory;
  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    setLocalHistory([]);
    if (isAuthenticated) clearProgressMutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-40 bg-ink/25" onMouseDown={onClose}>
      <aside className="history-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-ink/10 pb-5">
          <div>
            <p className="eyebrow">Dấu trang của bạn</p>
            <h2 className="mt-2 font-display text-3xl text-ink">Đọc tiếp</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng lịch sử đọc"><X className="size-5" /></button>
        </div>
        {history.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Bookmark className="mb-4 size-9 text-coral/60" />
            <p className="font-display text-xl text-ink">Chưa có trang nào được gấp góc.</p>
            <p className="mt-2 max-w-xs font-body text-sm leading-6 text-ink/55">Mở một chương, rồi chúng ta sẽ nhớ bạn đang đọc tới đâu.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3 overflow-y-auto">
            {history.map((item) => {
              const book = books.find((entry) => entry.id === item.bookId);
              if (!book) return null;
              return (
                <Link key={item.bookId} href={`/read/${book.id}/${item.chapterNumber}`} onClick={onClose} className="history-item">
                  <img src={book.cover} alt={book.coverAlt} className="size-16 object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="truncate font-display text-lg text-ink">{book.title}</h3>
                      <span className="font-body text-[10px] text-ink/40">{formatReadTime(item.savedAt)}</span>
                    </div>
                    <p className="mt-1 font-body text-xs text-ink/55">Chương {item.chapterNumber} · {item.progress}%</p>
                    <div className="mt-3 h-1 bg-ink/10"><div className="h-full bg-coral" style={{ width: `${item.progress}%` }} /></div>
                  </div>
                </Link>
              );
            })}
            <button type="button" onClick={clearHistory} className="mt-4 font-body text-xs font-semibold uppercase tracking-[0.14em] text-ink/45 transition-colors hover:text-coral">
              Xóa lịch sử đọc
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function BookmarksDrawer({ onClose }: { onClose: () => void }) {
  const [localBookmarks, setLocalBookmarks] = useState<ReaderBookmark[]>(readBookmarks);
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const readerState = trpc.reader.state.useQuery(undefined, { enabled: isAuthenticated, staleTime: 30_000 });
  const removeBookmarkMutation = trpc.reader.removeBookmark.useMutation({ onSuccess: () => utils.reader.state.invalidate() });
  const bookmarks = isAuthenticated && readerState.data
    ? readerState.data.bookmarks.map((bookmark) => ({
      id: `${bookmark.bookId}-${bookmark.chapterNumber}`,
      bookId: bookmark.bookId,
      chapterNumber: bookmark.chapterNumber,
      chapterTitle: bookmark.chapterTitle,
      bookTitle: bookmark.bookTitle,
      savedAt: bookmark.createdAt.getTime(),
    }))
    : localBookmarks;

  const removeBookmark = (id: string) => {
    const next = bookmarks.filter((bookmark) => bookmark.id !== id);
    setLocalBookmarks(next);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    const removed = bookmarks.find((bookmark) => bookmark.id === id);
    if (isAuthenticated && removed) removeBookmarkMutation.mutate({ bookId: removed.bookId, chapterNumber: removed.chapterNumber });
  };

  return (
    <div className="fixed inset-0 z-40 bg-ink/25" onMouseDown={onClose}>
      <aside className="history-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-ink/10 pb-5">
          <div><p className="eyebrow">Những trang muốn quay lại</p><h2 className="mt-2 font-display text-3xl text-ink">Bookmark</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng bookmark"><X className="size-5" /></button>
        </div>
        {bookmarks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center"><BookmarkCheck className="mb-4 size-9 text-coral/60" /><p className="font-display text-xl text-ink">Chưa có dấu gấp nào.</p><p className="mt-2 max-w-xs font-body text-sm leading-6 text-ink/55">Trong lúc đọc, bấm biểu tượng bookmark để giữ lại đúng chương bạn muốn quay lại.</p></div>
        ) : (
          <div className="mt-6 space-y-1 overflow-y-auto">
            {bookmarks.map((bookmark) => <div key={bookmark.id} className="history-item items-center"><Link href={`/read/${bookmark.bookId}/${bookmark.chapterNumber}`} onClick={onClose} className="min-w-0 flex-1"><p className="truncate font-display text-lg text-ink">{bookmark.bookTitle}</p><p className="mt-1 truncate font-body text-xs text-ink/55">Chương {bookmark.chapterNumber} · {bookmark.chapterTitle}</p></Link><button type="button" className="icon-button" onClick={() => removeBookmark(bookmark.id)} aria-label={`Xóa bookmark chương ${bookmark.chapterNumber}`}><X className="size-4" /></button></div>)}
          </div>
        )}
      </aside>
    </div>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("goctruyen-theme-v2") !== "light");
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("goctruyen-theme-v2", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  const navItems = [
    { href: "/library?status=ongoing", label: "Đang ra" },
    { href: "/library?status=completed", label: "Hoàn thành" },
    { href: "/library?status=upcoming", label: "Sắp tới" },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-coral/20 selection:text-ink">
      <ReaderPersistenceBridge />
      <div className="site-noise" aria-hidden="true" />
      <header className="site-header">
        <div className="site-header-main mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-2 px-4 sm:h-[78px] sm:px-8 lg:px-12">
          <div className="site-header-brand flex min-w-0 flex-1 items-center gap-2 sm:gap-5">
            <button type="button" onClick={() => setMobileOpen(true)} className="icon-button h-8 w-8 shrink-0 lg:hidden sm:h-[2.3rem] sm:w-[2.3rem]" aria-label="Mở menu"><Menu className="size-5" /></button>
            <Link href="/" className="brand-lockup min-w-0 flex-1 gap-2 sm:gap-[0.65rem]" aria-label="Góc Truyện Của Tui - Trang chủ">
              <span className="brand-bookplate" aria-hidden="true"><span>G</span><i>/</i><span>T</span></span>
              <span className="brand-wordmark min-w-0 truncate text-[0.9rem] sm:text-[1.1rem]"><small>THƯ PHÒNG SONG NGỮ</small>Góc Truyện <em>Của Tui</em></span>
            </Link>
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Điều hướng chính">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={`nav-link ${location.startsWith(item.href.split("?")[0]) ? "is-active" : ""}`}>{item.label}</Link>
              ))}
            </nav>
          </div>
          <div className="site-header-actions flex shrink-0 items-center gap-0 sm:gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} className="search-trigger h-8 w-8 shrink-0 justify-center px-1 sm:h-auto sm:w-auto sm:justify-start sm:px-3" aria-label="Tìm kiếm">
              <Search className="size-4" /><span className="hidden sm:inline">Tìm truyện</span><kbd className="hidden md:inline">⌘ K</kbd>
            </button>
            <button type="button" onClick={() => setHistoryOpen(true)} className="icon-button h-8 w-8 sm:h-[2.3rem] sm:w-[2.3rem]" aria-label="Lịch sử đọc"><History className="size-5" /></button>
            <button type="button" onClick={() => setBookmarksOpen(true)} className="icon-button h-8 w-8 sm:h-[2.3rem] sm:w-[2.3rem]" aria-label="Bookmark"><BookmarkCheck className="size-5" /></button>
            {isAuthenticated ? <button type="button" onClick={() => void logout()} className="hidden items-center gap-1.5 font-body text-[10px] font-bold uppercase tracking-[0.12em] text-ink/55 transition-colors hover:text-coral lg:inline-flex" aria-label="Đăng xuất"><LogOut className="size-4" /> Đăng xuất</button> : <button type="button" onClick={startLogin} className="hidden items-center gap-1.5 font-body text-[10px] font-bold uppercase tracking-[0.12em] text-ink/55 transition-colors hover:text-coral lg:inline-flex"><LogIn className="size-4" /> Lưu tiến độ</button>}
            <button type="button" onClick={() => setDark((value) => !value)} className="icon-button mobile-hide-theme" aria-label={dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"}>{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button>
          </div>
        </div>
        <div className="mx-auto hidden max-w-[1440px] items-center gap-3 px-5 pb-3 font-body text-[10px] font-bold uppercase tracking-[0.18em] text-ink/35 lg:flex sm:px-8 lg:px-12">
          <span className="inline-block size-1.5 rounded-full bg-coral" />
          <span>Truyện được chọn bằng tay</span>
          <span className="h-px w-12 bg-ink/15" />
          <span>Đọc song ngữ · không quảng cáo</span>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-ink/25" onMouseDown={() => setMobileOpen(false)}>
          <aside className="mobile-menu" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-ink/10 pb-6"><span className="brand-wordmark">Mục lục</span><button type="button" className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Đóng menu"><X className="size-5" /></button></div>
            <nav className="mt-8 grid gap-2">
              <Link href="/" onClick={() => setMobileOpen(false)} className="mobile-nav-link"><BookOpen className="size-4" />Trang chủ</Link>
              {navItems.map((item) => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="mobile-nav-link"><Check className="size-4" />{item.label}</Link>)}
              {isAuthenticated ? <button type="button" onClick={() => { void logout(); setMobileOpen(false); }} className="mobile-nav-link text-left"><LogOut className="size-4" />Đăng xuất</button> : <button type="button" onClick={startLogin} className="mobile-nav-link text-left"><LogIn className="size-4" />Lưu tiến độ</button>}
            </nav>
          </aside>
        </div>
      )}

      <main>{children}</main>

      <footer className="border-t border-ink/10 bg-paper-deep">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div><p className="font-display text-xl text-ink">Góc Truyện <span className="text-coral">Của Tui</span></p><p className="mt-1 font-body text-xs text-ink/45">Một góc nhỏ cho những câu chuyện ở lại lâu hơn.</p></div>
          <div className="flex items-center gap-5 font-body text-xs text-ink/45"><Link href="/library" className="hover:text-coral">Thư viện</Link><button type="button" onClick={() => setHistoryOpen(true)} className="hover:text-coral">Lịch sử đọc</button><span>© 2026</span></div>
        </div>
      </footer>
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      {historyOpen && <HistoryDrawer onClose={() => setHistoryOpen(false)} />}
      {bookmarksOpen && <BookmarksDrawer onClose={() => setBookmarksOpen(false)} />}
    </div>
  );
}
