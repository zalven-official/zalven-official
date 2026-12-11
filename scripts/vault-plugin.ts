import { createCipheriv, pbkdf2Sync, randomBytes } from "node:crypto";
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

/** AES-256-GCM, key from PBKDF2-SHA256. Output is safe to publish: it is useless without the password. */
function encrypt(): string | null {
  const data = plaintext();
  const pass = password();
  if (!data || !pass) return null;
  JSON.parse(data); // fail the build on malformed data
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(pass, salt, ITERATIONS, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(data, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return JSON.stringify({
    v: 1,
    iter: ITERATIONS,
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    ct: ct.toString("base64"),
  });
}

/** Emits vault.enc.json (encrypted) at build time; the plaintext never enters the bundle or git. */
export function vault(): Plugin {
  return {
    name: "portfolio-vault",
    generateBundle() {
      const out = encrypt();
      if (out) this.emitFile({ type: "asset", fileName: "vault.enc.json", source: out });
      else this.warn("vault: VAULT_DATA/VAULT_PASSWORD not set — secret page will be empty");
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/vault.enc.json") return next();
        const out = encrypt();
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
