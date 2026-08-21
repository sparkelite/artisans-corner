const mongoose = require("mongoose");

// Created when a user runs "Become a Seller".
const storeSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    // Running totals, updated whenever an order is paid (see orderController).
    totalEarnings: { type: Number, default: 0 }, // vendor payout after commission
    totalSales: { type: Number, default: 0 }, // gross sales amount
  },
  { timestamps: true }
);

module.exports = mongoose.model("Store", storeSchema);
