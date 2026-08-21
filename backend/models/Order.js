const mongoose = require("mongoose");

// One order can contain products from MULTIPLE vendors, so each line item
// tracks its own vendor + commission math for payout purposes.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    name: String,
    imageUrl: String,
    price: { type: Number, required: true }, // unit price at time of purchase
    quantity: { type: Number, required: true, min: 1 },
    platformFee: { type: Number, required: true }, // commission amount for this line item
    vendorPayout: { type: Number, required: true }, // price*qty - platformFee
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
      phone: String,
    },
    subtotal: { type: Number, required: true },
    platformFeeTotal: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    stripePaymentIntentId: { type: String },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["processing", "shipped", "delivered", "cancelled"],
      default: "processing",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
