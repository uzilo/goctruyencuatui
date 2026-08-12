// Editorial Nocturne reader: generous line-height, paired languages, and progress saved locally.
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, ChevronLeft, List, Minus, Plus, Settings2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { getBook } from "@/data/books";
import { getChapter, getChapters } from "@/data/chapterData";
import { hasBookmark, toggleBookmark, writeHistory } from "@/components/SiteShell";

type ReaderTheme = "paper" | "sepia" | "night";
const SCROLL_KEY = "goctruyen-scroll-positions";

function readScrollPositions(): Record<string, { top: number; updatedAt: number }> {
  try {
    const raw = localStorage.getItem(SCROLL_KEY);
    return raw ? (JSON.parse(raw) as Record<string, { top: number; updatedAt: number }>) : {};
  } catch {
    return {};
  }
}

export default function Reader() {
  const [, params] = useRoute("/read/:bookId/:chapterNumber");
  const book = params ? getBook(params.bookId) : undefined;
  const chapterNumber = Number(params?.chapterNumber ?? 1);
  const chapter = book ? getChapter(book.id, chapterNumber) : undefined;
  const chapters = book ? getChapters(book.id) : [];
  const scrollKey = book ? `${book.id}-${chapterNumber}` : "";
  const [fontScale, setFontScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const [showOriginal, setShowOriginal] = useState(true);
  const [showTools, setShowTools] = useState(false);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>(() => {
    const saved = localStorage.getItem("goctruyen-reader-theme");
    return saved === "sepia" || saved === "night" ? saved : "paper";
  });
  const [bookmarked, setBookmarked] = useState(() => book ? hasBookmark(book.id, chapterNumber) : false);

  useEffect(() => {
    const savedScale = Number(localStorage.getItem("goctruyen-reader-font-scale"));
    if (savedScale >= 0.9 && savedScale <= 1.25) setFontScale(savedScale);
  }, []);

  useEffect(() => {
    if (!book) return;
    setBookmarked(hasBookmark(book.id, chapterNumber));
  }, [book?.id, chapterNumber]);

  useEffect(() => {
    localStorage.setItem("goctruyen-reader-theme", readerTheme);
    localStorage.setItem("goctruyen-reader-font-scale", String(fontScale));
  }, [fontScale, readerTheme]);

  useEffect(() => {
    if (!book || !chapter || !scrollKey) return;
    let saveFrame = 0;
    const updateProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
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
      window.scrollTo({ top: Math.min(savedTop, maxTop), behavior: "auto" });
      updateProgress();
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
    if (!book) return;
    const timer = window.setTimeout(() => writeHistory({ bookId: book.id, chapterNumber, progress: Math.max(progress, 6), savedAt: Date.now() }), 800);
    return () => window.clearTimeout(timer);
  }, [book, chapterNumber, progress]);

  const segments = useMemo(() => chapter?.segments ?? [], [chapter]);
  if (!book || !chapter) return <div className="empty-page"><h1 className="font-display text-4xl">Không tìm thấy chương này.</h1><Link href={book ? `/book/${book.id}` : "/library"} className="primary-button mt-6">Về mục lục <ArrowLeft className="size-4" /></Link></div>;

  const handleToggleBookmark = () => {
    const next = toggleBookmark({ bookId: book.id, chapterNumber, chapterTitle: chapter.title, bookTitle: book.title });
    setBookmarked(next);
  };

  return (
    <div className={`reader-page reader-theme-${readerTheme}`}>
      <div className="reader-progress"><span style={{ width: `${progress}%` }} /></div>
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12"><div className="reader-topbar"><Link href={`/book/${book.id}`} className="back-link"><ArrowLeft className="size-4" /> {book.title}</Link><div className="reader-tools"><span className="hidden font-body text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35 sm:inline">{progress}% đã đọc</span><button type="button" onClick={handleToggleBookmark} className={`icon-button ${bookmarked ? "is-bookmarked" : ""}`} aria-label={bookmarked ? "Bỏ bookmark chương" : "Đánh dấu chương"} title={bookmarked ? "Bỏ bookmark chương" : "Đánh dấu chương"}>{bookmarked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}</button><button type="button" onClick={() => setShowTools((value) => !value)} className="icon-button" aria-label="Mở cài đặt đọc"><Settings2 className="size-4" /></button><Link href={`/book/${book.id}#chapters`} className="icon-button" aria-label="Mở mục lục"><List className="size-4" /></Link></div></div></div>
      {showTools && <div className="reader-settings"><span className="font-body text-xs font-bold uppercase tracking-[0.14em] text-ink/45">Cỡ chữ</span><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.max(0.9, Number((value - 0.1).toFixed(1))))}><Minus className="size-3.5" /></button><span className="font-body text-sm text-ink">{Math.round(fontScale * 100)}%</span><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.min(1.25, Number((value + 0.1).toFixed(1))))}><Plus className="size-3.5" /></button><span className="mx-1 h-5 w-px bg-ink/10" /><span className="font-body text-xs font-bold uppercase tracking-[0.14em] text-ink/45">Nền</span><button type="button" onClick={() => setReaderTheme("paper")} className={`theme-swatch theme-swatch-paper ${readerTheme === "paper" ? "is-selected" : ""}`} aria-label="Nền giấy" /><button type="button" onClick={() => setReaderTheme("sepia")} className={`theme-swatch theme-swatch-sepia ${readerTheme === "sepia" ? "is-selected" : ""}`} aria-label="Nền sepia" /><button type="button" onClick={() => setReaderTheme("night")} className={`theme-swatch theme-swatch-night ${readerTheme === "night" ? "is-selected" : ""}`} aria-label="Nền đêm" /><span className="mx-1 h-5 w-px bg-ink/10" /><button type="button" onClick={() => setShowOriginal((value) => !value)} className="font-body text-xs font-bold uppercase tracking-[0.12em] text-coral">{showOriginal ? "Ẩn bản gốc" : "Hiện bản gốc"}</button></div>}
      <article className="mx-auto max-w-4xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
        <header className="reader-heading"><p className="eyebrow"><span className="eyebrow-dot" /> {book.localTitle ?? book.title}</p><h1 className="reader-title">{chapter.label || `Chương ${chapterNumber}`}</h1><p className="reader-subtitle">{chapter.title}</p><div className="reader-rule"><span>Nội dung thực tế</span><span className="rule-line" /><span>{book.author}</span></div></header>
        <div className="reader-content" style={{ fontSize: `${fontScale}rem` }}>
          {segments.map((segment, index) => segment.type === "break" ? <div className="reader-break" key={`${chapter.id}-break-${index}`}><span>· · ·</span></div> : <div className="reader-paragraph" key={`${chapter.id}-segment-${index}`}>{segment.vi && <p className="paragraph-vi" dangerouslySetInnerHTML={{ __html: segment.vi }} />}{showOriginal && segment.en && <p className="paragraph-en" dangerouslySetInnerHTML={{ __html: segment.en }} />}</div>)}
        </div>
        <div className="reader-bottom-nav"><Link href={chapterNumber > 1 ? `/read/${book.id}/${chapterNumber - 1}` : `/book/${book.id}`} className="secondary-button"><ChevronLeft className="size-4" /> {chapterNumber > 1 ? "Chương trước" : "Mục lục"}</Link><button type="button" onClick={handleToggleBookmark} className={`reader-bookmark ${bookmarked ? "is-bookmarked" : ""}`}><BookmarkCheck className="size-4" /> {bookmarked ? "Đã đánh dấu chương này" : "Đánh dấu chương này"}</button>{chapterNumber < chapters.length ? <Link href={`/read/${book.id}/${chapterNumber + 1}`} className="primary-button">Chương tiếp <ArrowRight className="size-4" /></Link> : <span className="secondary-button opacity-50">Hết chương <ArrowRight className="size-4" /></span>}</div>
      </article>
    </div>
  );
}
