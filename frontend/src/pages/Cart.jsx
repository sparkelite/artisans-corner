import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="container">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Your Cart</h2>
      {items.map((item) => (
        <div className="cart-row" key={item.productId}>
          <img src={item.imageUrl} alt={item.name} />
          <div className="cart-row-info">
            <strong>{item.name}</strong>
            <p className="price" style={{ margin: "4px 0 0" }}>${item.price.toFixed(2)}</p>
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
        <h3>Subtotal: ${subtotal.toFixed(2)}</h3>
        <button onClick={() => navigate("/checkout")}>Proceed to Checkout</button>
      </div>
    </div>
  );
}
