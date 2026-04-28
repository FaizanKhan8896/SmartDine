const Booking = require("../models/Booking");
const Table = require("../models/Table");
const Restaurant = require("../models/Restaurant");

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
    try {
        const { restaurantId, tableId, date, timeSlot, amount, paymentId, guests, specialRequests } = req.body;

        // Check if table exists
        const table = await Table.findById(tableId);
        if (!table) {
            return res.status(404).json({ message: "Table not found" });
        }

        // Check if table is already booked for this date/timeSlot
        const existingBooking = await Booking.findOne({
            tableId,
            date,
            timeSlot,
            status: { $in: ["pending", "confirmed"] },
        });

        if (existingBooking) {
            return res.status(400).json({ message: "Table is already booked for this time slot" });
        }

        const booking = new Booking({
            userId: req.user._id,
            restaurantId,
            tableId,
            date,
            timeSlot,
            guests: guests || 2,
            amount,
            paymentId,
            specialRequests: specialRequests || "",
            status: paymentId ? "confirmed" : "confirmed", // Auto-confirm for MVP
        });

        const createdBooking = await booking.save();

        // Broadcast socket event for real-time updates
        const io = req.app.get("io");
        if (io) {
            io.emit("table_status_changed", { tableId, status: "reserved", timeSlot, date });
            io.emit("new_booking", { booking: createdBooking });
        }

        res.status(201).json(createdBooking);
    } catch (error) {
        res.status(400).json({ message: "Invalid booking data", error: error.message });
    }
};

// @desc    Get user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user._id })
            .populate("restaurantId", "name location images cuisine")
            .populate("tableId", "tableNumber capacity")
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        // Only owner of booking can cancel
        if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        booking.status = "cancelled";
        await booking.save();

        // Broadcast update
        const io = req.app.get("io");
        if (io) {
            io.emit("table_status_changed", {
                tableId: booking.tableId,
                status: "available",
                timeSlot: booking.timeSlot,
                date: booking.date,
            });
        }

        res.json({ message: "Booking cancelled", booking });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/all
// @access  Private/Admin
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({})
            .populate("userId", "name email")
            .populate("restaurantId", "name location")
            .populate("tableId", "tableNumber capacity")
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get bookings for a restaurant (restaurant owner)
// @route   GET /api/bookings/restaurant/:restaurantId
// @access  Private/Restaurant
const getRestaurantBookings = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        // Verify ownership
        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        const bookings = await Booking.find({ restaurantId: req.params.restaurantId })
            .populate("userId", "name email phone")
            .populate("tableId", "tableNumber capacity")
            .sort({ date: -1 });

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get booking stats (admin)
// @route   GET /api/bookings/stats
// @access  Private/Admin
const getBookingStats = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const confirmedBookings = await Booking.countDocuments({ status: "confirmed" });
        const cancelledBookings = await Booking.countDocuments({ status: "cancelled" });

        // Revenue
        const revenueResult = await Booking.aggregate([
            { $match: { status: { $in: ["confirmed", "completed"] } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        // Weekly bookings (last 7 days)
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weeklyBookings = await Booking.countDocuments({
            createdAt: { $gte: weekAgo },
        });

        // Monthly bookings breakdown
        const monthlyData = await Booking.aggregate([
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" },
                    },
                    count: { $sum: 1 },
                    revenue: { $sum: "$amount" },
                },
            },
            { $sort: { "_id.year": -1, "_id.month": -1 } },
            { $limit: 12 },
        ]);

        res.json({
            totalBookings,
            confirmedBookings,
            cancelledBookings,
            totalRevenue,
            weeklyBookings,
            monthlyData,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    getRestaurantBookings,
    getBookingStats,
};
