const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
    {
        restaurantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
        },
        tableNumber: {
            type: String,
            required: true,
        },
        capacity: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ["available", "reserved"],
            default: "available",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
