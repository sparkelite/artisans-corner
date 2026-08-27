const Order = require("../models/Order");
const Product = require("../models/Product");
const Store = require("../models/Store");
const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const COMMISSION_PERCENT = Number(process.env.PLATFORM_COMMISSION_PERCENT || 5);

// @route POST /api/orders
// Called by the frontend AFTER Stripe confirms the payment succeeded.
// Body: { items: [{ productId, quantity }], shippingAddress, paymentIntentId }
const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentIntentId } = req.body;
  if (!items || !items.length) return res.status(400).json({ message: "Cart is empty" });

  // 1. Verify the PaymentIntent actually succeeded with Stripe (never trust the client blindly)
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (intent.status !== "succeeded") {
    return res.status(400).json({ message: "Payment has not succeeded yet" });
  }

  // 2. Rebuild line items from the DB (authoritative prices) + commission math
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
  let subtotal = 0;
  let platformFeeTotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find((p) => String(p._id) === item.productId);
    if (!product) return res.status(400).json({ message: `Product ${item.productId} not found` });

    const lineTotal = product.price * item.quantity;
    const platformFee = Number(((lineTotal * COMMISSION_PERCENT) / 100).toFixed(2));
    const vendorPayout = Number((lineTotal - platformFee).toFixed(2));

    orderItems.push({
      product: product._id,
      vendor: product.vendor,
      store: product.store,
      name: product.name,
      imageUrl: product.imageUrl,
      price: product.price,
      quantity: item.quantity,
      platformFee,
      vendorPayout,
    });

    subtotal += lineTotal;
    platformFeeTotal += platformFee;

    // reduce stock
    product.stock = Math.max(0, product.stock - item.quantity);
    await product.save();
  }

  const order = await Order.create({
    buyer: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal: Number(subtotal.toFixed(2)),
    platformFeeTotal: Number(platformFeeTotal.toFixed(2)),
    totalAmount: Number(subtotal.toFixed(2)),
    stripePaymentIntentId: paymentIntentId,
    paymentStatus: "paid",
    orderStatus: "processing",
  });

  // 3. Simulate vendor payout recording: bump each affected store's running totals.
  //    (Real bank transfers would use Stripe Connect - out of scope here.)
  const storeUpdates = {};
  orderItems.forEach((item) => {
    const key = String(item.store);
    if (!storeUpdates[key]) storeUpdates[key] = { sales: 0, payout: 0 };
    storeUpdates[key].sales += item.price * item.quantity;
    storeUpdates[key].payout += item.vendorPayout;
  });
  await Promise.all(
    Object.entries(storeUpdates).map(([storeId, v]) =>
      Store.findByIdAndUpdate(storeId, {
        $inc: { totalSales: v.sales, totalEarnings: v.payout },
      })
    )
  );

  res.status(201).json(order);
};

// @route GET /api/orders/mine  (buyer) - order history
const getMyOrders = async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

// @route GET /api/orders/vendor/mine  (vendor) - orders containing this vendor's items
const getVendorOrders = async (req, res) => {
  const orders = await Order.find({ "items.vendor": req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

// @route PATCH /api/orders/:id/status  (vendor updates shipping status of their items)
const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  const ownsItem = order.items.some((i) => String(i.vendor) === String(req.user._id));
  if (!ownsItem) return res.status(403).json({ message: "Not your order" });

  order.orderStatus = orderStatus;
  await order.save();
  res.json(order);
};

// @route PATCH /api/orders/:id/cancel  (buyer cancels their OWN order)
// Only allowed while still "processing" - once a vendor ships it, the buyer can't cancel.
const cancelMyOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, buyer: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.orderStatus !== "processing") {
    return res.status(400).json({ message: `Cannot cancel an order that is already ${order.orderStatus}` });
  }

  order.orderStatus = "cancelled";
  await order.save();

  // Restore stock for cancelled items
  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
    )
  );

  res.json(order);
};

module.exports = { createOrder, getMyOrders, getVendorOrders, updateOrderStatus, cancelMyOrder };
