// Editorial Nocturne app shell: client-side routes mirror the source repository's reading flows.
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import SiteShell from "./components/SiteShell";
import Home from "./pages/Home";
import Library from "./pages/Library";
import BookDetail from "./pages/BookDetail";
import Reader from "./pages/Reader";
import NotFound from "./pages/NotFound";

function Router() {
  return <Switch><Route path="/" component={Home} /><Route path="/library" component={Library} /><Route path="/book/:bookId" component={BookDetail} /><Route path="/read/:bookId/:chapterNumber" component={Reader} /><Route component={NotFound} /></Switch>;
}

export default function App() {
  return <ErrorBoundary><SiteShell><Router /></SiteShell></ErrorBoundary>;
}
