const express = require("express");
const { createReview, getProductReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/auth");
const router = express.Router();

router.post("/", protect, createReview);
router.get("/product/:productId", getProductReviews);

module.exports = router;
