const express = require("express");
const ctrl = require("../controllers/orders.controller");

const router = express.Router();

// Admin UI
router.get("/dashboard", ctrl.dashboard);
router.get("/", ctrl.list);
router.post("/bulk", ctrl.bulkAdd);
router.get("/:id", ctrl.getOne);
router.post("/:id/reset", ctrl.reset);
router.get("/:id/tracking", ctrl.trackingLive);

// Chrome extension contract
router.post("/claim", ctrl.claim);
router.post("/:orderId/report", ctrl.report);

module.exports = router;
