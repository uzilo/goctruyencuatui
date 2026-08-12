// Editorial Nocturne home: an off-center opening spread that sends readers into the shelf.
import { ArrowRight, Bookmark, BookOpen, ChevronRight, Clock3, Sparkles } from "lucide-react";
import { Link } from "wouter";
import BookCard from "@/components/BookCard";
import { books } from "@/data/books";

export default function Home() {
  const featured = books.filter((book) => book.featured);
  const completed = books.filter((book) => book.status === "completed").slice(0, 3);
  const upcoming = books.filter((book) => book.status === "upcoming");

  return (
    <div className="archive-home">
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pb-24 lg:pt-20">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> Thư phòng song ngữ · tập 01</p>
            <h1 className="hero-title">Một chương nữa thôi.<br /><em>Rồi ngủ.</em></h1>
            <p className="hero-description">Góc Truyện Của Tui là một kệ sách song ngữ được tuyển bằng tay — cho những câu chuyện bạn muốn đọc chậm hơn một chút.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/library?status=ongoing" className="primary-button">Mở kệ đang ra <ArrowRight className="size-4" /></Link>
              <Link href="/library" className="text-button">Xem toàn bộ thư viện <ChevronRight className="size-4" /></Link>
            </div>
            <div className="mt-12 flex items-center gap-6 border-t border-ink/10 pt-5">
              <div><strong className="stat-number">12</strong><span className="stat-label">truyện được chọn</span></div>
              <div className="h-8 w-px bg-ink/12" />
              <div><strong className="stat-number">169</strong><span className="stat-label">chương đã mở</span></div>
              <div className="h-8 w-px bg-ink/12" />
              <div><strong className="stat-number">2</strong><span className="stat-label">ngôn ngữ</span></div>
            </div>
          </div>
          <div className="hero-image-frame">
            <img src="/manus-storage/editorial-nocturne-reference_d08740c5.jpg" alt="Một cuốn sách mở trên bàn gỗ cùng dải đánh dấu màu san hô" className="hero-image" />
            <div className="hero-image-overlay" />
            <div className="hero-note"><span className="chapter-marker">GHI CHÚ BIÊN TẬP</span><p>“Đọc không cần nhanh. Chỉ cần quay lại.”</p><span className="font-body text-[10px] uppercase tracking-[0.18em] text-paper/55">— Góc Truyện Của Tui</span></div>
            <div className="hero-side-note">A quiet place<br />for loud feelings.</div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper-deep">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 font-body text-xs font-semibold uppercase tracking-[0.14em] text-ink/55"><span className="inline-flex size-7 items-center justify-center rounded-full bg-coral/15 text-coral"><Bookmark className="size-3.5" /></span> Đọc tiếp nơi bạn đã dừng</div>
          <Link href="/library" className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-[0.14em] text-coral hover:text-ink">Mở mục lục <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="section-heading"><div><p className="eyebrow">01 · Đang được mở</p><h2 className="section-title">Những trang đang ấm.</h2></div><Link href="/library?status=ongoing" className="section-link">Xem tất cả <ArrowRight className="size-4" /></Link></div>
        <div className="book-grid mt-9">{featured.map((book) => <BookCard key={book.id} book={book} />)}</div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24">
        <div className="reading-callout">
          <div className="reading-callout-copy"><p className="eyebrow text-coral">02 · Cách chúng ta đọc</p><h2 className="font-display text-4xl leading-[0.98] text-paper sm:text-5xl">Hai ngôn ngữ.<br /><em>Một nhịp kể.</em></h2><p className="mt-5 max-w-md font-body text-sm leading-7 text-paper/65">Mỗi trang được đặt cạnh bản gốc để bạn có thể đọc theo cách mình muốn — chậm, nhanh, hoặc quay lại một câu vừa chạm đúng chỗ.</p><Link href="/read/boyfriend-material/1" className="mt-7 inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-[0.15em] text-coral hover:text-paper">Thử một chương <ArrowRight className="size-4" /></Link></div>
          <div className="reading-callout-art"><span className="callout-line line-one" /><span className="callout-line line-two" /><span className="callout-word">read<br />slowly</span><span className="callout-page">01</span></div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="section-heading"><div><p className="eyebrow">03 · Đã hoàn thành</p><h2 className="section-title">Đọc liền một mạch.</h2></div><Link href="/library?status=completed" className="section-link">Mở kệ hoàn thành <ArrowRight className="size-4" /></Link></div>
          <div className="completed-strip mt-9">{completed.map((book) => <BookCard key={book.id} book={book} compact />)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] overflow-hidden px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="flex items-end justify-between gap-5"><div><p className="eyebrow">04 · Sắp tới</p><h2 className="section-title">Để dành cho mùa sau.</h2></div><Sparkles className="hidden size-7 text-gold sm:block" /></div>
        <div className="upcoming-rail mt-9">{upcoming.map((book) => <Link key={book.id} href={`/book/${book.id}`} className="upcoming-item group"><div className="upcoming-cover"><img src={book.cover} alt={book.coverAlt} /></div><div className="min-w-0"><span className="chapter-marker">{book.statusLabel}</span><h3 className="mt-3 font-display text-2xl leading-none text-ink transition-colors group-hover:text-coral">{book.title}</h3><p className="mt-2 font-body text-xs text-ink/50">{book.localTitle}</p></div><ArrowRight className="ml-auto size-4 text-ink/35 transition-transform group-hover:translate-x-1 group-hover:text-coral" /></Link>)}</div>
      </section>
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 pb-12 font-body text-[10px] font-bold uppercase tracking-[0.18em] text-ink/32 sm:px-8 lg:px-12"><Clock3 className="size-3.5" /> Kệ sách được cập nhật thủ công · không có quảng cáo chen ngang</div>
    </div>
  );
}
