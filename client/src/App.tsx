// Editorial Nocturne app shell: client-side routes mirror the source repository's reading flows.
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import SiteShell from "./components/SiteShell";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const Library = lazy(() => import("./pages/Library"));
const BookDetail = lazy(() => import("./pages/BookDetail"));
const Reader = lazy(() => import("./pages/Reader"));
function Router() {
  // make sure to consider if you need authentication for certain routes
  return <Suspense fallback={<div className="flex min-h-[62vh] flex-col items-center justify-center text-center"><span className="chapter-marker">MỞ TRANG</span><p className="mt-3 font-display text-3xl text-ink">Đang lật mục lục...</p></div>}><Switch><Route path="/" component={Home} /><Route path="/library" component={Library} /><Route path="/book/:bookId" component={BookDetail} /><Route path="/read/:bookId/:chapterNumber" component={Reader} /><Route component={NotFound} /></Switch></Suspense>;
}

export default function App() {
  return <ErrorBoundary><SiteShell><Router /></SiteShell></ErrorBoundary>;
}
