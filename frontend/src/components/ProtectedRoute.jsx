import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wrap a route element: requireVendor=true also checks the "vendor" role.
export default function ProtectedRoute({ children, requireVendor = false }) {
  const { user, isVendor } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (requireVendor && !isVendor) return <Navigate to="/become-seller" replace />;
  return children;
}
