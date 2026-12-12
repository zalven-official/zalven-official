import { useEffect, useRef, useState } from "react";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
const WORD = "curse";

const gives = [
  ["Relentless creativity", "I generate ideas others wouldn't imagine."],
  ["Progress", "I'm not stuck; I'm always pushing forward."],
  ["Adaptability", "I can pivot fast, survive change, even thrive in chaos."],
];
const costs = [
  ["Burnout", "Constant reinvention means I rarely rest."],
  ["Imposter syndrome", "I may never feel “finished”, no matter what I've achieved."],
  ["Stalled releases", "I can keep perfecting instead of shipping."],
];

/**
 * A hidden easter egg. Click the name "Zalven" (hero or footer), type "curse", or enter the Konami code.
 * Intentionally kept out of the SEO data, llms.txt and the résumé.
 */
export function Curse() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let typed = "";
    let konami = 0;

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      typed = (typed + k).slice(-WORD.length);
      konami = k === KONAMI[konami] ? konami + 1 : k === KONAMI[0] ? 1 : 0;
      if (typed === WORD || konami === KONAMI.length) {
        typed = "";
        konami = 0;
        setOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-curse]")) setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!open || !d) return;
    if (!d.open) d.showModal();
    const onBackdrop = (e: MouseEvent) => e.target === d && d.close();
    d.addEventListener("click", onBackdrop);
    return () => d.removeEventListener("click", onBackdrop);
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="curse-title"
      onClose={() => setOpen(false)}
      className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-md border border-border bg-background p-0 text-foreground shadow-2xl shadow-black/60 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          You found a hidden page
        </p>
        <h2 id="curse-title" className="mt-2 font-display text-3xl sm:text-4xl">
          My curse: Endless Reinvention
        </h2>
        <p className="mt-3 text-link">I'm never satisfied with “done.”</p>
        <p className="mt-4 text-sm leading-relaxed text-foreground/85">
          I'm always chasing a better version of my work. I build something, immediately see how it
          could be better, then tear it down, rebuild it or start fresh. It's both my fuel and my
          fire.
        </p>

        <h3 className="mt-5 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          What it gives me
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {gives.map(([a, b]) => (
            <li key={a}>
              <strong>{a}</strong> <span className="text-foreground/80">· {b}</span>
            </li>
          ))}
        </ul>

        <h3 className="mt-5 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          What it costs
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {costs.map(([a, b]) => (
            <li key={a}>
              <strong>{a}</strong> <span className="text-foreground/80">· {b}</span>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-sm leading-relaxed text-foreground/85">
          The trick is knowing when to let go, when to say “this is enough for now”, and when to
          channel it into focused sprints instead of endless loops. Cursed with vision, but that can
          be a blessing if I learn how to wield it.
        </p>

        <button
          type="button"
          autoFocus
          onClick={() => dialog.current?.close()}
          className="mt-6 rounded-md border border-border px-5 py-2 text-sm font-medium transition-colors hover:border-wave-light hover:bg-wave/50"
        >
          Close
        </button>
      </div>
    </dialog>
  );
}
