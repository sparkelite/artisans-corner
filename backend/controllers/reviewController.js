const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");

// @route POST /api/reviews
// Body: { productId, orderId, rating, comment }
// Only a buyer who actually purchased (paid order) this product can review it.
const createReview = async (req, res) => {
  const { productId, orderId, rating, comment } = req.body;
  if (!productId || !orderId || !rating) {
    return res.status(400).json({ message: "productId, orderId and rating are required" });
  }

  const order = await Order.findOne({
    _id: orderId,
    buyer: req.user._id,
    paymentStatus: "paid",
    "items.product": productId,
  });
  if (!order) {
    return res.status(403).json({ message: "You can only review products you have purchased" });
  }

  const existing = await Review.findOne({ product: productId, buyer: req.user._id, order: orderId });
  if (existing) return res.status(400).json({ message: "You already reviewed this product for this order" });

  const review = await Review.create({
    product: productId,
    buyer: req.user._id,
    order: orderId,
    rating,
    comment,
  });

  // Recalculate product's aggregate rating
  const stats = await Review.aggregate([
    { $match: { product: review.product } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  if (stats.length) {
    await Product.findByIdAndUpdate(productId, {
      ratingAverage: Number(stats[0].avg.toFixed(2)),
      ratingCount: stats[0].count,
    });
  }

  res.status(201).json(review);
};

// @route GET /api/reviews/product/:productId  (public)
const getProductReviews = async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate("buyer", "name")
    .sort({ createdAt: -1 });
  res.json(reviews);
};

module.exports = { createReview, getProductReviews };
