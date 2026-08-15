import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Razorpay from "razorpay";
import { nanoid } from "nanoid";
import { config } from "./config.js";
import {
  createOrderRecord, getOrder, markOrderVerified, getVerifiedPayment,
  createGift, getGift, incrementGiftView, listGifts
} from "./db.js";
import { themes, THEME_PRICES } from "./themes/index.js";
import { validateGiftInput } from "./validation.js";

const app = express();
const razorpay = new Razorpay({
  key_id: config.razorpayKeyId,
  key_secret: config.razorpayKeySecret
});

app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false
}));
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: "2mb" }));

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many order attempts. Please try again later." }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/create-order", orderLimiter, async (req, res) => {
  try {
    const theme = String(req.body.theme || "");
    if (!THEME_PRICES[theme]) return res.status(400).json({ error: "Invalid theme." });

    const amount = THEME_PRICES[theme];
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `gift_${Date.now()}`,
      notes: { theme },
      payment_capture: 1
    });

    createOrderRecord(order.id, theme, amount);
    res.json({ order_id: order.id, amount, currency: "INR" });
  } catch (error) {
    console.error("create-order:", error);
    res.status(500).json({ error: "Could not create payment order." });
  }
});

app.post("/api/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment verification fields." });
    }

    // IMPORTANT: use the order_id stored on our server, not a client-supplied order id.
    const order = getOrder(razorpay_order_id);
    if (!order) return res.status(400).json({ error: "Unknown payment order." });
    if (order.status === "verified" && order.payment_id === razorpay_payment_id) {
      return res.json({ verified: true });
    }

    const body = `${order.razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac("sha256", config.razorpayKeySecret)
      .update(body)
      .digest("hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "utf8");
    const expectedBuffer = Buffer.from(expected, "utf8");
    if (receivedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)) {
      return res.status(400).json({ error: "Payment signature mismatch." });
    }

    markOrderVerified(order.razorpay_order_id, razorpay_payment_id);
    res.json({ verified: true });
  } catch (error) {
    console.error("verify-payment:", error);
    res.status(500).json({ error: "Could not verify payment." });
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    const paymentId = String(req.body.paymentId || "");
    if (!paymentId) return res.status(400).json({ error: "Missing verified payment ID." });

    const verifiedPayment = getVerifiedPayment(paymentId);
    if (!verifiedPayment) return res.status(403).json({ error: "Payment has not been verified." });

    const input = validateGiftInput(req.body);
    if (input.theme !== verifiedPayment.theme || THEME_PRICES[input.theme] !== verifiedPayment.amount) {
      return res.status(400).json({ error: "Theme/payment mismatch." });
    }

    const id = nanoid(10);
    const template = themes[input.theme];
    const html = template(input);
    const createdAt = new Date().toISOString();

    createGift({ ...input, id, paymentId, createdAt, html });
    res.status(201).json({ id, url: `${config.publicBaseUrl}/gift/${id}` });
  } catch (error) {
    console.error("generate:", error);
    res.status(400).json({ error: error.message || "Could not generate gift." });
  }
});

app.get("/gift/:id", (req, res) => {
  const gift = getGift(req.params.id);
  if (!gift) return res.status(404).send("Gift not found.");
  incrementGiftView(req.params.id);
  res.type("html").send(gift.html);
});

app.get("/admin", (_req, res) => {
  const gifts = listGifts();
  const rows = gifts.map((gift) => `
    <tr>
      <td><a href="/gift/${encodeURIComponent(gift.id)}" target="_blank">${gift.id}</a></td>
      <td>${gift.theme}</td><td>${escapeHtml(gift.recipient_name)}</td>
      <td>${escapeHtml(gift.occasion)}</td><td>${new Date(gift.created_at).toLocaleString()}</td>
      <td>${gift.payment_id}</td><td>${gift.view_count}</td>
    </tr>`).join("");

  res.type("html").send(`<!doctype html><html><head><meta charset="utf-8"><title>GiftForge Admin</title>
  <style>body{font:14px system-ui;margin:30px;background:#f6f6f3;color:#222}table{border-collapse:collapse;width:100%;background:#fff}th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#eee}a{color:#1261a0}</style>
  </head><body><h1>GiftForge Admin</h1><p>TODO: add authentication before real launch.</p>
  <table><thead><tr><th>ID</th><th>Theme</th><th>Recipient</th><th>Occasion</th><th>Date</th><th>Payment</th><th>Views</th></tr></thead>
  <tbody>${rows || "<tr><td colspan='7'>No gifts yet.</td></tr>"}</tbody></table></body></html>`);
});

function escapeHtml(value = "") {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(config.port, () => {
  console.log(`GiftForge API running on http://localhost:${config.port}`);
});
