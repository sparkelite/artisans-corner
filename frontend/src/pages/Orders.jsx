import { useEffect, useState } from "react";
import api from "../api/axios";
import { formatINR } from "../utils/currency";

const STATUS_COLORS = {
  processing: "#a15c2d",
  shipped: "#2b6ca1",
  delivered: "#5a8a4a",
  cancelled: "#b3261e",
};

const STATUS_STEPS = ["processing", "shipped", "delivered"];

function StatusTracker({ status }) {
  if (status === "cancelled") {
    return <p style={{ color: STATUS_COLORS.cancelled, fontWeight: "bold" }}>Order Cancelled</p>;
  }
  const currentIndex = STATUS_STEPS.indexOf(status);
  return (
    <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
      {STATUS_STEPS.map((step, idx) => (
        <span
          key={step}
          style={{
            padding: "4px 10px",
            borderRadius: 12,
            fontSize: "0.8rem",
            textTransform: "capitalize",
            background: idx <= currentIndex ? STATUS_COLORS[step] : "#eee",
            color: idx <= currentIndex ? "#fff" : "#999",
          }}
        >
          {step}
        </span>
      ))}
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = () => {
    setError("");
    api.get("/orders/mine")
      .then((res) => setOrders(res.data))
      .catch(() => setError("Could not load orders. Please try again."));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!confirm("Cancel this order? This cannot be undone.")) return;
    setCancellingId(orderId);
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      loadOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Could not cancel order");
    }
    setCancellingId(null);
  };

  if (error) return <div className="container"><div className="error-box"><p className="error">{error}</p><button onClick={loadOrders}>Retry</button></div></div>;
  if (!orders.length) return (
    <div className="container" style={{ textAlign: "center", paddingTop: 56 }}>
      <span className="eyebrow">Order History</span>
      <h2>No orders yet</h2>
      <div className="gold-divider" />
      <p style={{ color: "var(--ink-muted)" }}>Your acquired handcrafted pieces will appear here.</p>
    </div>
  );

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <span className="eyebrow">Order History</span>
          <h2>My Orders</h2>
        </div>
      </div>
      {orders.map((o) => (
        <div key={o._id} className="summary-box" style={{ maxWidth: 600 }}>
          <p><strong>Order #{o._id.slice(-6)}</strong> — {new Date(o.createdAt).toLocaleDateString()}</p>
          <p>Payment: {o.paymentStatus}</p>
          <StatusTracker status={o.orderStatus} />
          {o.items.map((item, idx) => (
            <div key={idx} className="order-item-row">
              <span>{item.name} x {item.quantity}</span>
              <span>{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
          <p style={{ marginTop: 8 }}><strong>Total: {formatINR(o.totalAmount)}</strong></p>
          {o.orderStatus === "processing" && (
            <button
              className="btn-outline"
              onClick={() => handleCancel(o._id)}
              disabled={cancellingId === o._id}
              style={{ marginTop: 10 }}
            >
              {cancellingId === o._id ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
