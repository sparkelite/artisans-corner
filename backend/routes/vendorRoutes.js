const express = require("express");
const { becomeSeller, getMyStore, getMyAnalytics } = require("../controllers/vendorController");
const { protect } = require("../middleware/auth");
const router = express.Router();

router.post("/become-seller", protect, becomeSeller);
router.get("/me/store", protect, getMyStore);
router.get("/me/analytics", protect, getMyAnalytics);

module.exports = router;
