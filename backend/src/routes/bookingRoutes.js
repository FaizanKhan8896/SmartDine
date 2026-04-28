const express = require("express");
const router = express.Router();
const { createBooking, getMyBookings, cancelBooking, getAllBookings, getRestaurantBookings, getBookingStats } = require("../controllers/bookingController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

router.route("/").post(protect, createBooking);
router.route("/mybookings").get(protect, getMyBookings);
router.route("/all").get(protect, restrictTo("admin"), getAllBookings);
router.route("/stats").get(protect, restrictTo("admin"), getBookingStats);
router.route("/restaurant/:restaurantId").get(protect, getRestaurantBookings);
router.route("/:id/cancel").put(protect, cancelBooking);

module.exports = router;
