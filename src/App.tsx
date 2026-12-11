import { Suspense, lazy, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { PrefsProvider } from "@/hooks/usePrefs";
import { Seo } from "@/components/Seo";

// Every page is its own chunk: a reader who lands on a case page from a
// search result should not also download the home page's table, demos and
// docks (and vice versa). The boot screen covers the extra fetch on home.
const Home = lazy(() => import("@/pages/Home").then((m) => ({ default: m.Home })));
const SystemPage = lazy(() =>
  import("@/pages/SystemPage").then((m) => ({ default: m.SystemPage })),
);
const NotFound = lazy(() => import("@/pages/NotFound").then((m) => ({ default: m.NotFound })));

export default function App() {
  // The boot screen in index.html is the only thing painted before this bundle
  // runs. Hand control back once the first commit is in the DOM; the helper is
  // idempotent, and StrictMode's second mount is ignored.
  useEffect(() => {
    window.__bootDone?.();
  }, []);

  return (
    <PrefsProvider>
      <Seo />
      <Suspense fallback={<div aria-hidden className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/s/:slug" element={<SystemPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </PrefsProvider>
  );
}
