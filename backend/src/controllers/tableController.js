const Table = require("../models/Table");
const Restaurant = require("../models/Restaurant");
const Booking = require("../models/Booking");

// @desc    Get tables for a restaurant
// @route   GET /api/tables/:restaurantId
// @access  Public
const getTables = async (req, res) => {
    try {
        const tables = await Table.find({ restaurantId: req.params.restaurantId });

        // Optionally check availability for a specific date/time
        const { date, timeSlot } = req.query;

        if (date && timeSlot) {
            const enrichedTables = await Promise.all(
                tables.map(async (table) => {
                    const booking = await Booking.findOne({
                        tableId: table._id,
                        date: new Date(date),
                        timeSlot,
                        status: { $in: ["pending", "confirmed"] },
                    });
                    return {
                        ...table.toObject(),
                        isBooked: !!booking,
                        dynamicStatus: booking ? "reserved" : "available",
                    };
                })
            );
            return res.json(enrichedTables);
        }

        res.json(tables);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc    Add a table
// @route   POST /api/tables/:restaurantId
// @access  Private/Restaurant
const addTable = async (req, res) => {
    try {
        const { tableNumber, capacity } = req.body;
        const restaurantId = req.params.restaurantId;

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to add table to this restaurant" });
        }

        const table = new Table({
            restaurantId,
            tableNumber,
            capacity,
        });

        const createdTable = await table.save();

        // Update restaurant totalTables
        const totalTables = await Table.countDocuments({ restaurantId });
        await Restaurant.findByIdAndUpdate(restaurantId, { totalTables });

        res.status(201).json(createdTable);
    } catch (error) {
        res.status(400).json({ message: "Invalid table data" });
    }
};

// @desc    Delete a table
// @route   DELETE /api/tables/:id
// @access  Private/Restaurant/Admin
const deleteTable = async (req, res) => {
    try {
        const table = await Table.findById(req.params.id);
        if (!table) {
            return res.status(404).json({ message: "Table not found" });
        }

        const restaurant = await Restaurant.findById(table.restaurantId);
        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Table.findByIdAndDelete(req.params.id);

        // Update restaurant totalTables
        const totalTables = await Table.countDocuments({ restaurantId: table.restaurantId });
        await Restaurant.findByIdAndUpdate(table.restaurantId, { totalTables });

        res.json({ message: "Table removed" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update table status
// @route   PUT /api/tables/:id/status
// @access  Private/Restaurant/Admin
const updateTableStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const table = await Table.findById(req.params.id);
        if (!table) {
            return res.status(404).json({ message: "Table not found" });
        }

        table.status = status;
        const updatedTable = await table.save();

        // Broadcast update
        const io = req.app.get("io");
        if (io) {
            io.emit("table_status_changed", {
                tableId: table._id,
                status,
                restaurantId: table.restaurantId,
            });
        }

        res.json(updatedTable);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

module.exports = {
    getTables,
    addTable,
    deleteTable,
    updateTableStatus,
};
