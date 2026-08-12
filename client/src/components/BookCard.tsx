// Editorial Nocturne card: every cover has a spine accent and a clear reading path.
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "wouter";
import type { Book } from "@/data/books";

export default function BookCard({ book, compact = false }: { book: Book; compact?: boolean }) {
  return (
    <Link href={`/book/${book.id}`} className={`book-card group ${compact ? "book-card-compact" : ""}`}>
      <div className="book-cover-wrap" style={{ "--book-accent": book.accent } as CSSProperties}>
        <img src={book.cover} alt={book.coverAlt} className="book-cover" loading="lazy" />
        <div className="book-cover-shade" />
        <span className={`status-chip status-${book.status}`}>{book.statusLabel}</span>
        <span className="cover-arrow"><ArrowUpRight className="size-4" /></span>
      </div>
      <div className="book-card-body">
        <div className="mb-2 flex items-center gap-2 font-body text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40"><span className="size-1.5 rounded-full" style={{ backgroundColor: book.accent }} />{book.genre}</div>
        <h3 className="font-display text-[1.35rem] leading-[1.05] text-ink transition-colors group-hover:text-coral">{book.title}</h3>
        {book.localTitle && <p className="mt-1 font-body text-xs text-ink/48">{book.localTitle}</p>}
        {!compact && <p className="mt-3 line-clamp-2 font-body text-sm leading-6 text-ink/62">{book.description}</p>}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-3 font-body text-[11px] text-ink/45"><span>{book.author}</span>{book.readingTime && <span className="inline-flex items-center gap-1 whitespace-nowrap"><Clock3 className="size-3" />{book.readingTime}</span>}</div>
      </div>
    </Link>
  );
}
