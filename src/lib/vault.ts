/** Expiry text with "(expired)" appended automatically once its date has passed. */
export function expiryLabel(expiry: string): string {
  if (/expired/i.test(expiry)) return expiry;
  const t = Date.parse(expiry);
  return Number.isNaN(t) || t >= Date.now() ? expiry : `${expiry} (expired)`;
}

export interface VaultFile {
  id: string;
  key: string;
  caption: string;
  mime: string;
}
export interface VaultItem {
  label: string;
  icon?: string;
  /** country code shown as a flag next to the value, e.g. "PH" */
  flag?: string;
  /** shown as a scannable QR code when the entry is opened */
  qr?: string;
  value?: string;
  note?: string;
  /** shown after the number, e.g. "Mar 2030" */
  expiry?: string;
  links?: [string, string][];
  files?: VaultFile[];
}
export interface VaultData {
  title: string;
  name: string;
  signature?: VaultFile;
  sections: { title: string; icon?: string; items: VaultItem[] }[];
}

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));

/** Key service that rate limits password guesses (see worker/). Empty for password-only builds. */
const KEY_URL = (import.meta.env.VITE_VAULT_KEY_URL ?? "").replace(/\/$/, "");

export interface Attempts {
  remaining: number;
  /** seconds until another attempt is allowed */
  retryAfter: number;
}

export class UnlockError extends Error {
  attempts?: Attempts;

  constructor(reason: "unavailable" | "offline" | "limited" | "wrong", attempts?: Attempts) {
    super(reason);
    this.attempts = attempts;
  }
}

/** Attempts left according to the server, so a reload shows the same lockout. Null if unknown. */
export async function attemptStatus(): Promise<Attempts | null> {
  if (!KEY_URL) return null;
  try {
    const res = await fetch(`${KEY_URL}/status`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as Attempts) : null;
  } catch {
    return null;
  }
}

/** Trades the password-derived value for the real key. Counts as one attempt. */
async function serverKey(proof: Uint8Array): Promise<Attempts & { key: string }> {
  const res = await fetch(`${KEY_URL}/unlock`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ proof: toB64(proof) }),
    cache: "no-store",
  }).catch(() => null);
  if (res?.status === 429) throw new UnlockError("limited", (await res.json()) as Attempts);
  if (!res?.ok) throw new UnlockError("offline");
  return (await res.json()) as Attempts & { key: string };
}

/** Fetches the encrypted blob and decrypts it in the browser. Throws UnlockError. */
export async function unlock(password: string): Promise<VaultData> {
  const res = await fetch(`${import.meta.env.BASE_URL}vault.enc.json`, { cache: "no-store" });
  if (!res.ok) throw new UnlockError("unavailable");
  const { v, iter, salt, iv, ct } = await res.json();
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  let raw = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: b64(salt), iterations: iter, hash: "SHA-256" },
      material,
      256,
    ),
  );
  let attempts: Attempts | undefined;
  if (v === 2) {
    const server = await serverKey(raw);
    attempts = { remaining: server.remaining, retryAfter: server.retryAfter };
    raw = b64(server.key);
  }
  try {
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(ct));
    return JSON.parse(new TextDecoder().decode(plain)) as VaultData;
  } catch {
    throw new UnlockError("wrong", attempts);
  }
}

/** Fetches one encrypted scan (iv || ciphertext || tag) and decrypts it with its own key. */
export async function loadBlob(file: VaultFile): Promise<Blob> {
  const res = await fetch(`${import.meta.env.BASE_URL}vault/${file.id}.bin`);
  if (!res.ok) throw new Error("missing");
  const buf = new Uint8Array(await res.arrayBuffer());
  const key = await crypto.subtle.importKey("raw", b64(file.key), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: buf.slice(0, 12) },
    key,
    buf.slice(12),
  );
  return new Blob([plain], { type: file.mime });
}

export async function loadFile(file: VaultFile): Promise<string> {
  return URL.createObjectURL(await loadBlob(file));
}
