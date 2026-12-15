import { env, readToken, getBook } from "./_lib.mjs";

export const handler = async (event) => {
  const t = readToken((event.queryStringParameters || {}).t);
  const book = t && getBook(t.s);
  if (!t || !book || !book.formats.includes(t.f)) return { statusCode: 403, body: "This download link is invalid or has expired. Open your purchase page again to get a new one." };
  const path = `${t.f}/${t.s}.${t.f}`;
  const r = await fetch(`https://api.github.com/repos/${env("BOOKS_REPO")}/contents/${path}`, {
    headers: { Authorization: `Bearer ${env("GITHUB_TOKEN")}`, Accept: "application/vnd.github+json", "User-Agent": "wyrix-books", "X-GitHub-Api-Version": "2022-11-28" },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.download_url) { console.error("GitHub fetch failed", r.status, path); return { statusCode: 502, body: "Could not fetch the file right now. Please try again in a minute." }; }
  return { statusCode: 302, headers: { Location: j.download_url, "Cache-Control": "no-store" }, body: "" };
};
