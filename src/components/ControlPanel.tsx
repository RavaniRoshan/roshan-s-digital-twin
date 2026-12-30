import { useEffect, useRef, useState } from "react";
import { Moon, SlidersHorizontal, Sun, X } from "lucide-react";
import { ACCENTS, usePrefs, type Accent } from "@/hooks/usePrefs";
import { cn } from "@/lib/utils";

const SWATCHES: Record<Accent, { dark: string; light: string }> = {
  sky: { dark: "hsl(199 80% 64%)", light: "hsl(205 78% 30%)" },
  oxblood: { dark: "hsl(12 78% 66%)", light: "hsl(8 72% 38%)" },
  ultramarine: { dark: "hsl(228 80% 72%)", light: "hsl(232 72% 40%)" },
};

export function ControlPanel() {
  const { theme, accent, setTheme, setAccent } = usePrefs();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="display-controls-panel"
        onClick={() => setOpen((v) => !v)}
        className="flat fixed top-5 right-4 z-50 inline-flex size-8 cursor-pointer items-center justify-center bg-background/90 text-foreground backdrop-blur-[2px] transition-colors hover:border-chroma/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chroma lg:top-7 lg:right-6"
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        <span className="sr-only">Display controls</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px]"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <div
        id="display-controls-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="display-panel-title"
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-76 max-w-[calc(100vw-2rem)] flex-col border-l bg-popover p-6 text-popover-foreground shadow-xl transition-[transform,visibility] duration-200 focus:outline-none",
          open ? "visible translate-x-0" : "invisible translate-x-full pointer-events-none",
        )}
      >
        <div className="mb-6 flex items-center justify-between border-b pb-3">
          <h2 id="display-panel-title" className="text-sm font-semibold">
            display
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close display controls"
            className="flat inline-flex size-7 cursor-pointer items-center justify-center text-foreground transition-colors hover:border-chroma/50"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto">
          <div>
            <p className="mono mb-2 text-xs tracking-[0.14em] o-3 uppercase">theme</p>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={theme === "dark"}
                aria-label="Toggle dark mode"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="flat relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full px-1 transition-colors hover:border-chroma/50"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block size-4.5 rounded-full bg-chroma transition-transform duration-200",
                    theme === "dark" ? "translate-x-6" : "translate-x-0",
                  )}
                />
              </button>
              <span className="mono flex items-center gap-1.5 text-xs o-2">
                {theme === "dark" ? (
                  <Moon className="size-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="size-3.5" aria-hidden="true" />
                )}
                {theme}
              </span>
            </div>
          </div>

          <div>
            <p className="mono mb-2 text-xs tracking-[0.14em] o-3 uppercase">accent</p>
            <div className="grid grid-cols-3 gap-1.5">
              {ACCENTS.map((a) => {
                const selected = accent === a.id;
                const swatch = SWATCHES[a.id][theme];
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAccent(a.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flat flex cursor-pointer flex-col items-center gap-1.5 px-1 py-2 transition-colors",
                      selected ? "border-chroma/70 o-1" : "o-3 hover:o-2",
                    )}
                  >
                    <span
                      className="size-4 rounded-full"
                      style={{ background: swatch }}
                      aria-hidden="true"
                    />
                    <span className="mono text-[0.625rem] tracking-wide">{a.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs o-3">
              {ACCENTS.find((a) => a.id === accent)?.note} · accent changes without shifting neutrals
            </p>
          </div>

          <div>
            <p className="mono mb-2 text-xs tracking-[0.14em] o-3 uppercase">column</p>
            <p className="text-xs o-2">
              640px, locked centred. The hard edge on both sides is the layout, not a setting.
            </p>
          </div>

          <div>
            <p className="mono mb-2 text-xs tracking-[0.14em] o-3 uppercase">system</p>
            <dl className="space-y-1.5 text-xs">
              {[
                ["shell", "react 19 + css"],
                ["column", "640px / centred"],
                ["routes", "/ · /work · /writing · /s/:slug"],
                ["agent", "llms.txt"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="o-3">{k}</dt>
                  <dd className="mono o-2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
