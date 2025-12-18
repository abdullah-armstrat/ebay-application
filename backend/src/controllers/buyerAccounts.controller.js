const buyerSvc = require("../services/buyerAccounts.service");
const { buyerAccountCreateSchema } = require("../utils/validators");

async function list(req, res, next) {
  try {
    const items = await buyerSvc.getAll();
    // Extension expects { items: [...] } and uses .name
    res.json({
      items: items.map((b) => ({ _id: b.id, name: b.name, created_at: b.created_at })),
    });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const body = buyerAccountCreateSchema.parse(req.body);
    const created = await buyerSvc.create(body.name);
    res.status(201).json({ item: { _id: created.id, name: created.name, created_at: created.created_at } });
  } catch (e) {
    // handle UNIQUE constraint nicely
    if (String(e?.message || "").includes("UNIQUE")) {
      e.statusCode = 409;
      e.message = "Buyer account already exists";
    }
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const ok = await buyerSvc.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create, remove };
