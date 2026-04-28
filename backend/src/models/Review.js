const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        restaurantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: true,
        },
        aiSentiment: {
            type: String,
            enum: ["positive", "neutral", "negative", ""],
            default: "",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
