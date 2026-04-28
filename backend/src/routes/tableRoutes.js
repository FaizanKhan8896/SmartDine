const express = require("express");
const router = express.Router();
const { getTables, addTable, deleteTable, updateTableStatus } = require("../controllers/tableController");
const { protect } = require("../middleware/authMiddleware");

router.route("/:restaurantId").get(getTables);
router.route("/:restaurantId").post(protect, addTable);
router.route("/:id").delete(protect, deleteTable);
router.route("/:id/status").put(protect, updateTableStatus);

module.exports = router;
