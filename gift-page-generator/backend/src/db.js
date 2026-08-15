import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { config } from "./config.js";

const dbUrl = config.databaseUrl.startsWith("file:")
  ? config.databaseUrl.replace("file:", "")
  : "./data/gifts.db";

const dbPath = path.resolve(process.cwd(), dbUrl);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    razorpay_order_id TEXT NOT NULL UNIQUE,
    theme TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'created',
    payment_id TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS gifts (
    id TEXT PRIMARY KEY,
    theme TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    occasion TEXT NOT NULL,
    message TEXT NOT NULL,
    photos_json TEXT NOT NULL,
    song_url TEXT,
    created_at TEXT NOT NULL,
    payment_id TEXT NOT NULL UNIQUE,
    view_count INTEGER NOT NULL DEFAULT 0,
    html TEXT NOT NULL
  );
`);

export function createOrderRecord(orderId, theme, amount) {
  db.prepare(`
    INSERT INTO orders (razorpay_order_id, theme, amount, status, created_at)
    VALUES (?, ?, ?, 'created', ?)
  `).run(orderId, theme, amount, new Date().toISOString());
}

export function getOrder(orderId) {
  return db.prepare("SELECT * FROM orders WHERE razorpay_order_id = ?").get(orderId);
}

export function markOrderVerified(orderId, paymentId) {
  db.prepare(`
    UPDATE orders SET status = 'verified', payment_id = ?
    WHERE razorpay_order_id = ?
  `).run(paymentId, orderId);
}

export function getVerifiedPayment(paymentId) {
  return db.prepare(`
    SELECT * FROM orders WHERE payment_id = ? AND status = 'verified'
  `).get(paymentId);
}

export function createGift(gift) {
  db.prepare(`
    INSERT INTO gifts (
      id, theme, recipient_name, sender_name, occasion, message,
      photos_json, song_url, created_at, payment_id, view_count, html
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    gift.id,
    gift.theme,
    gift.recipientName,
    gift.senderName,
    gift.occasion,
    gift.message,
    JSON.stringify(gift.photos || []),
    gift.songUrl || "",
    gift.createdAt,
    gift.paymentId,
    gift.html
  );
}

export function getGift(id) {
  return db.prepare("SELECT * FROM gifts WHERE id = ?").get(id);
}

export function incrementGiftView(id) {
  db.prepare("UPDATE gifts SET view_count = view_count + 1 WHERE id = ?").run(id);
}

export function listGifts() {
  return db.prepare(`
    SELECT id, theme, recipient_name, sender_name, occasion,
           created_at, payment_id, view_count
    FROM gifts
    ORDER BY created_at DESC
  `).all();
}
