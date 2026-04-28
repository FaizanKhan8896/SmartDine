const mongoose = require("mongoose");

const configSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
        },
        value: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
    },
    { timestamps: true }
);

// Static helper to get a config value
configSchema.statics.getValue = async function (key, defaultValue) {
    const config = await this.findOne({ key });
    return config ? config.value : defaultValue;
};

// Static helper to set a config value
configSchema.statics.setValue = async function (key, value) {
    return await this.findOneAndUpdate(
        { key },
        { value },
        { upsert: true, new: true }
    );
};

module.exports = mongoose.model("Config", configSchema);
