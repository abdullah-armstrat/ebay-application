const { API_TOKEN } = require("../config/env");

/**
 * Bearer auth for all `/api/*` endpoints.
 * `/health` stays public because the extension calls it without auth.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const m = header.match(/^Bearer\s+(.+)$/i);
  const token = m ? m[1] : "";

  if (!token || token !== API_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

module.exports = { requireAuth };
