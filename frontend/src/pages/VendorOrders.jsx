import { useEffect, useState } from "react";
import api from "../api/axios";
import { formatINR } from "../utils/currency";

const STATUS_OPTIONS = ["processing", "shipped", "delivered", "cancelled"];

export default function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = () => {
    setError("");
    api.get("/orders/vendor/mine")
      .then((res) => setOrders(res.data))
      .catch(() => setError("Could not load store orders. Please try again."));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus: newStatus });
      loadOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Could not update status");
    }
    setUpdatingId(null);
  };

  if (error) return <div className="container"><div className="error-box"><p className="error">{error}</p><button onClick={loadOrders}>Retry</button></div></div>;
  if (!orders.length) return (
    <div className="container" style={{ textAlign: "center", paddingTop: 56 }}>
      <span className="eyebrow">Boutique Fulfillment</span>
      <h2>No orders for your store yet</h2>
      <div className="gold-divider" />
    </div>
  );

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <span className="eyebrow">Boutique Fulfillment</span>
          <h2>Orders For My Store</h2>
        </div>
      </div>
      {orders.map((o) => {
        // Only show/manage the line items that belong to THIS vendor's store.
        const myItems = o.items.filter((i) => i.vendor); // vendor field always present
        return (
          <div key={o._id} className="summary-box" style={{ maxWidth: 650 }}>
            <p><strong>Order #{o._id.slice(-6)}</strong> — {new Date(o.createdAt).toLocaleDateString()}</p>
            <p>Payment: {o.paymentStatus}</p>

            {myItems.map((item, idx) => (
              <div key={idx} className="order-item-row">
                <span>{item.name} x {item.quantity}</span>
                <span>{formatINR(item.price * item.quantity)} (payout: {formatINR(item.vendorPayout)})</span>
              </div>
            ))}

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
              <label style={{ margin: 0 }}>Order Status:</label>
              <select
                value={o.orderStatus}
                onChange={(e) => handleStatusChange(o._id, e.target.value)}
                disabled={updatingId === o._id}
                style={{ width: "auto", margin: 0 }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {updatingId === o._id && <span>Saving...</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
