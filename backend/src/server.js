const { PORT } = require("./config/env");
const { initDb } = require("./models");
const { createApp } = require("./app");
const { info } = require("./utils/logger");

initDb();
const app = createApp();

app.listen(PORT, () => {
  info(`API listening on http://localhost:${PORT}`);
});
