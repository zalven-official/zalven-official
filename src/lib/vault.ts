export interface VaultItem {
  label: string;
  value?: string;
  note?: string;
  links?: [string, string][];
}
export interface VaultData {
  title: string;
  name: string;
  sections: { title: string; items: VaultItem[] }[];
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
