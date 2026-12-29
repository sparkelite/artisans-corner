import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/currency";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function AddressForm({ address, setAddress, onNext }) {
  const handleChange = (e) => setAddress((a) => ({ ...a, [e.target.name]: e.target.value }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); onNext(); }}>
      <h3>Shipping Address</h3>
      <input name="fullName" placeholder="Full Name" value={address.fullName} onChange={handleChange} required />
      <input name="line1" placeholder="Address Line 1" value={address.line1} onChange={handleChange} required />
      <input name="line2" placeholder="Address Line 2 (optional)" value={address.line2} onChange={handleChange} />
      <input name="city" placeholder="City" value={address.city} onChange={handleChange} required />
      <input name="state" placeholder="State" value={address.state} onChange={handleChange} required />
      <input name="postalCode" placeholder="Postal Code" value={address.postalCode} onChange={handleChange} required />
      <input name="country" placeholder="Country" value={address.country} onChange={handleChange} required />
      <input name="phone" placeholder="Phone" value={address.phone} onChange={handleChange} required />
      <button type="submit">Continue to Payment</button>
    </form>
  );
}

function PaymentForm({ clientSecret, address, paymentIntentId }) {
  const stripe = useStripe();
  const elements = useElements();
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError("");

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      // Payment confirmed by Stripe -> now create the Order in our DB
      // (stock is decremented, commission split, cart cleared server-confirmed)
      try {
        await api.post("/orders", {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: address,
          paymentIntentId: paymentIntent.id,
        });
        clearCart();
        navigate("/orders");
      } catch (err) {
        setError(err.response?.data?.message || "Order creation failed after payment");
      }
    }
    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Payment</h3>
      {error && <p className="error">{error}</p>}
      <PaymentElement />
      <button type="submit" disabled={!stripe || processing} style={{ marginTop: 16 }}>
        {processing ? "Processing..." : "Pay Now"}
      </button>
    </form>
  );
}

export default function Checkout() {
  const { items, subtotal } = useCart();
  const [address, setAddress] = useState({
    fullName: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "", phone: "",
  });
  const [step, setStep] = useState("address"); // address -> payment
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  const [error, setError] = useState("");

  const startPayment = async () => {
    setError("");
    try {
      const { data } = await api.post("/payments/create-payment-intent", {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.paymentIntentId);
      setStep("payment");
    } catch (err) {
      setError(err.response?.data?.message || "Could not start payment. Please try again.");
    }
  };

  if (!items.length) return <div className="container"><h2>Your cart is empty</h2></div>;

  return (
    <div className="container" style={{ maxWidth: 500, margin: "24px auto" }}>
      <h2>Checkout</h2>
      <p>Subtotal: <strong>{formatINR(subtotal)}</strong></p>
      {error && <p className="error">{error}</p>}

      {step === "address" && <AddressForm address={address} setAddress={setAddress} onNext={startPayment} />}

      {step === "payment" && clientSecret && (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <PaymentForm clientSecret={clientSecret} address={address} paymentIntentId={paymentIntentId} />
        </Elements>
      )}
    </div>
  );
}
