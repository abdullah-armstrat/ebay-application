const { updateOrderFromReport } = require("../models/order.model");
const { replaceListings } = require("../models/listing.model");

async function applyReport(orderId, payload) {
  const ok = updateOrderFromReport({
    id: orderId,
    state: payload.state,
    status_log: payload.status_log,
  });

  if (!ok) return { ok: false, error: "Order not found" };

  replaceListings(orderId, payload.listings || []);
  return { ok: true };
}

module.exports = { applyReport };
