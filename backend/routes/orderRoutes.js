const express = require("express");
const {
  createOrder,
  getMyOrders,
  getVendorOrders,
  updateOrderStatus,
  cancelMyOrder,
} = require("../controllers/orderController");
const { protect, requireRole } = require("../middleware/auth");
const router = express.Router();

router.post("/", protect, createOrder);
router.get("/mine", protect, getMyOrders);
router.get("/vendor/mine", protect, requireRole("vendor"), getVendorOrders);
router.patch("/:id/status", protect, requireRole("vendor"), updateOrderStatus);
router.patch("/:id/cancel", protect, cancelMyOrder);

module.exports = router;
