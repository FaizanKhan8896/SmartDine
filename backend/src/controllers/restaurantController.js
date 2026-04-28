const Restaurant = require("../models/Restaurant");
const Table = require("../models/Table");

// @desc    Get all approved restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res) => {
    try {
        const { search, cuisine, priceRange, isVeg, minRating } = req.query;
        let query = { approvalStatus: "approved" };

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { cuisine: { $regex: search, $options: "i" } },
            ];
        }
        if (cuisine && cuisine !== "All") {
            query.cuisine = cuisine;
        }
        if (priceRange) {
            query.priceRange = priceRange;
        }
        if (isVeg === "true") {
            query.isVeg = true;
        }
        if (minRating) {
            query.rating = { $gte: Number(minRating) };
        }

        const restaurants = await Restaurant.find(query)
            .populate("owner", "name email")
            .sort({ rating: -1 });

        // Add table counts
        const enriched = await Promise.all(
            restaurants.map(async (r) => {
                const totalTables = await Table.countDocuments({ restaurantId: r._id });
                const availableTables = await Table.countDocuments({
                    restaurantId: r._id,
                    status: "available",
                });
                return {
                    ...r.toObject(),
                    totalTables,
                    availableTables,
                };
            })
        );

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc    Get restaurant by ID
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id).populate("owner", "name email");
        if (restaurant) {
            const totalTables = await Table.countDocuments({ restaurantId: restaurant._id });
            const availableTables = await Table.countDocuments({
                restaurantId: restaurant._id,
                status: "available",
            });
            res.json({
                ...restaurant.toObject(),
                totalTables,
                availableTables,
            });
        } else {
            res.status(404).json({ message: "Restaurant not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Create a restaurant request
// @route   POST /api/restaurants
// @access  Private/Restaurant
const createRestaurant = async (req, res) => {
    try {
        const { name, location, description, cuisine, priceRange, tags, images, phone, website, openTime, closeTime, isVeg, isNonVeg } = req.body;

        const restaurant = new Restaurant({
            owner: req.user._id,
            name,
            location,
            description,
            cuisine,
            priceRange: priceRange || "$$",
            tags: tags || [],
            images: images || [],
            phone: phone || "",
            website: website || "",
            openTime: openTime || "11:00",
            closeTime: closeTime || "23:00",
            isVeg: isVeg || false,
            isNonVeg: isNonVeg !== false,
            approvalStatus: "pending",
        });

        const createdRestaurant = await restaurant.save();
        res.status(201).json(createdRestaurant);
    } catch (error) {
        res.status(400).json({ message: "Invalid restaurant data", error: error.message });
    }
};

// @desc    Get all restaurants for admin (all statuses)
// @route   GET /api/restaurants/admin/all
// @access  Private/Admin
const getAllRestaurantsAdmin = async (req, res) => {
    try {
        const restaurants = await Restaurant.find({})
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        const enriched = await Promise.all(
            restaurants.map(async (r) => {
                const totalTables = await Table.countDocuments({ restaurantId: r._id });
                return { ...r.toObject(), totalTables };
            })
        );

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get restaurants owned by logged in user
// @route   GET /api/restaurants/my
// @access  Private/Restaurant
const getMyRestaurants = async (req, res) => {
    try {
        const restaurants = await Restaurant.find({ owner: req.user._id }).sort({ createdAt: -1 });
        const enriched = await Promise.all(
            restaurants.map(async (r) => {
                const totalTables = await Table.countDocuments({ restaurantId: r._id });
                const availableTables = await Table.countDocuments({
                    restaurantId: r._id,
                    status: "available",
                });
                return { ...r.toObject(), totalTables, availableTables };
            })
        );
        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Restaurant/Admin
const updateRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        // Only owner or admin can update
        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        const updates = req.body;
        Object.keys(updates).forEach((key) => {
            if (key !== "owner" && key !== "_id") {
                restaurant[key] = updates[key];
            }
        });

        const updatedRestaurant = await restaurant.save();
        res.json(updatedRestaurant);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Approve or Reject Restaurant
// @route   PUT /api/restaurants/:id/status
// @access  Private/Admin
const updateRestaurantStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const restaurant = await Restaurant.findById(req.params.id);

        if (restaurant) {
            restaurant.approvalStatus = status;
            const updatedRestaurant = await restaurant.save();
            res.json(updatedRestaurant);
        } else {
            res.status(404).json({ message: "Restaurant not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }
        // Also delete associated tables
        await Table.deleteMany({ restaurantId: req.params.id });
        await Restaurant.findByIdAndDelete(req.params.id);
        res.json({ message: "Restaurant and its tables removed" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get total restaurant count (public)
// @route   GET /api/restaurants/count
// @access  Public
const getRestaurantCount = async (req, res) => {
    try {
        const count = await Restaurant.countDocuments({ approvalStatus: "approved" });
        res.json({ count });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

module.exports = {
    getRestaurants,
    getRestaurantById,
    createRestaurant,
    getAllRestaurantsAdmin,
    getMyRestaurants,
    updateRestaurant,
    updateRestaurantStatus,
    deleteRestaurant,
    getRestaurantCount,
};
