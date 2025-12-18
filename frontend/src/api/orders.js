import { apiFetch } from "./client";

export function dashboard(token) {
  return apiFetch("/api/orders/dashboard", { token });
}

export function listOrders(token, { q = "", buyer_account = "", state = "", page = 1, limit = 50 } = {}) {
  const usp = new URLSearchParams();
  if (q) usp.set("q", q);
  if (buyer_account) usp.set("buyer_account", buyer_account);
  if (state) usp.set("state", state);
  usp.set("page", String(page));
  usp.set("limit", String(limit));
  return apiFetch(`/api/orders?${usp.toString()}`, { token });
}

export function bulkAddOrders(token, { buyer_account, order_numbers }) {
  return apiFetch("/api/orders/bulk", { token, method: "POST", body: { buyer_account, order_numbers } });
}

export function getOrder(token, id) {
  return apiFetch(`/api/orders/${id}`, { token });
}

export function resetOrder(token, id) {
  return apiFetch(`/api/orders/${id}/reset`, { token, method: "POST" });
}

export function trackingPlaceholder(token, id) {
  return apiFetch(`/api/orders/${id}/tracking`, { token });
}
