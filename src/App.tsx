import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { PrefsProvider } from "@/hooks/usePrefs";
import { Seo } from "@/components/Seo";

const Home = lazy(() => import("@/pages/Home").then((m) => ({ default: m.Home })));
const Work = lazy(() => import("@/pages/Work").then((m) => ({ default: m.Work })));
const Writing = lazy(() => import("@/pages/Writing").then((m) => ({ default: m.Writing })));
const SystemPage = lazy(() =>
  import("@/pages/SystemPage").then((m) => ({ default: m.SystemPage })),
);
const NotFound = lazy(() => import("@/pages/NotFound").then((m) => ({ default: m.NotFound })));

function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const id = hash.slice(1);
    let cancelled = false;
    let tries = 0;

    const attempt = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
      if (++tries < 24) {
        window.setTimeout(() => window.requestAnimationFrame(attempt), 25);
      }
    };

    attempt();
    return () => {
      cancelled = true;
    };
  }, [pathname, hash]);

  return null;
}

export default function App() {
  useEffect(() => {
    window.__bootDone?.();
  }, []);

  return (
    <PrefsProvider>
      <Seo />
      <ScrollHandler />
      <Suspense fallback={<div aria-hidden className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/s/:slug" element={<SystemPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </PrefsProvider>
  );
}
