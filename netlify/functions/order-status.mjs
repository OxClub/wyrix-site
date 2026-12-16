import { withCors, json, getBook, cashfree, makeToken, bookFromOrder } from "./_lib.mjs";

const run = async (event) => {
  const id = (event.queryStringParameters || {}).order_id || "";
  if (!/^[A-Za-z0-9_-]{6,60}$/.test(id)) return json(400, { error: "Bad order id" });
  const r = await cashfree("/orders/" + encodeURIComponent(id));
  if (!r.ok) return json(404, { status: "UNKNOWN" });
  const status = r.data.order_status;                      // PAID / ACTIVE / EXPIRED ...
  if (status !== "PAID") return json(200, { status: status === "EXPIRED" || status === "TERMINATED" ? "FAILED" : "PENDING" });
  const slug = bookFromOrder(r.data);
  const book = getBook(slug);
  if (!book) return json(200, { status: "PAID", title: "Your book", links: [] });
  const links = book.formats.map((f) => ({ label: f.toUpperCase(), url: "/api/download?t=" + makeToken(id, slug, f) }));
  return json(200, { status: "PAID", title: book.title, links });
};

export const handler = withCors(run);
