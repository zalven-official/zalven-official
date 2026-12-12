import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  Copy,
  ExternalLink,
  Lock,
  LockOpen,
  Loader2,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { CountryFlag, VaultIcon } from "@/lib/vault-icons";
import {
  type VaultData,
  type VaultFile,
  type VaultItem,
  type Attempts,
  UnlockError,
  attemptStatus,
  expiryLabel,
  loadFile,
  unlock,
} from "@/lib/vault";

const AUTO_LOCK_MS = 5 * 60_000;

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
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

/** Decrypts one scan in the browser and shows it inline (images) or as an open-PDF button. */
function FileView({ file }: { file: VaultFile }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let revoke = "";
    let dead = false;
    loadFile(file)
      .then((u) => (dead ? URL.revokeObjectURL(u) : setUrl((revoke = u))))
      .catch(() => setFailed(true));
    return () => {
      dead = true;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [file]);

  if (failed) return <p className="text-sm text-red-400">{file.caption}: failed to load</p>;
  if (!url) return <div className="h-40 w-56 animate-pulse rounded-lg bg-wave/30" aria-hidden />;
  return (
    <a href={url} target="_blank" rel="noopener" className="block">
      <img
        src={url}
        alt={file.caption}
        className="max-h-72 max-w-full rounded-lg border border-border object-contain"
      />
      <span className="mt-1 block text-xs text-muted-foreground">{file.caption}</span>
    </a>
  );
}

/** Scannable QR code, drawn on a white tile so any camera can read it. */
function QrCode({ value, label }: { value: string; label: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let dead = false;
    void import("qrcode").then(({ default: QR }) =>
      QR.toDataURL(value, { margin: 2, width: 320, errorCorrectionLevel: "M" }).then(
        (u) => !dead && setSrc(u),
      ),
    );
    return () => {
      dead = true;
    };
  }, [value]);
  return src ? (
    <img src={src} alt={`${label} QR code`} className="size-40 rounded-lg bg-white p-1" />
  ) : (
    <div className="size-40 animate-pulse rounded-lg bg-wave/30" aria-hidden />
  );
}

/** Plain link to the portfolio home (full navigation, so the vault state is dropped). */
function BackLink({ className }: { className?: string }) {
  return (
    <a
      href={import.meta.env.BASE_URL}
      className={`flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground ${className ?? ""}`}
    >
      <ArrowLeft aria-hidden className="size-4" /> Back to portfolio
    </a>
  );
}

/** One entry: "Label — number (expiry)". Entries with files, links or notes open like a dropdown. */
function VaultRow({ item: it }: { item: VaultItem }) {
  const [open, setOpen] = useState(false);
  const expandable = Boolean(it.files?.length || it.links?.length || it.note || it.qr);
  const expiry = it.expiry ? expiryLabel(it.expiry) : "";
  const expired = /expired/i.test(expiry);
  const head = (
    <span className="flex min-w-0 items-start gap-3">
      <VaultIcon name={it.icon} className="mt-0.5 size-5 shrink-0 text-white/80" />
      <span className="min-w-0 break-words">
        <span className="font-medium">{it.label}</span>
        {it.value && (
          <span className="font-mono text-sm text-muted-foreground">
            {" "}
            — {it.flag && <CountryFlag code={it.flag} />} {it.value}
          </span>
        )}
        {expiry && (
          <span className={`text-sm ${expired ? "text-red-400" : "text-emerald-400"}`}>
            {" "}
            · expiry — {expiry}
          </span>
        )}
      </span>
    </span>
  );

  if (!expandable) {
    return (
      <li className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">{head}</div>
        {it.value && <CopyButton text={it.value} />}
      </li>
    );
  }
  return (
    <li>
      <details onToggle={(e) => setOpen(e.currentTarget.open)} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0">{head}</div>
          <span className="flex shrink-0 items-center gap-1">
            {it.value && <CopyButton text={it.value} />}
            <ChevronDown
              aria-hidden
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
            />
          </span>
        </summary>
        <div className="space-y-3 px-4 pb-4">
          {it.note && <p className="text-sm break-words text-muted-foreground">{it.note}</p>}
          {open && it.qr && <QrCode value={it.qr} label={it.label} />}
          {/* scans are only fetched and decrypted once the entry is opened */}
          {open && it.files && (
            <div className="flex flex-wrap gap-3">
              {it.files.map((f) => (
                <FileView key={f.id} file={f} />
              ))}
            </div>
          )}
          {it.links && (
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {it.links.map(([label, url]) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-link underline-offset-4 hover:underline"
                >
                  {label} <ExternalLink aria-hidden className="size-3" />
                </a>
              ))}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

function PdfButton({ data }: { data: VaultData }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  return (
    <button
      type="button"
      disabled={state === "busy"}
      onClick={async () => {
        setState("busy");
        try {
          const { downloadVaultPdf } = await import("@/lib/vault-pdf");
          await downloadVaultPdf(data);
          setState("idle");
        } catch (err) {
          console.error(err);
          setState("error");
        }
      }}
      className="flex items-center gap-2 rounded-full bg-wave px-4 py-2 text-sm hover:bg-wave-light/40 disabled:opacity-70"
    >
      {state === "busy" ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        <Download aria-hidden className="size-4" />
      )}
      {state === "busy" ? "Building…" : state === "error" ? "Failed, retry" : "Download PDF"}
    </button>
  );
}

/** Hidden page at #/vault. Data is AES-GCM encrypted in the public build; only the password unlocks it. */
export function VaultPage() {
  const [data, setData] = useState<VaultData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now);
  const wait = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = data === null;

  function applyAttempts({ remaining, retryAfter }: Attempts) {
    const time = Date.now();
    setNow(time);
    setLeft(remaining);
    // 0 means not locked: no countdown, so the message and the counter stay on screen
    setLockedUntil(retryAfter > 0 ? time + retryAfter * 1000 : 0);
  }

  // the server remembers attempts, so a reload comes back to the same countdown
  useEffect(() => {
    if (locked) void attemptStatus().then((a) => a && applyAttempts(a));
  }, [locked]);

  useEffect(() => {
    if (!lockedUntil) return;
    const t = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time < lockedUntil) return;
      setLockedUntil(0);
      setLeft(null);
      setError("");
    }, 250);
    return () => clearInterval(t);
  }, [lockedUntil]);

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
    if (busy || wait > 0) return;
    const input = e.currentTarget.elements.namedItem("password") as HTMLInputElement;
    setBusy(true);
    setError("");
    try {
      setData(await unlock(input.value));
    } catch (err) {
      const reason = err instanceof UnlockError ? err.message : "";
      if (err instanceof UnlockError && err.attempts) applyAttempts(err.attempts);
      setError(
        {
          unavailable: "Nothing is published here yet.",
          offline: "Cannot reach the unlock service. Try again later.",
          limited: "Too many attempts.",
          wrong: "Wrong password.",
        }[reason] ?? "Something went wrong.",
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
          {left !== null && (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {wait > 0
                ? "No attempts left."
                : `${left} ${left === 1 ? "attempt" : "attempts"} left this minute.`}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || wait > 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-wave px-4 py-2 font-medium hover:bg-wave-light/40 disabled:opacity-70"
          >
            {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {busy ? "Unlocking…" : wait > 0 ? `Try again in ${wait}s` : "Unlock"}
          </button>
          <BackLink className="justify-center" />
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <BackLink className="mb-3" />
          <h1 className="font-display text-3xl sm:text-4xl">{data.title}</h1>
          <p className="text-muted-foreground">{data.name}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <PdfButton data={data} />
          <button
            type="button"
            onClick={() => setData(null)}
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-wave/50"
          >
            <LockOpen aria-hidden className="size-4" /> Lock
          </button>
        </div>
      </header>
      <div className="space-y-6">
        {data.sections.map((s) => (
          <details key={s.title} open className="group/section">
            <summary className="mb-3 flex cursor-pointer list-none items-center gap-2 font-mono text-sm tracking-widest text-primary-foreground/85 uppercase [&::-webkit-details-marker]:hidden">
              <ChevronDown
                aria-hidden
                className="size-4 transition-transform group-not-open/section:-rotate-90"
              />
              <VaultIcon name={s.icon} className="size-4" />
              <h2>{s.title}</h2>
            </summary>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-background/40">
              {s.items.map((it) => (
                <VaultRow key={it.label} item={it} />
              ))}
            </ul>
          </details>
        ))}
      </div>
    </main>
  );
}
