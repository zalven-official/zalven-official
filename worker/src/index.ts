/**
 * Vault key service. The published vault.enc.json is encrypted with HMAC(VAULT_PEPPER, PBKDF2(password)),
 * so it cannot be guessed offline: every guess has to come through here and is rate limited.
 * The service never sees the password and does not know whether a guess was right.
 */

const WINDOW_MS = 60_000;
/** attempts per window from one address */
const PER_CLIENT = 3;
/** attempts per window from everyone, so rotating IP addresses does not help */
const GLOBAL = 20;

interface Storage {
  get<T>(key: string): Promise<T | undefined>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<unknown>;
  list<T>(): Promise<Map<string, T>>;
  getAlarm(): Promise<number | null>;
  setAlarm(time: number): Promise<void>;
}

export interface Env {
  VAULT_PEPPER: string;
  ALLOWED_ORIGINS: string;
  LIMITER: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(url: string): Promise<Response> };
  };
}

interface Limit {
  allowed: boolean;
  remaining: number;
  /** seconds until another attempt is allowed, 0 if one is allowed now */
  retryAfter: number;
}

/**
 * One Durable Object holds every counter. It is single threaded, so parallel requests cannot
 * slip past the limit, and its storage survives reloads, restarts and redeploys.
 */
export class Limiter {
  storage: Storage;

  constructor(state: { storage: Storage }) {
    this.storage = state.storage;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const client = `ip:${url.searchParams.get("client")}`;
    const consume = url.pathname === "/consume";
    const now = Date.now();
    const recent = async (key: string) =>
      ((await this.storage.get<number[]>(key)) ?? []).filter((t) => t > now - WINDOW_MS);

    const mine = await recent(client);
    const all = await recent("global");
    const allowed = mine.length < PER_CLIENT && all.length < GLOBAL;

    // blocked attempts are not recorded, so hammering does not extend the lockout
    if (consume && allowed) {
      mine.push(now);
      all.push(now);
      await this.storage.put(client, mine);
      await this.storage.put("global", all);
      if ((await this.storage.getAlarm()) === null) await this.storage.setAlarm(now + WINDOW_MS);
    }

    const waitFor = (hits: number[], max: number) =>
      hits.length < max ? 0 : Math.ceil((hits[hits.length - max] + WINDOW_MS - now) / 1000);

    return Response.json({
      allowed: consume ? allowed : true,
      remaining: Math.max(0, Math.min(PER_CLIENT - mine.length, GLOBAL - all.length)),
      retryAfter: Math.max(waitFor(mine, PER_CLIENT), waitFor(all, GLOBAL)),
    } satisfies Limit);
  }

  /** Removes expired counters so addresses are not kept longer than needed. */
  async alarm(): Promise<void> {
    const now = Date.now();
    let left = false;
    for (const [key, hits] of await this.storage.list<number[]>()) {
      if (hits.some((t) => t > now - WINDOW_MS)) left = true;
      else await this.storage.delete(key);
    }
    if (left) await this.storage.setAlarm(now + WINDOW_MS);
  }
}

/** IPv6 users get a whole /64, so the limit applies to the /64 and not to one address. */
function clientId(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0");
  return [...left, ...(tail === undefined ? [] : zeros), ...right].slice(0, 4).join(":");
}

const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** The password-derived value sent by the browser: exactly 32 bytes of base64. */
async function readProof(request: Request): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    const text = await request.text();
    if (text.length > 100) return null;
    const bytes = fromB64((JSON.parse(text) as { proof: string }).proof);
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("origin") ?? "";
    // checked before counting, so another website cannot use up your attempts from your browser
    if (!env.ALLOWED_ORIGINS.split(",").includes(origin))
      return new Response("forbidden", { status: 403 });

    const headers = {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, POST",
      "access-control-allow-headers": "content-type",
      "cache-control": "no-store",
      vary: "origin",
    };
    const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const path = new URL(request.url).pathname;
    const unlocking = request.method === "POST" && path === "/unlock";
    if (!unlocking && !(request.method === "GET" && path === "/status"))
      return reply({ error: "not found" }, 404);

    // fail closed: without a strong secret nothing is handed out
    if (!env.VAULT_PEPPER || env.VAULT_PEPPER.length < 32)
      return reply({ error: "not configured" }, 500);

    const proof = unlocking ? await readProof(request) : null;
    if (unlocking && !proof) return reply({ error: "bad request" }, 400);

    // set by Cloudflare, a client cannot fake it
    const client = encodeURIComponent(clientId(request.headers.get("cf-connecting-ip") ?? "local"));
    const limiter = env.LIMITER.get(env.LIMITER.idFromName("global"));
    const res = await limiter.fetch(
      `https://limiter/${unlocking ? "consume" : "peek"}?client=${client}`,
    );
    const { allowed, remaining, retryAfter } = (await res.json()) as Limit;

    if (!allowed) return reply({ remaining: 0, retryAfter }, 429);
    if (!proof) return reply({ remaining, retryAfter });

    const pepper = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(env.VAULT_PEPPER),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const key = new Uint8Array(await crypto.subtle.sign("HMAC", pepper, proof));
    return reply({ key: btoa(String.fromCharCode(...key)), remaining, retryAfter });
  },
};
