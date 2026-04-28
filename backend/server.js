require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const connectDB = require("./src/utils/db");

connectDB();

const app = express();
const server = http.createServer(app);

// CORS configuration
const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL, "http://localhost:5173", "http://localhost:5174"]
    : "*";

const io = new Server(server, {
    cors: { origin: allowedOrigins, methods: ["GET", "POST", "PUT", "DELETE"] },
});

app.set("io", io);

// Middleware
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Sockets
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    require("./src/sockets/tableHandler")(io, socket);
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// Base Route
app.get("/", (req, res) => {
    res.send("SmartDine API is running...");
});

// Routes
app.use("/api/users", require("./src/routes/userRoutes"));
app.use("/api/restaurants", require("./src/routes/restaurantRoutes"));
app.use("/api/tables", require("./src/routes/tableRoutes"));
app.use("/api/bookings", require("./src/routes/bookingRoutes"));
app.use("/api/payments", require("./src/routes/paymentRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));
app.use("/api/ai", require("./src/routes/aiRoutes"));
app.use("/api/reviews", require("./src/routes/reviewRoutes"));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
