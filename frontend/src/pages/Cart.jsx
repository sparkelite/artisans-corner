import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/currency";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="container" style={{ textAlign: "center", paddingTop: 56 }}>
        <span className="eyebrow">Shopping Bag</span>
        <h2>Your bag is empty</h2>
        <div className="gold-divider" />
        <p style={{ color: "var(--ink-muted)", marginBottom: 24 }}>Explore our curated collection of handcrafted treasures.</p>
        <Link to="/" className="btn">Explore Collection</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <span className="eyebrow">Shopping Bag</span>
          <h2>Your Selected Pieces</h2>
        </div>
      </div>
      {items.map((item) => (
        <div className="cart-row" key={item.productId}>
          <img src={item.imageUrl} alt={item.name} />
          <div className="cart-row-info">
            <strong>{item.name}</strong>
            <p className="price" style={{ margin: "4px 0 0" }}>{formatINR(item.price)}</p>
          </div>
          <div className="cart-row-actions">
            <input
              type="number"
              min="1"
              max={item.stock}
              value={item.quantity}
              onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
              style={{ width: 70, margin: 0 }}
            />
            <button className="btn-outline" onClick={() => removeFromCart(item.productId)}>Remove</button>
          </div>
        </div>
      ))}

      <div className="summary-box">
        <h3>Subtotal: {formatINR(subtotal)}</h3>
        <button onClick={() => navigate("/checkout")}>Proceed to Checkout</button>
      </div>
    </div>
  );
}
