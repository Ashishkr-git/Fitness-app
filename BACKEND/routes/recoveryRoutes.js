const express = require("express");
const router = express.Router();
const {
  calculateDailyRecovery,
  getLatestRecovery,
  getDashboardStats,
} = require("../controllers/recoveryController");

router.post("/", calculateDailyRecovery);
router.get("/:userId/latest", getLatestRecovery);
router.get("/:userId/dashboard", getDashboardStats);

module.exports = router;
