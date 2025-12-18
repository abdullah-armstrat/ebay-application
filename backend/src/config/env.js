const PORT = Number(process.env.PORT || 4001);
const API_TOKEN = process.env.API_TOKEN || "dev-token-change-me";
const SQLITE_PATH = process.env.SQLITE_PATH || "./data/app.sqlite";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

// EasyPost (server-side only)
const EASYPOST_API_KEY = process.env.EASYPOST_API_KEY || "EZTK3d10430123b14a67a6fb6e50e68076ecLWXL7Ca90p7ezGTq2FHWSQ";
const EASYPOST_API_BASE = process.env.EASYPOST_API_BASE || "https://api.easypost.com/v2";

module.exports = {
  PORT,
  API_TOKEN,
  SQLITE_PATH,
  CORS_ORIGIN,
  EASYPOST_API_KEY,
  EASYPOST_API_BASE,
};
