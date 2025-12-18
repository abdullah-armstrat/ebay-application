const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { CORS_ORIGIN } = require("./config/env");
const { requireAuth } = require("./middleware/auth");
const { errorHandler } = require("./middleware/errorHandler");

const healthRoutes = require("./routes/health.routes");
const buyerRoutes = require("./routes/buyerAccounts.routes");
const orderRoutes = require("./routes/orders.routes");

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(morgan("dev"));
  app.use(express.json({ limit: "2mb" }));

  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow browser UI dev server, Chrome extension origin, and non-browser tools (no origin)
        if (!origin) return cb(null, true);
        if (origin === CORS_ORIGIN) return cb(null, true);
        if (origin.startsWith("chrome-extension://")) return cb(null, true);
        return cb(null, false);
      },
      credentials: false,
    })
  );

  // Public
  app.use("/health", healthRoutes);

  // Protected
  app.use("/api", requireAuth);
  app.use("/api/buyer-accounts", buyerRoutes);
  app.use("/api/orders", orderRoutes);

  // Not found
  app.use((req, res) => res.status(404).json({ error: "Not found" }));

  // Errors
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
