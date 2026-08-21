const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require("../controllers/productController");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");
const router = express.Router();

// Public
router.get("/", getProducts);
router.get("/vendor/mine", protect, requireRole("vendor"), getMyProducts); // before /:id !
router.get("/:id", getProductById);

// Vendor only
router.post("/", protect, requireRole("vendor"), upload.single("image"), createProduct);
router.put("/:id", protect, requireRole("vendor"), upload.single("image"), updateProduct);
router.delete("/:id", protect, requireRole("vendor"), deleteProduct);

module.exports = router;
