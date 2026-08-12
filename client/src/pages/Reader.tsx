// Editorial Nocturne reader: generous line-height, paired languages, and progress saved locally.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, ChevronLeft, List, Minus, Plus, Search, Settings2, X } from "lucide-react";
import type { CSSProperties } from "react";
import { Link, useRoute } from "wouter";
import { getBook } from "@/data/books";
import { getChapter, getChapters } from "@/data/chapterData";
import { hasBookmark, readHistory, setBookmark, writeHistory } from "@/components/SiteShell";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

type ReaderTheme = "paper" | "sepia" | "night";
const SCROLL_KEY = "goctruyen-scroll-positions";
const PACE_KEY = "goctruyen-reader-learned-pace";

type LearnedPace = { wpm: number; samples: number; updatedAt: number };

function readLearnedPace(): LearnedPace {
  try {
    const raw = localStorage.getItem(PACE_KEY);
    const parsed = raw ? JSON.parse(raw) as LearnedPace : null;
    if (parsed && parsed.wpm >= 80 && parsed.wpm <= 800) return parsed;
  } catch {
    // Use the neutral fallback when local storage is unavailable or malformed.
  }
  return { wpm: 200, samples: 0, updatedAt: 0 };
}

function readScrollPositions(): Record<string, { top: number; updatedAt: number }> {
  try {
    const raw = localStorage.getItem(SCROLL_KEY);
    return raw ? (JSON.parse(raw) as Record<string, { top: number; updatedAt: number }>) : {};
  } catch {
    return {};
  }
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function prefetchReaderRoute(href: string) {
  if (document.querySelector(`link[data-reader-prefetch="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.as = "document";
  link.href = href;
  link.dataset.readerPrefetch = href;
  document.head.appendChild(link);
}

export default function Reader() {
  const [, params] = useRoute("/read/:bookId/:chapterNumber");
  const book = params ? getBook(params.bookId) : undefined;
  const chapterNumber = Number(params?.chapterNumber ?? 1);
  const chapter = book ? getChapter(book.id, chapterNumber) : undefined;
  const chapters = book ? getChapters(book.id) : [];
  const scrollKey = book ? `${book.id}-${chapterNumber}` : "";
  const { isAuthenticated } = useAuth();
  const readerState = trpc.reader.state.useQuery(undefined, { enabled: isAuthenticated, staleTime: 30_000 });
  const saveProgressMutation = trpc.reader.saveProgress.useMutation();
  const addBookmarkMutation = trpc.reader.addBookmark.useMutation();
  const removeBookmarkMutation = trpc.reader.removeBookmark.useMutation();
  const savePreferencesMutation = trpc.reader.savePreferences.useMutation();
  const [fontScale, setFontScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const [showOriginal, setShowOriginal] = useState(true);
  const [showTools, setShowTools] = useState(false);
  const [lineHeight, setLineHeight] = useState(1.9);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [learnedPace, setLearnedPace] = useState<LearnedPace>(readLearnedPace);
  const [chapterPaceReady, setChapterPaceReady] = useState(false);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const paceSession = useRef({ lastSampleAt: Date.now(), lastSampleProgress: 0 });
  const progressRef = useRef(0);
  const remoteRestoreKey = useRef<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>(() => {
    const saved = localStorage.getItem("goctruyen-reader-theme");
    return saved === "paper" || saved === "sepia" || saved === "night" ? saved : "night";
  });
  const [bookmarked, setBookmarked] = useState(() => book ? hasBookmark(book.id, chapterNumber) : false);

  useEffect(() => {
    const savedScale = Number(localStorage.getItem("goctruyen-reader-font-scale"));
    if (savedScale >= 0.9 && savedScale <= 1.25) setFontScale(savedScale);
    const savedLineHeight = Number(localStorage.getItem("goctruyen-reader-line-height"));
    if (savedLineHeight >= 1.7 && savedLineHeight <= 2.3) setLineHeight(savedLineHeight);
    const savedLetterSpacing = Number(localStorage.getItem("goctruyen-reader-letter-spacing"));
    if (savedLetterSpacing >= 0 && savedLetterSpacing <= 0.08) setLetterSpacing(savedLetterSpacing);
  }, []);

  useEffect(() => {
    if (!book) return;
    setBookmarked(hasBookmark(book.id, chapterNumber));
  }, [book?.id, chapterNumber]);

  useEffect(() => {
    localStorage.setItem("goctruyen-reader-theme", readerTheme);
    localStorage.setItem("goctruyen-reader-font-scale", String(fontScale));
    localStorage.setItem("goctruyen-reader-line-height", String(lineHeight));
    localStorage.setItem("goctruyen-reader-letter-spacing", String(letterSpacing));
  }, [fontScale, letterSpacing, lineHeight, readerTheme]);

  useEffect(() => {
    const preferences = readerState.data?.preferences;
    if (!isAuthenticated) {
      setPreferencesReady(false);
      return;
    }
    if (readerState.isLoading) return;
    if (preferences) {
      setReaderTheme(preferences.theme);
      setFontScale(Number(preferences.fontScale));
      setLineHeight(Number(preferences.lineHeight));
      setLetterSpacing(Number(preferences.letterSpacing));
      setShowOriginal(preferences.showOriginal);
      setLearnedPace({ wpm: preferences.learnedWpm, samples: preferences.paceSamples, updatedAt: preferences.updatedAt.getTime() });
    }
    setPreferencesReady(true);
  }, [isAuthenticated, readerState.data?.preferences, readerState.isLoading]);

  useEffect(() => {
    if (!book || !chapter || !readerState.data) return;
    const bookmark = { bookId: book.id, chapterNumber, chapterTitle: chapter.title, bookTitle: book.title };
    const remotelySaved = readerState.data.bookmarks.some((entry) => entry.bookId === book.id && entry.chapterNumber === chapterNumber);
    const locallySaved = hasBookmark(book.id, chapterNumber);
    const mergedSaved = remotelySaved || locallySaved;
    setBookmark(bookmark, mergedSaved);
    setBookmarked(mergedSaved);
    if (isAuthenticated && locallySaved && !remotelySaved) addBookmarkMutation.mutate(bookmark);
  }, [book, chapter, chapterNumber, isAuthenticated, readerState.data]);

  useEffect(() => {
    if (!isAuthenticated || !book || !readerState.data || !scrollKey) return;
    const remotelySaved = readerState.data.progress.find((item) => item.bookId === book.id);
    if (!remotelySaved) {
      const localPosition = readScrollPositions()[scrollKey];
      const localHistory = readHistory().find((item) => item.bookId === book.id && item.chapterNumber === chapterNumber);
      if (localPosition || localHistory) {
        saveProgressMutation.mutate({
          bookId: book.id,
          chapterNumber,
          scrollTop: localPosition?.top ?? 0,
          progressPercent: localHistory?.progress ?? 0,
        });
      }
      return;
    }
    const restoreKey = `${scrollKey}-${remotelySaved.updatedAt.getTime()}`;
    if (remoteRestoreKey.current === restoreKey || remotelySaved.chapterNumber !== chapterNumber) return;
    remoteRestoreKey.current = restoreKey;
    const frame = window.requestAnimationFrame(() => {
      const maxTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.min(remotelySaved.scrollTop, maxTop), behavior: "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [book?.id, chapterNumber, isAuthenticated, readerState.data, scrollKey]);

  useEffect(() => {
    if (!book || !chapter || !scrollKey) return;
    let saveFrame = 0;
    const updateProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0;
      progressRef.current = nextProgress;
      setProgress(nextProgress);
    };
    const savePosition = () => {
      const positions = readScrollPositions();
      positions[scrollKey] = { top: Math.round(window.scrollY), updatedAt: Date.now() };
      const trimmed = Object.fromEntries(Object.entries(positions).sort(([, a], [, b]) => b.updatedAt - a.updatedAt).slice(0, 100));
      localStorage.setItem(SCROLL_KEY, JSON.stringify(trimmed));
    };
    const update = () => {
      updateProgress();
      if (!saveFrame) saveFrame = window.requestAnimationFrame(() => { savePosition(); saveFrame = 0; });
    };
    window.addEventListener("scroll", update, { passive: true });
    const savedTop = readScrollPositions()[scrollKey]?.top ?? 0;
    const restoreFrame = window.requestAnimationFrame(() => {
      const maxTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const restoredTop = Math.min(savedTop, maxTop);
      window.scrollTo({ top: restoredTop, behavior: "auto" });
      updateProgress();
      paceSession.current = { lastSampleAt: Date.now(), lastSampleProgress: progressRef.current };
    });
    const persistOnExit = () => savePosition();
    window.addEventListener("pagehide", persistOnExit);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("pagehide", persistOnExit);
      window.cancelAnimationFrame(restoreFrame);
      if (saveFrame) window.cancelAnimationFrame(saveFrame);
      savePosition();
    };
  }, [book?.id, chapter?.id, chapterNumber, scrollKey]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reader-auto-hide-enabled");
    let lastScrollY = window.scrollY;
    const handleHeaderVisibility = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) < 6) return;
      if (currentScrollY > lastScrollY && currentScrollY > 90) root.classList.add("reader-auto-hide-hidden");
      if (currentScrollY < lastScrollY || currentScrollY <= 48) root.classList.remove("reader-auto-hide-hidden");
      lastScrollY = currentScrollY;
    };
    window.addEventListener("scroll", handleHeaderVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleHeaderVisibility);
      root.classList.remove("reader-auto-hide-enabled", "reader-auto-hide-hidden");
    };
  }, [book?.id, chapter?.id]);

  useEffect(() => {
    if (!book) return;
    const timer = window.setTimeout(() => writeHistory({ bookId: book.id, chapterNumber, progress: Math.max(progress, 6), savedAt: Date.now() }), 800);
    return () => window.clearTimeout(timer);
  }, [book, chapterNumber, progress]);

  useEffect(() => {
    if (!isAuthenticated || !book || !chapter) return;
    const timer = window.setTimeout(() => {
      saveProgressMutation.mutate({
        bookId: book.id,
        chapterNumber,
        scrollTop: Math.max(0, Math.round(window.scrollY)),
        progressPercent: progress,
      });
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [book?.id, chapter?.id, chapterNumber, isAuthenticated, progress]);

  useEffect(() => {
    if (!isAuthenticated || !preferencesReady) return;
    const timer = window.setTimeout(() => {
      savePreferencesMutation.mutate({
        theme: readerTheme,
        fontScale: String(fontScale),
        lineHeight: String(lineHeight),
        letterSpacing: String(letterSpacing),
        showOriginal,
        learnedWpm: Math.min(600, Math.max(80, Math.round(learnedPace.wpm))),
        paceSamples: learnedPace.samples,
      });
    }, 750);
    return () => window.clearTimeout(timer);
  }, [fontScale, isAuthenticated, learnedPace.samples, learnedPace.wpm, letterSpacing, lineHeight, preferencesReady, readerTheme, showOriginal]);

  useEffect(() => {
    setSearchOpen(false);
    setTocOpen(false);
    setQuery("");
  }, [book?.id, chapterNumber]);

  const segments = useMemo(() => chapter?.segments ?? [], [chapter]);
  const searchResults = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi-VN");
    if (!normalizedQuery) return [];
    return segments.flatMap((segment, index) => {
      if (segment.type === "break") return [];
      const text = stripHtml(`${segment.vi} ${segment.en}`).toLocaleLowerCase("vi-VN");
      return text.includes(normalizedQuery) ? [{ index, preview: stripHtml(segment.vi || segment.en) }] : [];
    });
  }, [query, segments]);
  const chapterWordCount = useMemo(() => segments.reduce((total, segment) => {
    if (segment.type === "break") return total;
    const viWords = stripHtml(segment.vi).split(/\s+/).filter(Boolean).length;
    const enWords = showOriginal ? stripHtml(segment.en).split(/\s+/).filter(Boolean).length : 0;
    return total + viWords + enWords;
  }, 0), [segments, showOriginal]);
  const hasEnoughPaceData = learnedPace.samples >= 3 && chapterPaceReady;
  const remainingMinutes = Math.max(0, Math.ceil((chapterWordCount * (100 - progress)) / 100 / learnedPace.wpm));
  const timeEstimateLabel = hasEnoughPaceData ? `~${remainingMinutes} phút còn lại` : "Đang tính toán thời gian đọc";
  const nextChapter = chapters.find((item) => item.sequence === chapterNumber + 1);
  const readerContentStyle = {
    fontSize: `${fontScale}rem`,
    "--reader-line-height": lineHeight,
    "--reader-letter-spacing": `${letterSpacing}em`,
  } as CSSProperties;
  useEffect(() => {
    progressRef.current = 0;
    setProgress(0);
    setChapterPaceReady(false);
    paceSession.current = { lastSampleAt: Date.now(), lastSampleProgress: 0 };
  }, [book?.id, chapter?.id]);

  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden) paceSession.current = { lastSampleAt: Date.now(), lastSampleProgress: progressRef.current };
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (!book || !chapter || !chapterWordCount || progress <= paceSession.current.lastSampleProgress) return;
    const now = Date.now();
    const elapsedMinutes = (now - paceSession.current.lastSampleAt) / 60000;
    const progressDelta = progress - paceSession.current.lastSampleProgress;
    if (elapsedMinutes < 0.15 || progressDelta < 2) {
      if (progressDelta > 8 && elapsedMinutes < 0.25) paceSession.current = { lastSampleAt: now, lastSampleProgress: progress };
      return;
    }
    const wordsRead = chapterWordCount * progressDelta / 100;
    const sampleWpm = wordsRead / elapsedMinutes;
    if (sampleWpm >= 80 && sampleWpm <= 600) {
      setChapterPaceReady(true);
      const nextSamples = learnedPace.samples + 1;
      const learningRate = nextSamples < 4 ? 0.25 : 0.12;
      const nextWpm = Math.round(learnedPace.wpm * (1 - learningRate) + sampleWpm * learningRate);
      const nextPace = { wpm: nextWpm, samples: nextSamples, updatedAt: now };
      setLearnedPace(nextPace);
      localStorage.setItem(PACE_KEY, JSON.stringify(nextPace));
    }
    paceSession.current = { lastSampleAt: now, lastSampleProgress: progress };
  }, [book, chapter, chapterWordCount, learnedPace.samples, learnedPace.wpm, progress]);
  useEffect(() => {
    if (!book || !nextChapter) return;
    const href = `/read/${book.id}/${nextChapter.sequence}`;
    const timer = window.setTimeout(() => prefetchReaderRoute(href), 900);
    return () => window.clearTimeout(timer);
  }, [book?.id, nextChapter?.id, nextChapter?.sequence]);
  if (!book || !chapter) return <div className="empty-page"><h1 className="font-display text-4xl">Không tìm thấy chương này.</h1><Link href={book ? `/book/${book.id}` : "/library"} className="primary-button mt-6">Về mục lục <ArrowLeft className="size-4" /></Link></div>;

  const handleToggleBookmark = () => {
    const next = !bookmarked;
    const bookmark = { bookId: book.id, chapterNumber, chapterTitle: chapter.title, bookTitle: book.title };
    setBookmark(bookmark, next);
    setBookmarked(next);
    if (!isAuthenticated) return;
    const rollback = () => {
      setBookmark(bookmark, !next);
      setBookmarked(!next);
    };
    if (next) {
      addBookmarkMutation.mutate(bookmark, { onError: rollback });
    } else {
      removeBookmarkMutation.mutate({ bookId: book.id, chapterNumber }, { onError: rollback });
    }
  };

  return (
    <div className={`reader-page reader-theme-${readerTheme}`}>
      <div className="reader-progress" title={`${progress}% đã đọc · ${timeEstimateLabel}`}><span style={{ width: `${progress}%` }} /><div className="reader-progress-label"><span>{progress}% đã đọc</span><span key={hasEnoughPaceData ? "pace-ready" : "pace-calculating"} className={`reader-progress-status ${!hasEnoughPaceData ? "is-calculating" : ""}`}>{timeEstimateLabel}</span></div></div>
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12"><div className="reader-topbar"><Link href={`/book/${book.id}`} className="back-link"><ArrowLeft className="size-4" /> {book.title}</Link><div className="reader-tools"><span className="hidden font-body text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35 sm:inline">{progress}% đã đọc</span><button type="button" onClick={handleToggleBookmark} className={`icon-button ${bookmarked ? "is-bookmarked" : ""}`} aria-label={bookmarked ? "Bỏ bookmark chương" : "Đánh dấu chương"} title={bookmarked ? "Bỏ bookmark chương" : "Đánh dấu chương"}>{bookmarked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}</button><button type="button" onClick={() => setSearchOpen(true)} className="icon-button" aria-label="Tìm trong chương"><Search className="size-4" /></button><button type="button" onClick={() => setTocOpen(true)} className="icon-button" aria-label="Mở mục lục chương"><List className="size-4" /></button></div></div></div>
      {showTools && <div className="reader-floating-panel"><div className="reader-floating-panel-title"><span>Thiết lập đọc</span><button type="button" className="icon-button" onClick={() => setShowTools(false)} aria-label="Đóng thiết lập đọc"><X className="size-4" /></button></div><div className="reader-floating-row"><span>Cỡ chữ</span><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.max(0.9, Number((value - 0.1).toFixed(1))))}><Minus className="size-3.5" /></button><strong>{Math.round(fontScale * 100)}%</strong><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.min(1.25, Number((value + 0.1).toFixed(1))))}><Plus className="size-3.5" /></button></div><div className="reader-floating-row"><span>Dãn cách hàng</span><button type="button" className="icon-button" onClick={() => setLineHeight((value) => Math.max(1.7, Number((value - 0.1).toFixed(1))))}><Minus className="size-3.5" /></button><strong>{lineHeight.toFixed(1)}</strong><button type="button" className="icon-button" onClick={() => setLineHeight((value) => Math.min(2.3, Number((value + 0.1).toFixed(1))))}><Plus className="size-3.5" /></button></div><div className="reader-floating-row"><span>Độ dãn chữ</span><button type="button" className="icon-button" onClick={() => setLetterSpacing((value) => Math.max(0, Number((value - 0.01).toFixed(2))))}><Minus className="size-3.5" /></button><strong>{letterSpacing === 0 ? "0" : `${letterSpacing.toFixed(2)}em`}</strong><button type="button" className="icon-button" onClick={() => setLetterSpacing((value) => Math.min(0.08, Number((value + 0.01).toFixed(2))))}><Plus className="size-3.5" /></button></div><div className="reader-floating-row"><span>Nền đọc</span><div className="reader-theme-swatches"><button type="button" onClick={() => setReaderTheme("paper")} className={`theme-swatch theme-swatch-paper ${readerTheme === "paper" ? "is-selected" : ""}`} aria-label="Nền giấy" /><button type="button" onClick={() => setReaderTheme("sepia")} className={`theme-swatch theme-swatch-sepia ${readerTheme === "sepia" ? "is-selected" : ""}`} aria-label="Nền sepia" /><button type="button" onClick={() => setReaderTheme("night")} className={`theme-swatch theme-swatch-night ${readerTheme === "night" ? "is-selected" : ""}`} aria-label="Nền đêm" /></div></div><button type="button" onClick={() => setShowOriginal((value) => !value)} className="reader-floating-toggle">{showOriginal ? "Ẩn bản gốc" : "Hiện bản gốc"}</button></div>}
      <button type="button" onClick={() => setShowTools((value) => !value)} className={`reader-floating-trigger ${showTools ? "is-open" : ""}`} aria-label="Mở thiết lập đọc" aria-expanded={showTools}><Settings2 className="size-5" /></button>
      {(searchOpen || tocOpen) && <button type="button" className="reader-panel-backdrop" onClick={() => { setSearchOpen(false); setTocOpen(false); }} aria-label="Đóng panel reader" />}
      {searchOpen && <aside className="reader-search-panel" aria-label="Tìm kiếm trong chương"><div className="reader-panel-heading"><div><p className="eyebrow">Tìm trong chương</p><h2 className="mt-2 font-display text-3xl text-ink">Tra một câu.</h2></div><button type="button" className="icon-button" onClick={() => setSearchOpen(false)} aria-label="Đóng tìm kiếm"><X className="size-5" /></button></div><label className="reader-search-field"><Search className="size-4 text-coral" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập từ khóa hoặc câu thoại..." /></label><p className="mt-4 font-body text-xs text-ink/50">{query ? `${searchResults.length} đoạn khớp trong chương này` : "Tìm cả bản dịch và bản gốc."}</p><div className="reader-search-results">{query && searchResults.length === 0 && <p className="reader-panel-empty">Chưa có đoạn nào khớp với từ khóa.</p>}{searchResults.map((result, index) => <button type="button" key={`${chapter.id}-result-${result.index}`} className="reader-search-result" onClick={() => { document.getElementById(`segment-${chapter.id}-${result.index}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); setSearchOpen(false); }}><span>{String(index + 1).padStart(2, "0")}</span><p>{result.preview}</p></button>)}</div></aside>}
      {tocOpen && <aside className="reader-toc-panel" aria-label="Mục lục chương"><div className="reader-panel-heading"><div><p className="eyebrow">Mục lục</p><h2 className="mt-2 max-w-[15rem] font-display text-3xl text-ink">{book.title}</h2></div><button type="button" className="icon-button" onClick={() => setTocOpen(false)} aria-label="Đóng mục lục"><X className="size-5" /></button></div><div className="reader-toc-list">{chapters.map((item) => <Link key={item.id} href={`/read/${book.id}/${item.sequence}`} onClick={() => setTocOpen(false)} className={`reader-toc-link ${item.sequence === chapterNumber ? "is-active" : ""}`}><span>{String(item.sequence).padStart(2, "0")}</span><span className="min-w-0"><strong>{item.title}</strong><small>{item.label || `Chương ${item.sequence}`}</small></span></Link>)}</div></aside>}
      <article className="mx-auto max-w-4xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
        <header className="reader-heading"><p className="eyebrow"><span className="eyebrow-dot" /> {book.localTitle ?? book.title}</p><h1 className="reader-title">{chapter.label || `Chương ${chapterNumber}`}</h1><p className="reader-subtitle">{chapter.title}</p><div className="reader-rule"><span>Nội dung thực tế</span><span className="rule-line" /><span>{book.author}</span></div></header>
        <div className="reader-content" style={readerContentStyle}>
          {segments.map((segment, index) => segment.type === "break" ? <div className="reader-break" key={`${chapter.id}-break-${index}`}><span>· · ·</span></div> : <div id={`segment-${chapter.id}-${index}`} className="reader-paragraph" key={`${chapter.id}-segment-${index}`}>{segment.vi && <p className="paragraph-vi" dangerouslySetInnerHTML={{ __html: segment.vi }} />}{showOriginal && segment.en && <p className="paragraph-en" dangerouslySetInnerHTML={{ __html: segment.en }} />}</div>)}
        </div>
        <div className="reader-bottom-nav"><Link href={chapterNumber > 1 ? `/read/${book.id}/${chapterNumber - 1}` : `/book/${book.id}`} className="secondary-button"><ChevronLeft className="size-4" /> {chapterNumber > 1 ? "Chương trước" : "Mục lục"}</Link><button type="button" onClick={handleToggleBookmark} className={`reader-bookmark ${bookmarked ? "is-bookmarked" : ""}`}><BookmarkCheck className="size-4" /> {bookmarked ? "Đã đánh dấu chương này" : "Đánh dấu chương này"}</button>{nextChapter ? <Link href={`/read/${book.id}/${nextChapter.sequence}`} onMouseEnter={() => prefetchReaderRoute(`/read/${book.id}/${nextChapter.sequence}`)} onFocus={() => prefetchReaderRoute(`/read/${book.id}/${nextChapter.sequence}`)} className="primary-button">Chương tiếp <ArrowRight className="size-4" /></Link> : <span className="secondary-button opacity-50">Hết chương <ArrowRight className="size-4" /></span>}</div>
      </article>
    </div>
  );
}
