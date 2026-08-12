// Editorial Nocturne book detail: cover, metadata, and chapter index share a single reading path.
import { ArrowLeft, BookmarkPlus, Check, Clock3, Play, Share2 } from "lucide-react";
import type { CSSProperties } from "react";
import { Link, useRoute } from "wouter";
import ChapterList from "@/components/ChapterList";
import { readHistory } from "@/components/SiteShell";
import { getBook } from "@/data/books";
import { getChapter, getChapters } from "@/data/chapterData";

export default function BookDetail() {
  const [, params] = useRoute("/book/:bookId");
  const book = params ? getBook(params.bookId) : undefined;
  if (!book) return <div className="empty-page"><h1 className="font-display text-4xl">Không tìm thấy trang này.</h1><Link href="/library" className="primary-button mt-6">Về thư viện <ArrowLeft className="size-4" /></Link></div>;
  const chapterTotal = getChapters(book.id).length;
  const lastRead = readHistory().find((item) => item.bookId === book.id);
  const continueChapter = lastRead?.chapterNumber ?? 1;
  const continueData = getChapter(book.id, continueChapter);
  const hasProgress = Boolean(lastRead && continueData);
  const targetChapter = continueData?.sequence ?? getChapters(book.id)[0]?.sequence ?? 1;

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <Link href="/library" className="back-link"><ArrowLeft className="size-4" /> Quay lại mục lục</Link>
      <section className="book-detail-hero mt-9">
        <div className="detail-cover" style={{ "--book-accent": book.accent } as CSSProperties}><img src={book.cover} alt={book.coverAlt} /><span className={`status-chip status-${book.status}`}>{book.statusLabel}</span></div>
        <div className="detail-copy"><p className="eyebrow"><span className="eyebrow-dot" /> {book.genre}</p><h1 className="detail-title">{book.title}</h1>{book.localTitle && <p className="detail-local-title">{book.localTitle}</p>}<p className="detail-byline">{book.author} <span>·</span> {book.updatedLabel}</p><p className="detail-description">{book.description}</p><div className="mt-7 flex flex-wrap gap-2">{book.tags.map((tag) => <span key={tag} className="tag-pill">{tag}</span>)}</div><div className="mt-9 flex flex-wrap items-center gap-3"><Link href={book.chapterCount ? `/read/${book.id}/1` : "#chapters"} className={`primary-button ${!book.chapterCount ? "pointer-events-none opacity-60" : ""}`}>{book.chapterCount ? "Đọc chương đầu" : "Đang chuẩn bị"}<ArrowLeft className="size-4 rotate-180" /></Link>{book.chapterCount > 0 && <Link href={`/read/${book.id}/${targetChapter}`} className="secondary-button"><Play className="size-4 fill-coral text-coral" /> {hasProgress ? `Tiếp tục đọc · ${lastRead?.progress ?? 0}%` : "Tiếp tục đọc"}</Link>}<button type="button" className="secondary-button"><BookmarkPlus className="size-4" /> Lưu vào kệ</button><button type="button" className="icon-button border border-ink/10" aria-label="Chia sẻ"><Share2 className="size-4" /></button></div><div className="mt-8 flex items-center gap-5 font-body text-xs text-ink/45"><span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /> {book.readingTime ?? "Đang biên tập"}</span><span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-coral" /> Bản song ngữ</span></div></div>
      </section>
      <section id="chapters" className="detail-chapters mt-16"><div className="chapter-index-heading"><div><p className="eyebrow">Mục lục · {chapterTotal || "—"} chương</p><h2 className="section-title">Mở từ đây.</h2></div><span className="chapter-marker">{book.statusLabel}</span></div><ChapterList book={book} /></section>
    </div>
  );
}
