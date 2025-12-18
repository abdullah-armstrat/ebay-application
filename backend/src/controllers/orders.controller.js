const ordersSvc = require("../services/orders.service");
const reportSvc = require("../services/scrapeReport.service");
const { bulkOrdersSchema, claimSchema, reportSchema } = require("../utils/validators");

// Prefer real EasyPost tracking; fallback to placeholder if not wired yet
const {
  getTrackingFromEasyPost,
  getTrackingPlaceholder,
} = require("../services/easypost.service");

const getTracking =
  typeof getTrackingFromEasyPost === "function"
    ? getTrackingFromEasyPost
    : typeof getTrackingPlaceholder === "function"
      ? getTrackingPlaceholder
      : null;

async function dashboard(req, res, next) {
  try {
    const data = await ordersSvc.dashboard();
    res.json(data);
  } catch (e) {
    next(e);
  }
}

async function bulkAdd(req, res, next) {
  try {
    const body = bulkOrdersSchema.parse(req.body);
    const created = await ordersSvc.bulkAdd(body);
    res.status(201).json({ created_count: created.length, created });
  } catch (e) {
    next(e);
  }
}

async function list(req, res, next) {
  try {
    const q = req.query.q ? String(req.query.q) : "";
    const buyer_account = req.query.buyer_account ? String(req.query.buyer_account) : "";
    const state = req.query.state ? String(req.query.state) : "";
    const limit = Math.min(Number(req.query.limit || 50), 200);
    const page = Math.max(Number(req.query.page || 1), 1);
    const offset = (page - 1) * limit;

    const { rows, total } = await ordersSvc.list({ q, buyer_account, state, limit, offset });

    res.json({
      items: rows.map((o) => ({
        _id: o.id,
        order_number: o.order_number,
        buyer_account: o.buyer_account,
        state: o.state,
        status_log: o.status_log,
        claimed_by: o.claimed_by,
        claimed_at: o.claimed_at,
        created_at: o.created_at,
        updated_at: o.updated_at,
      })),
      page,
      limit,
      total,
    });
  } catch (e) {
    next(e);
  }
}

async function getOne(req, res, next) {
  try {
    const o = await ordersSvc.getOne(req.params.id);
    if (!o) return res.status(404).json({ error: "Not found" });

    res.json({
      item: {
        _id: o.id,
        order_number: o.order_number,
        buyer_account: o.buyer_account,
        state: o.state,
        status_log: o.status_log,
        claimed_by: o.claimed_by,
        claimed_at: o.claimed_at,
        created_at: o.created_at,
        updated_at: o.updated_at,
        listings: (o.listings || []).map((l) => ({
          _id: l.id,
          title: l.title,
          seller_name: l.seller_name,
          est_delivery: l.est_delivery,
          returns: l.returns,
          tracking_link: l.tracking_link,
          tracking_id: l.tracking_id,
          courier: l.courier,
          created_at: l.created_at,
        })),
      },
    });
  } catch (e) {
    next(e);
  }
}

// Chrome extension endpoint
async function claim(req, res, next) {
  try {
    const body = claimSchema.parse(req.body);
    const picked = await ordersSvc.claim(body);

    res.json({
      items: picked.map((o) => ({
        _id: o.id,
        order_number: o.order_number,
        buyer_account: o.buyer_account,
      })),
    });
  } catch (e) {
    next(e);
  }
}

// Chrome extension endpoint
async function report(req, res, next) {
  try {
    const body = reportSchema.parse(req.body);
    const result = await reportSvc.applyReport(req.params.orderId, body);
    if (!result.ok) return res.status(404).json({ error: result.error });

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

async function reset(req, res, next) {
  try {
    const ok = await ordersSvc.resetToPending(req.params.id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/orders/:id/tracking
 * Returns EasyPost tracker info for every tracking_id on the order listings.
 * (Kept name `trackingPlaceholder` for backward compatibility with existing routes/front-end.)
 */
async function trackingPlaceholder(req, res, next) {
  try {
    if (!getTracking) {
      return res.status(500).json({
        ok: false,
        error: "Tracking service not configured (no getTracking function available).",
      });
    }

    const o = await ordersSvc.getOne(req.params.id);
    if (!o) return res.status(404).json({ error: "Not found" });

    // collect unique tracking IDs (avoid duplicate EasyPost calls)
    const uniq = new Map(); // key: tracking_id|courier
    for (const l of o.listings || []) {
      const tracking_id = String(l.tracking_id || "").trim();
      if (!tracking_id) continue;
      const courier = String(l.courier || "").trim();
      uniq.set(`${tracking_id}||${courier}`, { tracking_id, courier });
    }

    const trackersInput = Array.from(uniq.values());

    const trackers = await Promise.all(
      trackersInput.map(async ({ tracking_id, courier }) => {
        // Your service functions may accept either shape:
        // - getTrackingFromEasyPost({ tracking_id, courier })
        // - getTrackingPlaceholder({ tracking_id, courier })
        const out = await getTracking({ tracking_id, courier });

        // normalize response shape for frontend
        return {
          tracking_id,
          courier: courier || out?.courier || "",
          status: out?.status || "",
          message: out?.message || "",
          events: Array.isArray(out?.events) ? out.events : [],
          easypost_tracker_id: out?.easypost_tracker_id || out?.id || "",
          public_url: out?.public_url || "",
        };
      })
    );

    res.json({ ok: true, trackers });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  dashboard,
  bulkAdd,
  list,
  getOne,
  claim,
  report,
  reset,

  // keep existing name so routes don’t break:
  trackingPlaceholder,

  // optional alias if you want to rename routes later:
  trackingLive: trackingPlaceholder,
};
