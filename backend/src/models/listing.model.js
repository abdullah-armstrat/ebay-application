const { getDb } = require("./index");
const { v4: uuidv4 } = require("uuid");

function nowIso() {
  return new Date().toISOString();
}

function replaceListings(order_id, listings) {
  const db = getDb();
  const del = db.prepare("DELETE FROM listings WHERE order_id = ?");
  const ins = db.prepare(`
    INSERT INTO listings (
      id, order_id, title, seller_name, est_delivery, returns, tracking_link, tracking_id, courier, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = db.transaction(() => {
    del.run(order_id);
    const ts = nowIso();
    for (const l of listings || []) {
      ins.run(
        uuidv4(),
        order_id,
        l.title || null,
        l.seller_name || null,
        l.est_delivery || null,
        l.returns || null,
        l.tracking_link || null,
        l.tracking_id || null,
        l.courier || null,
        ts
      );
    }
  });

  tx();
}

function listByOrderId(order_id) {
  const db = getDb();
  return db
    .prepare(
      "SELECT id, title, seller_name, est_delivery, returns, tracking_link, tracking_id, courier, created_at FROM listings WHERE order_id = ? ORDER BY created_at DESC"
    )
    .all(order_id);
}

module.exports = { replaceListings, listByOrderId };
