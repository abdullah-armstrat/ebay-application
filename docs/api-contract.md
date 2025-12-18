# API contract (extension)

## GET /health
- Public
- 200 OK

## GET /api/buyer-accounts
- Auth required
- Response: { items: [{ _id, name, created_at }] }

## POST /api/orders/claim
- Auth required
- Body: { buyer_account, claimed_by, limit }
- Response: { items: [{ _id, order_number, buyer_account }] }

## POST /api/orders/:orderId/report
- Auth required
- Body: { state, status_log, listings }
- Response: { ok: true }
