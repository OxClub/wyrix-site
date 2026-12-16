import crypto from "node:crypto";
import { withCors, env, json, getBook, cashfree, mode } from "./_lib.mjs";

const run = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  let b;
  try { b = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Bad request" }); }
  const book = getBook(String(b.slug || ""));
  if (!book || !book.available) return json(404, { error: "This book is not available" });
  const name = String(b.name || "").trim().slice(0, 80);
  const email = String(b.email || "").trim().slice(0, 120);
  const phone = String(b.phone || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !/^[6-9]\d{9}$/.test(phone)) return json(400, { error: "Please check your name, email and mobile number" });

  const orderId = "WX" + Date.now() + crypto.randomBytes(3).toString("hex");
  const site = env("SITE_URL", "https://wyrix.in");
  const r = await cashfree("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: orderId,
      order_amount: Number(book.price.toFixed(2)),          // price comes from the server, never from the browser
      order_currency: "INR",
      customer_details: { customer_id: "c" + crypto.createHash("sha1").update(email.toLowerCase()).digest("hex").slice(0, 20), customer_name: name, customer_email: email, customer_phone: phone },
      order_meta: { return_url: `${site}/books/thank-you/?order_id={order_id}`, notify_url: `${env("API_URL", "https://api.wyrix.in")}/api/webhook` },
      order_note: String(b.slug),
      order_tags: { book: String(b.slug) },
    }),
  });
  if (!r.ok || !r.data.payment_session_id) {
    console.error("Cashfree create order failed", r.status, JSON.stringify(r.data));
    return json(502, { error: "Could not start the payment. Please try again." });
  }
  return json(200, { order_id: orderId, payment_session_id: r.data.payment_session_id, mode: mode() });
};

export const handler = withCors(run);
