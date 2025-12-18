# Chrome extension payloads

## POST /api/orders/claim
Request:
```json
{ "buyer_account": "regamers", "claimed_by": "ext:regamers", "limit": 100 }
```

Response:
```json
{ "items": [ { "_id": "<uuid>", "order_number": "12-12345-12345" } ] }
```

## POST /api/orders/:orderId/report
Request:
```json
{
  "state": "parsed",
  "status_log": "Delivered",
  "listings": [
    {
      "title": "Nintendo Switch ...",
      "seller_name": "some_seller",
      "tracking_id": "1Z....",
      "courier": "UPS",
      "est_delivery": "Dec 15, 2025",
      "returns": "Free returns"
    }
  ]
}
```

Response:
```json
{ "ok": true }
```
