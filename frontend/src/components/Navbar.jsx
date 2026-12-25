import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout, isVendor } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-header">
        <Link to="/" className="brand" onClick={closeMenu}>Artisan's Corner</Link>
        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
      <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
        <Link to="/" onClick={closeMenu}>Shop</Link>
        <Link to="/cart" onClick={closeMenu}>Cart ({itemCount})</Link>
        {user ? (
          <>
            {isVendor ? (
              <>
                <Link to="/dashboard/seller" onClick={closeMenu}>Seller Dashboard</Link>
                <Link to="/dashboard/seller/orders" onClick={closeMenu}>Store Orders</Link>
              </>
            ) : (
              <Link to="/become-seller" onClick={closeMenu}>Become a Seller</Link>
            )}
            <Link to="/orders" onClick={closeMenu}>My Orders</Link>
            <a
              onClick={() => {
                logout();
                closeMenu();
                navigate("/");
              }}
              style={{ cursor: "pointer" }}
            >
              Logout ({user.name})
            </a>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu}>Login</Link>
            <Link to="/register" onClick={closeMenu}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
