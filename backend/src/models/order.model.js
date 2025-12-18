const { getDb } = require("./index");
const { v4: uuidv4 } = require("uuid");

function nowIso() {
  return new Date().toISOString();
}

function bulkCreateOrders({ buyer_account, order_numbers }) {
  const db = getDb();
  const ins = db.prepare(`
    INSERT OR IGNORE INTO orders
      (id, order_number, buyer_account, state, created_at, updated_at)
    VALUES (?, ?, ?, 'pending', ?, ?)
  `);

  const t = db.transaction((nums) => {
    const created = [];
    const ts = nowIso();
    for (const order_number of nums) {
      const id = uuidv4();
      const r = ins.run(id, order_number, buyer_account, ts, ts);
      if (r.changes > 0) created.push({ id, order_number });
    }
    return created;
  });

  return t(order_numbers);
}

function getOrderById(id) {
  const db = getDb();
  return db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id);
}

function listOrders({ q, buyer_account, state, limit = 50, offset = 0 }) {
  const db = getDb();
  const where = [];
  const params = {};

  if (q) {
    where.push("(order_number LIKE @q OR status_log LIKE @q)");
    params.q = `%${q}%`;
  }
  if (buyer_account) {
    where.push("buyer_account = @buyer_account");
    params.buyer_account = buyer_account;
  }
  if (state) {
    where.push("state = @state");
    params.state = state;
  }

  const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
  const rows = db
    .prepare(
      `SELECT * FROM orders ${whereSql} ORDER BY datetime(updated_at) DESC LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit, offset });

  const total = db
    .prepare(`SELECT COUNT(*) as c FROM orders ${whereSql}`)
    .get(params).c;

  return { rows, total };
}

function claimOrders({ buyer_account, claimed_by, limit }) {
  const db = getDb();
  const ts = nowIso();

  // Pick orders that are pending and not already claimed
  const pick = db.prepare(`
    SELECT id, order_number, buyer_account
    FROM orders
    WHERE buyer_account = ?
      AND state = 'pending'
      AND (claimed_by IS NULL OR claimed_by = '')
    ORDER BY datetime(created_at) ASC
    LIMIT ?
  `).all(buyer_account, limit);

  const upd = db.prepare(`
    UPDATE orders SET claimed_by = ?, claimed_at = ?, updated_at = ?
    WHERE id = ?
  `);

  const tx = db.transaction(() => {
    for (const o of pick) {
      upd.run(claimed_by, ts, ts, o.id);
    }
  });
  tx();

  return pick;
}

function clearClaim(id) {
  const db = getDb();
  const ts = nowIso();
  db.prepare("UPDATE orders SET claimed_by=NULL, claimed_at=NULL, updated_at=? WHERE id=?").run(ts, id);
}

function updateOrderFromReport({ id, state, status_log }) {
  const db = getDb();
  const ts = nowIso();
  const res = db.prepare(`
    UPDATE orders
    SET state = ?, status_log = ?, claimed_by = NULL, claimed_at = NULL, updated_at = ?
    WHERE id = ?
  `).run(state, status_log || null, ts, id);

  return res.changes > 0;
}

function setOrderState(id, state) {
  const db = getDb();
  const ts = nowIso();
  const res = db.prepare("UPDATE orders SET state=?, updated_at=? WHERE id=?").run(state, ts, id);
  return res.changes > 0;
}

function dashboardSummary() {
  const db = getDb();
  const byState = db.prepare("SELECT state, COUNT(*) as c FROM orders GROUP BY state").all();
  const total = db.prepare("SELECT COUNT(*) as c FROM orders").get().c;
  const lastUpdated = db.prepare("SELECT MAX(updated_at) as last FROM orders").get().last;

  const claimed = db
    .prepare("SELECT COUNT(*) as c FROM orders WHERE claimed_by IS NOT NULL AND claimed_by != ''")
    .get().c;

  return { total, claimed, byState, lastUpdated };
}

module.exports = {
  bulkCreateOrders,
  getOrderById,
  listOrders,
  claimOrders,
  clearClaim,
  updateOrderFromReport,
  setOrderState,
  dashboardSummary,
};
