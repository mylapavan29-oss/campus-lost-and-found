

const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    // Item details
    name: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: ["Lost", "Found"],
      required: true
    },

    category: {
      type: String,
      enum: [
        "Electronics",
        "Accessories",
        "Bags",
        "Books",
        "Documents",
        "Other"
      ],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    image: {
      type: String,
      default: ""
    },

    // User who reported this item
  reportedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true
},

    // Item status
    status: {
      type: String,
      enum: ["Active", "Claimed", "Recovered"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Item", itemSchema);
