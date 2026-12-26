const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const organizerRoutes = require("./routes/organizer");
const userRoutes = require("./routes/user");
const reviewRoutes = require("./routes/review");
const cartRoutes = require("./routes/cart");
const notificationRoutes = require("./routes/notifications");
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());


app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));


app.use("/api/notifications", notificationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/organizer", organizerRoutes);
app.use("/api/user", userRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/cart", cartRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Event Management API is running",
    database: "MongoDB Atlas connected"
  });
});

// Unknown route handler
app.use((req, res, next) => {
  return res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err);

  return res.status(500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();