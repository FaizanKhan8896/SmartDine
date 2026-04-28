const express = require("express");
const router = express.Router();
const {
    getRestaurants, getRestaurantById, createRestaurant,
    getAllRestaurantsAdmin, getMyRestaurants, updateRestaurant,
    updateRestaurantStatus, deleteRestaurant, getRestaurantCount,
} = require("../controllers/restaurantController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

// Public routes
router.get("/count", getRestaurantCount);
router.route("/").get(getRestaurants);
router.route("/:id").get(getRestaurantById);

// Protected routes
router.route("/").post(protect, createRestaurant);
router.get("/owner/my", protect, restrictTo("restaurant"), getMyRestaurants);
router.get("/admin/all", protect, restrictTo("admin"), getAllRestaurantsAdmin);
router.route("/:id").put(protect, updateRestaurant);
router.route("/:id/status").put(protect, restrictTo("admin"), updateRestaurantStatus);
router.route("/:id").delete(protect, restrictTo("admin"), deleteRestaurant);

module.exports = router;
