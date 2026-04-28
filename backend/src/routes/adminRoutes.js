const express = require("express");
const router = express.Router();
const { getConfig, updateConfig, getDashboardStats, getPublicConfig } = require("../controllers/adminController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

router.get("/public-config", getPublicConfig);
router.get("/config", protect, restrictTo("admin"), getConfig);
router.put("/config", protect, restrictTo("admin"), updateConfig);
router.get("/stats", protect, restrictTo("admin"), getDashboardStats);

module.exports = router;
