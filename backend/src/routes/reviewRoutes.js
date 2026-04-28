const express = require("express");
const router = express.Router();
const { addReview, getReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

router.post("/:restaurantId", protect, addReview);
router.get("/:restaurantId", getReviews);

module.exports = router;
