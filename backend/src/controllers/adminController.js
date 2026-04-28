const Config = require("../models/Config");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Booking = require("../models/Booking");

// @desc    Get admin config
const getConfig = async (req, res) => {
    try {
        const bookingAmount = await Config.getValue("bookingAdvanceAmount", 50);
        res.json({ bookingAdvanceAmount: bookingAmount });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update admin config
const updateConfig = async (req, res) => {
    try {
        const { bookingAdvanceAmount } = req.body;
        if (bookingAdvanceAmount !== undefined) {
            await Config.setValue("bookingAdvanceAmount", bookingAdvanceAmount);
        }
        res.json({ message: "Config updated", bookingAdvanceAmount });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get dashboard stats
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: "user" });
        const totalRestaurants = await Restaurant.countDocuments({ approvalStatus: "approved" });
        const pendingRestaurants = await Restaurant.countDocuments({ approvalStatus: "pending" });
        const totalBookings = await Booking.countDocuments();

        const revenueResult = await Booking.aggregate([
            { $match: { status: { $in: ["confirmed", "completed"] } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        res.json({ totalUsers, totalRestaurants, pendingRestaurants, totalBookings, totalRevenue });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get public booking amount config
const getPublicConfig = async (req, res) => {
    try {
        const bookingAmount = await Config.getValue("bookingAdvanceAmount", 50);
        res.json({ bookingAdvanceAmount: bookingAmount });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

module.exports = { getConfig, updateConfig, getDashboardStats, getPublicConfig };
