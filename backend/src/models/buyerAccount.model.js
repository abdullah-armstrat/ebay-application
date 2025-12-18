const { getDb } = require("./index");
const { v4: uuidv4 } = require("uuid");

function nowIso() {
  return new Date().toISOString();
}

function listBuyerAccounts() {
  const db = getDb();
  return db
    .prepare("SELECT id, name, created_at FROM buyer_accounts ORDER BY name ASC")
    .all();
}

function createBuyerAccount(name) {
  const db = getDb();
  const id = uuidv4();
  const created_at = nowIso();
  db.prepare("INSERT INTO buyer_accounts (id, name, created_at) VALUES (?, ?, ?)")
    .run(id, name, created_at);
  return { id, name, created_at };
}

function deleteBuyerAccount(id) {
  const db = getDb();
  const res = db.prepare("DELETE FROM buyer_accounts WHERE id = ?").run(id);
  return res.changes > 0;
}

module.exports = { listBuyerAccounts, createBuyerAccount, deleteBuyerAccount };
