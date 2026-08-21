import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/mine").then((res) => setOrders(res.data));
  }, []);

  if (!orders.length) return <div className="container"><h2>No orders yet</h2></div>;

  return (
    <div className="container">
      <h2>My Orders</h2>
      {orders.map((o) => (
        <div key={o._id} className="summary-box" style={{ maxWidth: 600 }}>
          <p><strong>Order #{o._id.slice(-6)}</strong> — {new Date(o.createdAt).toLocaleDateString()}</p>
          <p>Status: {o.orderStatus} | Payment: {o.paymentStatus}</p>
          {o.items.map((item, idx) => (
            <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
              <span>{item.name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <p style={{ marginTop: 8 }}><strong>Total: ${o.totalAmount.toFixed(2)}</strong></p>
        </div>
      ))}
    </div>
  );
}
