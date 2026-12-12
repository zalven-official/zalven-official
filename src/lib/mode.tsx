import { BookOpen, Code2 } from "lucide-react";
import { createContext, Fragment, type ReactNode, useContext, useEffect, useState } from "react";

export type Mode = "developer" | "researcher";

const KEY = "portfolio-mode";

const read = (): Mode => {
  try {
    return localStorage.getItem(KEY) === "researcher" ? "researcher" : "developer";
  } catch {
    return "developer";
  }
};

/** True when the visitor asked for less motion (OS setting) or picked the researcher mode. */
export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.documentElement.dataset.mode === "researcher";

const ModeContext = createContext<{ mode: Mode; setMode: (m: Mode) => void }>({
  mode: "developer",
  setMode: () => {},
});

export const useMode = () => useContext(ModeContext);

/**
 * Developer = the full colourful site. Researcher = black and white with the motion removed.
 * The mode lives on <html data-mode> (CSS does the colour work) and the page is re-mounted on a
 * change so every canvas/animation re-reads it.
 */
export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>(() => {
    const m = read();
    document.documentElement.dataset.mode = m;
    return m;
  });

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  const setMode = (m: Mode) => {
    try {
      localStorage.setItem(KEY, m);
    } catch {
      /* private mode: the choice just won't persist */
    }
    document.documentElement.dataset.mode = m;
    setModeState(m);
  };

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      <Fragment key={mode}>{children}</Fragment>
    </ModeContext.Provider>
  );
}

const OPTIONS = [
  ["developer", "Developer", Code2],
  ["researcher", "Researcher", BookOpen],
] as const;

/** Fixed two-way switch in the top-right corner. */
export function ModeToggle() {
  const { mode, setMode } = useMode();
  return (
    <fieldset className="fixed right-3 bottom-3 z-50 m-0 flex min-w-0 rounded-full border border-border bg-background/70 p-0.5 text-xs shadow-lg shadow-black/30 backdrop-blur-md sm:top-3 sm:bottom-auto">
      <legend className="sr-only">Reading mode</legend>
      {OPTIONS.map(([id, label, Icon]) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          aria-label={`${label} mode`}
          title={`${label} mode`}
          onClick={() => setMode(id)}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition-colors ${
            mode === id ? "bg-wave text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Icon aria-hidden className="size-4" />
          <span className="max-sm:hidden">{label}</span>
        </button>
      ))}
    </fieldset>
  );
}
