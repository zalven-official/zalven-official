import { createCipheriv, createHmac, pbkdf2Sync, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Must match src/lib/vault.ts. */
const ITERATIONS = 1_000_000;

function plaintext(): string | null {
  if (process.env.VAULT_DATA) return process.env.VAULT_DATA;
  return existsSync("private/vault.json") ? readFileSync("private/vault.json", "utf8") : null;
}

function password(): string | null {
  if (process.env.VAULT_PASSWORD) return process.env.VAULT_PASSWORD;
  return existsSync("private/vault-password.txt")
    ? readFileSync("private/vault-password.txt", "utf8").trim()
    : null;
}

/** Secret shared with the key service (worker/). Never published. */
function pepper(): string | null {
  if (process.env.VAULT_PEPPER) return process.env.VAULT_PEPPER;
  return existsSync("private/vault-pepper.txt")
    ? readFileSync("private/vault-pepper.txt", "utf8").trim()
    : null;
}

/**
 * AES-256-GCM, key from PBKDF2-SHA256. With a key service the key is also HMACed with the pepper,
 * so the published file cannot be guessed offline at all.
 */
function encrypt(keyUrl: string | undefined): string | null {
  const data = plaintext();
  const pass = password();
  if (!data || !pass) return null;
  JSON.parse(data); // fail the build on malformed data
  const secret = pepper();
  // one without the other would publish a vault that is unprotected or can never be opened
  if (Boolean(secret) !== Boolean(keyUrl))
    throw new Error("vault: set both VAULT_PEPPER and VITE_VAULT_KEY_URL, or neither");
  if (secret && secret.length < 32) throw new Error("vault: VAULT_PEPPER is too short");
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  let key = pbkdf2Sync(pass, salt, ITERATIONS, 32, "sha256");
  if (secret) key = createHmac("sha256", secret).update(key).digest();
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(data, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return JSON.stringify({
    v: secret ? 2 : 1,
    iter: ITERATIONS,
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    ct: ct.toString("base64"),
  });
}

/** Emits vault.enc.json (encrypted) at build time; the plaintext never enters the bundle or git. */
export function vault(): Plugin {
  let keyUrl: string | undefined;
  return {
    name: "portfolio-vault",
    configResolved(config) {
      keyUrl = config.env.VITE_VAULT_KEY_URL;
    },
    generateBundle() {
      const out = encrypt(keyUrl);
      if (out && !keyUrl)
        this.warn("vault: no key service — password guesses are NOT rate limited");
      if (out) this.emitFile({ type: "asset", fileName: "vault.enc.json", source: out });
      else this.warn("vault: VAULT_DATA/VAULT_PASSWORD not set — secret page will be empty");
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/vault.enc.json") return next();
        const out = encrypt(keyUrl);
        if (!out) {
          res.statusCode = 404;
          return res.end();
        }
        res.setHeader("content-type", "application/json");
        res.end(out);
      });
    },
  };
}
