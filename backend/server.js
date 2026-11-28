const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const path = require("path");

// Load backend/.env for local development
dotenv.config({ path: __dirname + "/.env" });

const app = express();

// Frontend folder path
const frontendDir = path.join(__dirname, "..");

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// API Routes
const itemRoutes = require("./routes/itemRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

app.use("/api/items", itemRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Serve frontend HTML
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

// Serve frontend CSS
app.get("/style.css", (req, res) => {
  res.sendFile(path.join(frontendDir, "style.css"));
});

// Serve frontend JavaScript
app.get("/code.js", (req, res) => {
  res.sendFile(path.join(frontendDir, "code.js"));
});

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MONGO_URI is missing. Check environment variables.");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`CampusFind server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });