// Editorial Nocturne chapter list: a typeset index with clear, keyboard-friendly markers.
import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { getChapters } from "@/data/chapterData";
import type { Book } from "@/data/books";

export default function ChapterList({ book }: { book: Book }) {
  const chapters = getChapters(book.id);
  if (!chapters.length) {
    return <div className="empty-chapters"><span className="chapter-marker">SẮP TỚI</span><p className="mt-3 font-display text-2xl text-ink">Trang này đang được chuẩn bị.</p><p className="mt-2 max-w-md font-body text-sm leading-6 text-ink/55">Khi chương đầu tiên xuất hiện, nó sẽ nằm ở đây — ngay ngắn như một dấu gấp góc.</p></div>;
  }
  return (
    <div className="chapter-list">
      {chapters.map((chapter) => {
        const chapterNumber = chapter.sequence;
        return (
          <Link key={chapterNumber} href={`/read/${book.id}/${chapterNumber}`} className="chapter-row group">
            <span className="chapter-number">{String(chapterNumber).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1"><span className="block font-display text-xl text-ink transition-colors group-hover:text-coral">{chapter.title}</span><span className="mt-1 block font-body text-xs text-ink/42">{chapter.label || `Chương ${chapterNumber}`} · Nội dung thực tế</span></span>
            <span className="chapter-action"><BookOpen className="size-4" /><ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        );
      })}
    </div>
  );
}
