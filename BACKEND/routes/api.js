const express = require("express");
const router = express.Router();

// 1. Import your individual route files
const userRoutes = require("./userRoutes");
const recoveryRoutes = require("./recoveryRoutes");

// 2. Mount the routes to specific paths
router.use("/users", userRoutes);
router.use("/recovery", recoveryRoutes);

// 3. Export the bundled router back to server.js
module.exports = router;
