import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { SystemPage } from "@/pages/SystemPage";
import { PrefsProvider } from "@/hooks/usePrefs";
import { Seo } from "@/components/Seo";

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
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s/:slug" element={<SystemPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PrefsProvider>
  );
}
