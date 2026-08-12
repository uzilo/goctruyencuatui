// Editorial Nocturne library: a searchable index with status rails instead of a generic catalog grid.
import { useMemo, useState } from "react";
import { ArrowRight, Filter, Search, SlidersHorizontal } from "lucide-react";
import { Link, useLocation } from "wouter";
import BookCard from "@/components/BookCard";
import { books, type BookStatus } from "@/data/books";

const statusOptions: Array<{ value: "all" | BookStatus; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "ongoing", label: "Đang ra" },
  { value: "completed", label: "Hoàn thành" },
  { value: "upcoming", label: "Sắp tới" },
];

export default function Library() {
  const [location, setLocation] = useLocation();
  const initialStatus = new URLSearchParams(location.split("?")[1] ?? "").get("status") as BookStatus | null;
  const [status, setStatus] = useState<"all" | BookStatus>(initialStatus && ["ongoing", "completed", "upcoming"].includes(initialStatus) ? initialStatus : "all");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => books.filter((book) => {
    const matchStatus = status === "all" || book.status === status;
    const normalized = query.toLowerCase().trim();
    const matchQuery = !normalized || [book.title, book.localTitle, book.author, book.genre, ...book.tags].filter(Boolean).join(" ").toLowerCase().includes(normalized);
    return matchStatus && matchQuery;
  }), [query, status]);

  const updateStatus = (value: "all" | BookStatus) => {
    setStatus(value);
    setLocation(value === "all" ? "/library" : `/library?status=${value}`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-20">
      <div className="library-header"><div><p className="eyebrow"><span className="eyebrow-dot" /> Mục lục · 2026</p><h1 className="page-title">Tất cả những<br /><em>gì đang ở lại.</em></h1><p className="mt-5 max-w-xl font-body text-base leading-7 text-ink/60">Một danh sách được chia theo trạng thái để bạn không cần nhớ mình đã định đọc gì. Chỉ cần chọn một hướng và bắt đầu.</p></div><div className="library-index-note"><span className="chapter-marker">GHI CHÚ</span><p>Không phải mọi câu chuyện đều cần đọc trong một lần.</p><span>— biên tập viên</span></div></div>
      <div className="library-toolbar mt-14"><div className="flex flex-wrap items-center gap-2">{statusOptions.map((option) => <button key={option.value} type="button" onClick={() => updateStatus(option.value)} className={`filter-tab ${status === option.value ? "is-selected" : ""}`}>{option.label}<span>{option.value === "all" ? books.length : books.filter((book) => book.status === option.value).length}</span></button>)}</div><label className="library-search"><Search className="size-4" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm trong thư viện..." aria-label="Tìm trong thư viện" /></label></div>
      <div className="mt-10 flex items-center justify-between border-b border-ink/10 pb-4"><p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-ink/42"><Filter className="mr-2 inline size-3.5" /> {filtered.length} kết quả</p><Link href="/" className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-[0.14em] text-coral hover:text-ink">Về trang chủ <ArrowRight className="size-4" /></Link></div>
      {filtered.length ? <div className="book-grid mt-8">{filtered.map((book) => <BookCard key={book.id} book={book} />)}</div> : <div className="empty-library"><SlidersHorizontal className="mx-auto size-8 text-coral/65" /><h2 className="mt-4 font-display text-3xl text-ink">Kệ này đang trống.</h2><p className="mt-2 font-body text-sm text-ink/55">Thử một từ khóa khác hoặc quay về tất cả truyện.</p><button type="button" onClick={() => { setStatus("all"); setQuery(""); setLocation("/library"); }} className="primary-button mt-6">Xem toàn bộ thư viện <ArrowRight className="size-4" /></button></div>}
    </div>
  );
}
