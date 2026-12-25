import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import BrandLogo from "./components/BrandLogo";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BecomeSeller from "./pages/BecomeSeller";
import SellerDashboard from "./pages/SellerDashboard";
import Orders from "./pages/Orders";
import VendorOrders from "./pages/VendorOrders";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/become-seller" element={<ProtectedRoute><BecomeSeller /></ProtectedRoute>} />
        <Route
          path="/dashboard/seller"
          element={
            <ProtectedRoute requireVendor>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/seller/orders"
          element={
            <ProtectedRoute requireVendor>
              <VendorOrders />
            </ProtectedRoute>
          }
        />
      </Routes>
      <footer className="royal-footer">
        <div className="royal-footer-brand">
          <BrandLogo size={34} showWordmark subtitle="Royal Craft House" light />
        </div>
        <p style={{ margin: "6px 0 0" }}>Handcrafted with heritage &bull; Curated for collectors worldwide</p>
      </footer>
    </>
  );
}
