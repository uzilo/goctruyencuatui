// Editorial Nocturne fallback: every page keeps an escape route back to the shelf.
import { ArrowLeft, SearchX } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return <div className="empty-page"><SearchX className="size-9 text-coral/70" /><p className="eyebrow mt-5">Trang 404 · mục lục lệch nhịp</p><h1 className="mt-3 font-display text-5xl text-ink">Trang này chưa được viết.</h1><p className="mt-4 max-w-md text-center font-body text-sm leading-7 text-ink/55">Có thể bạn đã đi theo một dấu gấp góc cũ. Hãy quay lại kệ sách, nơi mọi đường đọc đều bắt đầu lại được.</p><Link href="/" className="primary-button mt-7"><ArrowLeft className="size-4" /> Về trang chủ</Link></div>;
}
