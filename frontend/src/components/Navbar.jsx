import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout, isVendor } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">Artisan's Corner</Link>
      <div>
        <Link to="/">Shop</Link>
        <Link to="/cart">Cart ({itemCount})</Link>
        {user ? (
          <>
            {isVendor ? (
              <>
                <Link to="/dashboard/seller">Seller Dashboard</Link>
                <Link to="/dashboard/seller/orders">Store Orders</Link>
              </>
            ) : (
              <Link to="/become-seller">Become a Seller</Link>
            )}
            <Link to="/orders">My Orders</Link>
            <a
              onClick={() => {
                logout();
                navigate("/");
              }}
              style={{ cursor: "pointer" }}
            >
              Logout ({user.name})
            </a>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
