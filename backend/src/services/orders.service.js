const {
  bulkCreateOrders,
  getOrderById,
  listOrders,
  claimOrders,
  setOrderState,
  dashboardSummary,
} = require("../models/order.model");
const { listByOrderId } = require("../models/listing.model");

function normalizeOrderNumbers(raw) {
  // accept array or multiline string
  let arr = [];
  if (Array.isArray(raw)) arr = raw;
  else if (typeof raw === "string") arr = raw.split(/\r?\n|,|\t/);

  return [...new Set(arr.map((s) => (s || "").trim()).filter(Boolean))];
}

async function bulkAdd({ buyer_account, order_numbers }) {
  const nums = normalizeOrderNumbers(order_numbers);
  return bulkCreateOrders({ buyer_account, order_numbers: nums });
}

async function claim({ buyer_account, claimed_by, limit }) {
  return claimOrders({ buyer_account, claimed_by, limit });
}

async function getOne(id) {
  const o = getOrderById(id);
  if (!o) return null;
  const listings = listByOrderId(id);
  return { ...o, listings };
}

async function list(params) {
  return listOrders(params);
}

async function resetToPending(id) {
  return setOrderState(id, "pending");
}

async function dashboard() {
  return dashboardSummary();
}

module.exports = { bulkAdd, claim, getOne, list, resetToPending, dashboard };
