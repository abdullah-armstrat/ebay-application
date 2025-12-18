# Architecture

- Chrome extension scrapes data from eBay purchase history.
- Backend stores orders + listings in SQLite.
- Frontend provides a light-themed UI for managing orders and buyer accounts.

Compatibility points (must not break):
- `/health` is unauthenticated
- `/api/*` is Bearer-token protected
- Order objects returned to the extension must include: `_id`, `order_number`
