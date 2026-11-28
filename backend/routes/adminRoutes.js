
const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin dashboard statistics
router.get(
  "/stats",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const [
        totalItems,
        lostItems,
        foundItems,
        activeItems,
        totalUsers
      ] = await Promise.all([
        Item.countDocuments(),
        Item.countDocuments({ type: "Lost" }),
        Item.countDocuments({ type: "Found" }),
        Item.countDocuments({ status: "Active" }),
        User.countDocuments()
      ]);

      res.json({
        totalItems,
        lostItems,
        foundItems,
        activeItems,
        totalUsers
      });
    } catch (error) {
      res.status(500).json({
        message: "Could not load dashboard statistics",
        error: error.message
      });
    }
  }
);

// Admin: Get all reported items
router.get(
  "/items",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const items = await Item.find().sort({ createdAt: -1 });

      res.json(items);
    } catch (error) {
      res.status(500).json({
        message: "Could not load items",
        error: error.message
      });
    }
  }
);

module.exports = router;
