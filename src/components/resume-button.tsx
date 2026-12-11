import { AlertTriangle, Download, Loader2 } from "lucide-react";
import { type ReactNode, useState } from "react";

/** Generates the résumé PDF from the site's own data on click (pdf-engine, in the browser). */
export function ResumeButton({ className, children }: { className?: string; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  const onClick = async () => {
    setState("busy");
    try {
      const { downloadResume } = await import("@/lib/resume-pdf");
      await downloadResume();
      setState("idle");
    } catch (err) {
      console.error("Résumé generation failed", err);
      setState("error");
      setTimeout(() => setState("idle"), 3500);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === "busy"}
      aria-live="polite"
      className={`${className ?? ""} disabled:cursor-wait disabled:opacity-80`}
    >
      {state === "busy" ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : state === "error" ? (
        <AlertTriangle aria-hidden className="size-4" />
      ) : (
        <Download aria-hidden className="size-4" />
      )}
      {state === "busy"
        ? "Generating…"
        : state === "error"
          ? "Couldn't generate, try again"
          : children}
    </button>
  );
}
