
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

// GET ALL ITEMS - Public
router.get("/", async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET MY REPORTS - Login required
router.get("/my-reports", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find({
      reportedBy: req.user.userId
    }).sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD NEW ITEM - Login required
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      type,
      category,
      description,
      location,
      date,
      image
    } = req.body;

    if (!name || !type || !category || !description || !location || !date) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const newItem = new Item({
      name,
      type,
      category,
      description,
      location,
      date,
      image: image || "",
      reportedBy: req.user.userId
    });

    await newItem.save();

    res.status(201).json({
      message: "Item reported successfully",
      item: newItem
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE ITEM STATUS - Owner or Admin only
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid item ID"
      });
    }

    if (!["Active", "Claimed", "Recovered"].includes(status)) {
      return res.status(400).json({
        message: "Invalid item status"
      });
    }

    const item = await Item.findById(id);

    if (!item) {
      return res.status(404).json({
        message: "Item not found"
      });
    }

    const isOwner =
      item.reportedBy &&
      item.reportedBy.toString() === req.user.userId;

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to update this item"
      });
    }

    item.status = status;
    await item.save();

    res.json({
      message: "Item status updated successfully",
      item
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
