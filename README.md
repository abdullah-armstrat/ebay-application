# eBay Order Scraper App (Backend + Frontend)

This app is designed to be **compatible with the provided Chrome extension** (popup.js), specifically these endpoints:

- `GET /health`
- `GET /api/buyer-accounts`
- `POST /api/orders/claim`
- `POST /api/orders/:orderId/report`

It also includes a light-themed admin UI to:
- add buyer accounts (must match eBay usernames)
- bulk add order numbers and assign them to a buyer
- view dashboard + order statuses + order detail pages
- placeholder fields for future EasyPost tracking integration

## Quick start (local)

### Backend
```powershell
cd backend
npm install
copy .env.example .env
npm run dev
```

Backend runs on: `http://localhost:4001`

### Frontend
```powershell
cd ..\frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

## Chrome extension configuration

Set these in your extension `config.js`:

- `HECTOR_API_BASE = "http://localhost:4001"`
- `HECTOR_API_TOKEN = "<same token as backend .env API_TOKEN>"`

Default token in `.env.example` is `dev-token-change-me`.
