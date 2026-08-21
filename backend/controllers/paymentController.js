const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const Product = require("../models/Product");

// @route POST /api/payments/create-payment-intent
// Body: { items: [{ productId, quantity }] }
// We recompute prices SERVER-SIDE from the DB (never trust cart prices sent by client)
// and return a Stripe client secret the frontend uses to confirm payment.
const createPaymentIntent = async (req, res) => {
  const { items } = req.body;
  if (!items || !items.length) return res.status(400).json({ message: "Cart is empty" });

  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });

  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => String(p._id) === item.productId);
    if (!product) return res.status(400).json({ message: `Product ${item.productId} not found` });
    if (product.stock < item.quantity) {
      return res.status(400).json({ message: `${product.name} is out of stock` });
    }
    subtotal += product.price * item.quantity;
  }

  const totalAmountInCents = Math.round(subtotal * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: totalAmountInCents,
    currency: "usd",
    metadata: { buyerId: String(req.user._id) },
    automatic_payment_methods: { enabled: true },
  });

  res.json({
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    subtotal: Number(subtotal.toFixed(2)),
  });
};

module.exports = { createPaymentIntent };
