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

/** Fetches the encrypted blob and decrypts it in the browser. Throws on a wrong password. */
export async function unlock(password: string): Promise<VaultData> {
  const res = await fetch(`${import.meta.env.BASE_URL}vault.enc.json`, { cache: "no-store" });
  if (!res.ok) throw new Error("unavailable");
  const { iter, salt, iv, ct } = await res.json();
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: b64(salt), iterations: iter, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(ct));
  return JSON.parse(new TextDecoder().decode(plain)) as VaultData;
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
