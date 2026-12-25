import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import BrandLogo from "./BrandLogo";

export default function Navbar() {
  const { user, logout, isVendor } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-header">
        <Link to="/" onClick={closeMenu} aria-label="Artisan's Corner Home">
          <BrandLogo size={40} showWordmark subtitle="Royal Craft House" light />
        </Link>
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
        <Link to="/" onClick={closeMenu}>Collection</Link>
        <Link to="/cart" onClick={closeMenu}>
          Bag
          <span className="nav-cart-badge">{itemCount}</span>
        </Link>
        {user ? (
          <>
            {isVendor ? (
              <>
                <Link to="/dashboard/seller" onClick={closeMenu}>Atelier</Link>
                <Link to="/dashboard/seller/orders" onClick={closeMenu}>Store Orders</Link>
              </>
            ) : (
              <Link to="/become-seller" onClick={closeMenu}>Open a Boutique</Link>
            )}
            <Link to="/orders" onClick={closeMenu}>Orders</Link>
            <a
              onClick={() => {
                logout();
                closeMenu();
                navigate("/");
              }}
              className="nav-cta"
              style={{ cursor: "pointer" }}
            >
              Sign Out ({user.name.split(" ")[0]})
            </a>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu}>Sign In</Link>
            <Link to="/register" onClick={closeMenu} className="nav-cta">Join the House</Link>
          </>
        )}
      </div>
    </nav>
  );
}
