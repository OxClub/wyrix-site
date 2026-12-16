import crypto from "node:crypto";
import books from "./books-data.json";

export const env = (k, d = "") => process.env[k] || d;
export const json = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});
export const getBook = (slug) => (Object.prototype.hasOwnProperty.call(books, slug) ? books[slug] : null);

const base = () =>
  env("CASHFREE_ENV", "sandbox") === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
export const mode = () => (env("CASHFREE_ENV", "sandbox") === "production" ? "production" : "sandbox");

export async function cashfree(path, options = {}) {
  const res = await fetch(base() + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-client-id": env("CASHFREE_APP_ID"),
      "x-client-secret": env("CASHFREE_SECRET"),
      "x-api-version": env("CASHFREE_API_VERSION", "2025-01-01"),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const b64u = (b) => Buffer.from(b).toString("base64url");
const sign = (payload) => crypto.createHmac("sha256", env("DOWNLOAD_SECRET")).update(payload).digest("base64url");

export function makeToken(orderId, slug, fmt, ttlSec = 86400) {
  const payload = b64u(JSON.stringify({ o: orderId, s: slug, f: fmt, e: Math.floor(Date.now() / 1000) + ttlSec }));
  return payload + "." + sign(payload);
}
export function readToken(token = "") {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const good = sign(payload);
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(payload, "base64url").toString());
    return p.e > Date.now() / 1000 ? p : null;
  } catch { return null; }
}
export const bookFromOrder = (order) => order?.order_tags?.book || order?.order_note || "";

export const withCors = (fn) => async (event, ctx) => {
  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || "";
  const allowed = [env("SITE_URL", "https://wyrix.in"), "https://wyrix.in", "https://www.wyrix.in"];
  const h = allowed.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, Vary: "Origin", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }
    : {};
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: h, body: "" };
  const r = await fn(event, ctx);
  return { ...r, headers: { ...(r.headers || {}), ...h } };
};
