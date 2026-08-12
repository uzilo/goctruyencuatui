// Editorial Nocturne reader: generous line-height, paired languages, and progress saved locally.
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, ChevronLeft, List, Minus, Plus, Settings2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { getBook, getChapterTitle, readerParagraphs } from "@/data/books";
import { writeHistory } from "@/components/SiteShell";

export default function Reader() {
  const [, params] = useRoute("/read/:bookId/:chapterNumber");
  const book = params ? getBook(params.bookId) : undefined;
  const chapterNumber = Number(params?.chapterNumber ?? 1);
  const [fontScale, setFontScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const [showOriginal, setShowOriginal] = useState(true);
  const [showTools, setShowTools] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [book?.id, chapterNumber]);

  useEffect(() => {
    if (!book) return;
    const timer = window.setTimeout(() => writeHistory({ bookId: book.id, chapterNumber, progress: Math.max(progress, 6), savedAt: Date.now() }), 800);
    return () => window.clearTimeout(timer);
  }, [book, chapterNumber, progress]);

  const paragraphs = useMemo(() => readerParagraphs.map((paragraph, index) => ({ ...paragraph, id: `${book?.id}-${chapterNumber}-${index}` })), [book?.id, chapterNumber]);
  if (!book) return <div className="empty-page"><h1 className="font-display text-4xl">Không tìm thấy chương này.</h1><Link href="/library" className="primary-button mt-6">Về thư viện <ArrowLeft className="size-4" /></Link></div>;

  return (
    <div className="reader-page">
      <div className="reader-progress"><span style={{ width: `${progress}%` }} /></div>
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12"><div className="reader-topbar"><Link href={`/book/${book.id}`} className="back-link"><ArrowLeft className="size-4" /> {book.title}</Link><div className="reader-tools"><span className="hidden font-body text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35 sm:inline">{progress}% đã đọc</span><button type="button" onClick={() => setShowTools((value) => !value)} className="icon-button" aria-label="Mở cài đặt đọc"><Settings2 className="size-4" /></button><Link href={`/book/${book.id}#chapters`} className="icon-button" aria-label="Mở mục lục"><List className="size-4" /></Link></div></div></div>
      {showTools && <div className="reader-settings"><span className="font-body text-xs font-bold uppercase tracking-[0.14em] text-ink/45">Cỡ chữ</span><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.max(0.9, value - 0.1))}><Minus className="size-3.5" /></button><span className="font-body text-sm text-ink">{Math.round(fontScale * 100)}%</span><button type="button" className="icon-button" onClick={() => setFontScale((value) => Math.min(1.25, value + 0.1))}><Plus className="size-3.5" /></button><span className="mx-1 h-5 w-px bg-ink/10" /><button type="button" onClick={() => setShowOriginal((value) => !value)} className="font-body text-xs font-bold uppercase tracking-[0.12em] text-coral">{showOriginal ? "Ẩn bản gốc" : "Hiện bản gốc"}</button></div>}
      <article className="mx-auto max-w-4xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
        <header className="reader-heading"><p className="eyebrow"><span className="eyebrow-dot" /> {book.localTitle ?? book.title}</p><h1 className="reader-title">Chương {chapterNumber}</h1><p className="reader-subtitle">{getChapterTitle(book, chapterNumber)}</p><div className="reader-rule"><span>Đọc song ngữ</span><span className="rule-line" /><span>{book.author}</span></div></header>
        <div className="reader-content" style={{ fontSize: `${fontScale}rem` }}>
          {paragraphs.map((paragraph, index) => <div className="reader-paragraph" key={paragraph.id}><p className="paragraph-vi">{paragraph.vi}</p>{showOriginal && <p className="paragraph-en">{paragraph.en}</p>}{index === 1 && <div className="reader-break"><span>· · ·</span></div>}</div>)}
        </div>
        <div className="reader-bottom-nav"><Link href={`/book/${book.id}`} className="secondary-button"><ChevronLeft className="size-4" /> Mục lục</Link><span className="reader-bookmark"><Bookmark className="size-4 fill-coral text-coral" /> Trang này đã được gấp góc</span><Link href={`/read/${book.id}/${chapterNumber + 1}`} className="primary-button">Chương tiếp <ArrowRight className="size-4" /></Link></div>
      </article>
    </div>
  );
}
