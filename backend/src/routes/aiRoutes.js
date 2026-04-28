const express = require("express");
const router = express.Router();
const { chat, recommend, analyzeSentiment } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router.post("/chat", chat);
router.post("/recommend", recommend);
router.post("/sentiment", protect, analyzeSentiment);

module.exports = router;
