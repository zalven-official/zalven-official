import { Check, Copy, ExternalLink, Lock, LockOpen, Loader2 } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { type VaultData, unlock } from "@/lib/vault";

const AUTO_LOCK_MS = 5 * 60_000;

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy"
      onClick={() => {
        void navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded-md p-1.5 text-muted-foreground hover:bg-wave/50 hover:text-foreground"
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

/** Hidden page at #/vault. Data is AES-GCM encrypted in the public build; only the password unlocks it. */
export function VaultPage() {
  const [data, setData] = useState<VaultData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Private";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow, noarchive";
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => setData(null), AUTO_LOCK_MS);
    return () => clearTimeout(t);
  }, [data]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("password") as HTMLInputElement;
    setBusy(true);
    setError("");
    try {
      setData(await unlock(input.value));
    } catch (err) {
      setError(
        err instanceof Error && err.message === "unavailable"
          ? "Nothing is published here yet."
          : "Wrong password.",
      );
    } finally {
      input.value = "";
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <main className="grid min-h-svh place-items-center px-6">
        <form
          onSubmit={submit}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-background/60 p-6 backdrop-blur-md"
        >
          <Lock aria-hidden className="size-6 text-muted-foreground" />
          <h1 className="font-display text-2xl">Private</h1>
          <input
            name="password"
            type="password"
            autoComplete="off"
            required
            placeholder="Password"
            aria-label="Password"
            className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 outline-none focus:border-wave-light"
          />
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-wave px-4 py-2 font-medium hover:bg-wave-light/40 disabled:opacity-70"
          >
            {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {busy ? "Unlocking…" : "Unlock"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{data.title}</h1>
          <p className="text-muted-foreground">{data.name}</p>
        </div>
        <button
          type="button"
          onClick={() => setData(null)}
          className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-wave/50"
        >
          <LockOpen aria-hidden className="size-4" /> Lock
        </button>
      </header>
      <div className="space-y-8">
        {data.sections.map((s) => (
          <section key={s.title}>
            <h2 className="mb-3 font-mono text-sm tracking-widest text-primary-foreground/70 uppercase">
              {s.title}
            </h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-background/40">
              {s.items.map((it) => (
                <li key={it.label} className="flex items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{it.label}</p>
                    {it.value && <p className="break-words">{it.value}</p>}
                    {it.note && (
                      <p className="text-sm break-words text-muted-foreground">{it.note}</p>
                    )}
                    {it.links && (
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {it.links.map(([label, url]) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-wave-light underline-offset-4 hover:underline"
                          >
                            {label} <ExternalLink aria-hidden className="size-3" />
                          </a>
                        ))}
                      </p>
                    )}
                  </div>
                  {it.value && <CopyButton text={it.value} />}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
