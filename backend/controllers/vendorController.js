const Store = require("../models/Store");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

// @route POST /api/vendor/become-seller
// Turns a plain buyer into a vendor by creating their Store profile.
const becomeSeller = async (req, res) => {
  const { name, description, logoUrl } = req.body;
  if (!name) return res.status(400).json({ message: "Store name is required" });

  const existingStore = await Store.findOne({ owner: req.user._id });
  if (existingStore) return res.status(400).json({ message: "You already have a store" });

  const store = await Store.create({
    owner: req.user._id,
    name,
    description: description || "",
    logoUrl: logoUrl || "",
  });

  const user = await User.findById(req.user._id);
  if (!user.roles.includes("vendor")) user.roles.push("vendor");
  user.store = store._id;
  await user.save();

  res.status(201).json({ store, roles: user.roles });
};

// @route GET /api/vendor/me/store
const getMyStore = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) return res.status(404).json({ message: "No store found for this user" });
  res.json(store);
};

// @route GET /api/vendor/me/analytics
// Simple sales history + totals for the vendor dashboard chart.
const getMyAnalytics = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) return res.status(404).json({ message: "No store found for this user" });

  // Pull every paid order that contains at least one item from this store,
  // then group earnings by month for a simple line/bar chart on the frontend.
  const orders = await Order.find({
    "items.store": store._id,
    paymentStatus: "paid",
  }).sort({ createdAt: 1 });

  const monthly = {}; // "2026-08" -> { sales, payout }
  let totalSales = 0;
  let totalPayout = 0;

  orders.forEach((order) => {
    order.items
      .filter((item) => String(item.store) === String(store._id))
      .forEach((item) => {
        const monthKey = order.createdAt.toISOString().slice(0, 7);
        const lineSales = item.price * item.quantity;
        if (!monthly[monthKey]) monthly[monthKey] = { sales: 0, payout: 0 };
        monthly[monthKey].sales += lineSales;
        monthly[monthKey].payout += item.vendorPayout;
        totalSales += lineSales;
        totalPayout += item.vendorPayout;
      });
  });

  const salesHistory = Object.entries(monthly).map(([month, v]) => ({
    month,
    sales: Number(v.sales.toFixed(2)),
    payout: Number(v.payout.toFixed(2)),
  }));

  res.json({
    totalSales: Number(totalSales.toFixed(2)),
    totalEarnings: Number(totalPayout.toFixed(2)),
    orderCount: orders.length,
    salesHistory,
  });
};

// @route PUT /api/vendor/me/store  (vendor edits their own store name/description/logo)
const updateMyStore = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) return res.status(404).json({ message: "No store found for this user" });

  const { name, description, logoUrl } = req.body;
  if (name !== undefined) store.name = name;
  if (description !== undefined) store.description = description;
  if (logoUrl !== undefined) store.logoUrl = logoUrl;

  await store.save();
  res.json(store);
};

module.exports = { becomeSeller, getMyStore, getMyAnalytics, updateMyStore };
