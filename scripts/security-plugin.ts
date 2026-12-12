import { createDecipheriv } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/**
 * No inline/remote script, no plugins, no foreign embeds, and data can only be sent to this site and
 * the vault key service. (`wasm-unsafe-eval` is needed by the PDF engine; styles stay inline because
 * Tailwind/React set style attributes.)
 */
function policy(keyUrl: string | undefined): string {
  const key = keyUrl ? ` ${new URL(keyUrl).origin}` : "";
  return [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self' blob: data:${key}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

interface SecretFile {
  id: string;
  key: string;
}

/** Per-file keys from the vault plaintext, if this build has it. */
function secretFiles(): SecretFile[] {
  const data =
    process.env.VAULT_DATA ||
    (existsSync("private/vault.json") ? readFileSync("private/vault.json", "utf8") : "");
  if (!data) return [];
  const vault = JSON.parse(data) as {
    signature?: SecretFile;
    sections: { items: { files?: SecretFile[] }[] }[];
  };
  const files = vault.sections.flatMap((s) => s.items.flatMap((i) => i.files ?? []));
  return vault.signature ? [...files, vault.signature] : files;
}

/** Values that must never appear in anything published. */
function secrets(files: SecretFile[]): string[] {
  const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8").trim() : "");
  return [
    process.env.VAULT_PASSWORD || read("private/vault-password.txt"),
    process.env.VAULT_PEPPER || read("private/vault-pepper.txt"),
    ...files.map((f) => f.key),
  ].filter((s) => s.length >= 8);
}

const opens = (blob: Buffer, key: string): boolean => {
  try {
    const d = createDecipheriv("aes-256-gcm", Buffer.from(key, "base64"), blob.subarray(0, 12));
    d.setAuthTag(blob.subarray(-16));
    d.update(blob.subarray(12, -16));
    d.final();
    return true;
  } catch {
    return false;
  }
};

/** Headers of the formats a scan could be saved as before encryption: PNG, JPEG, PDF, ZIP, GIF. */
const PLAIN = ["89504e47", "ffd8ff", "25504446", "504b0304", "47494638"];

export function security(): Plugin {
  let keyUrl: string | undefined;
  let outDir = "dist";
  let publicDir = "public";
  return {
    name: "portfolio-security",
    apply: "build",
    configResolved(config) {
      keyUrl = config.env.VITE_VAULT_KEY_URL;
      outDir = path.resolve(config.root, config.build.outDir);
      publicDir = config.publicDir;
    },
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: { "http-equiv": "Content-Security-Policy", content: policy(keyUrl) },
          injectTo: "head-prepend",
        },
      ];
    },
    // stop before anything is written if a vault file is not really encrypted
    buildStart() {
      const dir = path.join(publicDir, "vault");
      if (!existsSync(dir)) return;
      const keys = new Map(secretFiles().map((f) => [`${f.id}.bin`, f.key]));
      for (const name of readdirSync(dir)) {
        const blob = readFileSync(path.join(dir, name));
        const head = blob.subarray(0, 4).toString("hex");
        if (!name.endsWith(".bin") || PLAIN.some((magic) => head.startsWith(magic)))
          this.error(`security: public/vault/${name} is not an encrypted file`);
        const key = keys.get(name);
        if (keys.size && !(key && opens(blob, key)))
          this.warn(`security: public/vault/${name} does not match any key in the vault data`);
      }
    },
    // last check on the finished output: no passwords or keys, no source maps
    closeBundle() {
      if (!existsSync(outDir)) return;
      const needles = secrets(secretFiles());
      for (const entry of readdirSync(outDir, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const file = path.join(entry.parentPath, entry.name);
        if (file.endsWith(".map")) this.error(`security: source map in output: ${file}`);
        const content = readFileSync(file);
        if (needles.some((s) => content.includes(s)))
          this.error(`security: a password or key is readable in ${file}`);
      }
    },
  };
}
