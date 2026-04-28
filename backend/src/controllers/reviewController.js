const Review = require("../models/Review");
const Restaurant = require("../models/Restaurant");

// @desc    Add a review
// @route   POST /api/reviews/:restaurantId
// @access  Private
const addReview = async (req, res) => {
    try {
        const { rating, comment, aiSentiment } = req.body;
        const existing = await Review.findOne({ userId: req.user._id, restaurantId: req.params.restaurantId });
        if (existing) return res.status(400).json({ message: "You already reviewed this restaurant" });

        const review = await Review.create({
            userId: req.user._id,
            restaurantId: req.params.restaurantId,
            rating,
            comment,
            aiSentiment: aiSentiment || "",
        });

        // Update restaurant rating
        const reviews = await Review.find({ restaurantId: req.params.restaurantId });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await Restaurant.findByIdAndUpdate(req.params.restaurantId, {
            rating: Math.round(avgRating * 10) / 10,
            numReviews: reviews.length,
        });

        const populated = await Review.findById(review._id).populate("userId", "name avatar");
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc    Get reviews for a restaurant
// @route   GET /api/reviews/:restaurantId
// @access  Public
const getReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ restaurantId: req.params.restaurantId })
            .populate("userId", "name avatar")
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

module.exports = { addReview, getReviews };
