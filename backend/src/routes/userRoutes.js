const express = require("express");
const router = express.Router();
const { authUser, registerUser, getUserProfile, getAllUsers, deleteUser, forgotPassword, resetPassword } = require("../controllers/userController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

router.route("/").post(registerUser);
router.route("/").get(protect, restrictTo("admin"), getAllUsers);
router.post("/login", authUser);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password", resetPassword);
router.route("/profile").get(protect, getUserProfile);
router.route("/:id").delete(protect, restrictTo("admin"), deleteUser);

module.exports = router;
