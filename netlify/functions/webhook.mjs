import crypto from "node:crypto";
import { env, getBook, bookFromOrder } from "./_lib.mjs";

export const handler = async (event) => {
  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : event.body || "";
  const ts = event.headers["x-webhook-timestamp"], sig = event.headers["x-webhook-signature"];
  if (!ts || !sig) return { statusCode: 400, body: "missing signature" };
  const expected = crypto.createHmac("sha256", env("CASHFREE_SECRET")).update(ts + raw).digest("base64");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { statusCode: 401, body: "bad signature" };
  let p; try { p = JSON.parse(raw); } catch { return { statusCode: 400, body: "bad json" }; }
  if (p.type === "PAYMENT_SUCCESS_WEBHOOK" && env("RESEND_API_KEY")) {
    const orderId = p.data?.order?.order_id, to = p.data?.customer_details?.customer_email;
    const book = getBook(bookFromOrder(p.data?.order) || p.data?.order?.order_note || "");
    if (orderId && to) {
      const link = `${env("SITE_URL", "https://wyrix.in")}/books/thank-you/?order_id=${encodeURIComponent(orderId)}`;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env("MAIL_FROM", "WYRIX <books@wyrix.in>"), to, subject: `Your book: ${book ? book.title : "WYRIX"}`, html: `<p>Thank you for your purchase.</p><p><a href="${link}">Open your download page</a></p><p>You can return to this link any time to download again.</p>` }),
      }).catch((e) => console.error("mail failed", e));
    }
  }
  return { statusCode: 200, body: "ok" };
};
