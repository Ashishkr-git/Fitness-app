const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Authentication Routes
router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);

// AI Regeneration Route
router.post("/:id/regenerate-plan", userController.regenerateAIPlan);

router.put("/:userId/tasks", userController.syncTasks);
router.post("/:userId/bot", userController.handleBotInteraction);
module.exports = router;
