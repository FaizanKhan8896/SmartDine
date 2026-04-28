const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Restaurant name is required"],
        },
        location: {
            type: String,
            required: [true, "Location is required"],
        },
        description: {
            type: String,
            required: [true, "Description is required"],
        },
        cuisine: {
            type: String,
            required: [true, "Cuisine is required"],
        },
        priceRange: {
            type: String,
            default: "$$",
        },
        tags: [
            {
                type: String,
            },
        ],
        totalTables: {
            type: Number,
            default: 0,
        },
        openTime: {
            type: String,
            default: "11:00",
        },
        closeTime: {
            type: String,
            default: "23:00",
        },
        phone: {
            type: String,
            default: "",
        },
        website: {
            type: String,
            default: "",
        },
        images: [
            {
                type: String,
            },
        ],
        rating: {
            type: Number,
            default: 4.5,
        },
        numReviews: {
            type: Number,
            default: 0,
        },
        approvalStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        isVeg: {
            type: Boolean,
            default: false,
        },
        isNonVeg: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
