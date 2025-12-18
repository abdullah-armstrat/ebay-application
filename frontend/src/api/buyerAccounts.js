import { apiFetch } from "./client";

export function listBuyerAccounts(token) {
  return apiFetch("/api/buyer-accounts", { token });
}

export function createBuyerAccount(token, name) {
  return apiFetch("/api/buyer-accounts", { token, method: "POST", body: { name } });
}

export function deleteBuyerAccount(token, id) {
  return apiFetch(`/api/buyer-accounts/${id}`, { token, method: "DELETE" });
}
