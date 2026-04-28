require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./src/models/User");
const Restaurant = require("./src/models/Restaurant");
const Table = require("./src/models/Table");
const Config = require("./src/models/Config");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_table_reservation";

const seedDatabase = async () => {
  try {
    console.log("Connecting to Database...");
    await mongoose.connect(MONGO_URI);
    console.log("Database Connected.");

    // Clear existing data
    console.log("Clearing existing data...");
    await Restaurant.deleteMany({});
    await Table.deleteMany({});
    await User.deleteMany({});

    // Set default config
    await Config.setValue("bookingAdvanceAmount", 50);

    // Create admin user
    const admin = await User.create({
      name: "Super Admin",
      email: "admin@smartdine.com",
      password: "admin123",
      role: "admin",
    });
    console.log("Created Admin:", admin.email);

    // Create restaurant owner
    const owner = await User.create({
      name: "Gordon Ramsay",
      email: "owner@smartdine.com",
      password: "password123",
      role: "restaurant",
    });
    console.log("Created Restaurant Owner:", owner.email);

    // Create test user
    const user = await User.create({
      name: "John Doe",
      email: "user@smartdine.com",
      password: "password123",
      role: "user",
    });
    console.log("Created Test User:", user.email);

    const restaurants = [
      {
        owner: owner._id, name: "The Velvet Lounge",
        location: "Downtown District, 124 Grand Ave",
        description: "An exclusive dining experience blending modern fusion cuisine with an award-winning cocktail program. Perfect for romantic evenings and executive dinners.",
        cuisine: "Fusion", priceRange: "$$$",
        tags: ["Fusion", "Cocktails", "Fine Dining"],
        images: [
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.8, numReviews: 342, approvalStatus: "approved",
        openTime: "17:00", closeTime: "23:30", phone: "+1 (555) 123-4567",
      },
      {
        owner: owner._id, name: "Oceanic Grill",
        location: "Marina Bay Pier 4",
        description: "Freshly caught seafood prepared with Mediterranean influences. Enjoy breathtaking ocean views from our outdoor patio.",
        cuisine: "Seafood", priceRange: "$$$$",
        tags: ["Seafood", "Views", "Outdoor Seating"],
        images: [
          "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.6, numReviews: 215, approvalStatus: "approved",
        openTime: "12:00", closeTime: "22:00", phone: "+1 (555) 234-5678",
      },
      {
        owner: owner._id, name: "Saffron Spice",
        location: "Cultural Center Plaza",
        description: "Authentic Indian cuisine infused with modern techniques. Famous for our signature Butter Chicken and vibrant atmosphere.",
        cuisine: "Indian", priceRange: "$$",
        tags: ["Indian", "Spicy", "Authentic"], isVeg: true, isNonVeg: true,
        images: [
          "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.9, numReviews: 540, approvalStatus: "approved",
        openTime: "11:00", closeTime: "23:00", phone: "+1 (555) 345-6789",
      },
      {
        owner: owner._id, name: "Sakura Sushi",
        location: "Tech Park Avenue",
        description: "A minimalist sushi bar offering traditional Edomae sushi and premium Omakase experiences.",
        cuisine: "Japanese", priceRange: "$$$",
        tags: ["Japanese", "Sushi", "Omakase"],
        images: [
          "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.7, numReviews: 120, approvalStatus: "approved",
        openTime: "12:00", closeTime: "22:30", phone: "+1 (555) 456-7890",
      },
      {
        owner: owner._id, name: "La Trattoria",
        location: "Old Town Square",
        description: "Rustic Italian dining featuring handmade pastas, wood-fired pizzas, and an extensive wine list from Tuscany.",
        cuisine: "Italian", priceRange: "$$",
        tags: ["Italian", "Pasta", "Wine"],
        images: [
          "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.5, numReviews: 402, approvalStatus: "approved",
        openTime: "11:30", closeTime: "23:00", phone: "+1 (555) 567-8901",
      },
      {
        owner: owner._id, name: "Green Leaf",
        location: "Westside Promenade",
        description: "100% plant-based organic meals crafted from locally sourced ingredients. Healthy, sustainable, and delicious.",
        cuisine: "Vegan", priceRange: "$",
        tags: ["Vegan", "Organic", "Healthy"], isVeg: true, isNonVeg: false,
        images: [
          "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
        ],
        rating: 4.8, numReviews: 290, approvalStatus: "approved",
        openTime: "08:00", closeTime: "21:00", phone: "+1 (555) 678-9012",
      },
    ];

    const insertedRestaurants = await Restaurant.insertMany(restaurants);
    console.log(`Seeded ${insertedRestaurants.length} restaurants.`);

    for (const rest of insertedRestaurants) {
      const tables = [
        { restaurantId: rest._id, tableNumber: "T-01", capacity: 2, status: "available" },
        { restaurantId: rest._id, tableNumber: "T-02", capacity: 2, status: "available" },
        { restaurantId: rest._id, tableNumber: "T-03", capacity: 4, status: "available" },
        { restaurantId: rest._id, tableNumber: "T-04", capacity: 4, status: "available" },
        { restaurantId: rest._id, tableNumber: "T-05", capacity: 6, status: "available" },
        { restaurantId: rest._id, tableNumber: "T-06", capacity: 8, status: "available" },
      ];
      await Table.insertMany(tables);
      await Restaurant.findByIdAndUpdate(rest._id, { totalTables: 6 });
    }
    console.log("Seeded tables for all restaurants.");

    console.log("\n--- SEED COMPLETE ---");
    console.log("Admin: admin@smartdine.com / admin123");
    console.log("Owner: owner@smartdine.com / password123");
    console.log("User:  user@smartdine.com / password123");
    process.exit();
  } catch (error) {
    console.error("Seeding Error:", error);
    process.exit(1);
  }
};

seedDatabase();
