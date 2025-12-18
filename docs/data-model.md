# Data model

## buyer_accounts
- id (uuid)
- name (unique)

## orders
- id (uuid) -> returned to extension as `_id`
- order_number (unique)
- buyer_account (string, must match eBay username)
- state: pending|parsed|failed|skipped
- status_log: top status string
- claimed_by / claimed_at

## listings
- order_id FK -> orders.id
- title, seller_name
- tracking_id, courier
- est_delivery, returns, tracking_link
