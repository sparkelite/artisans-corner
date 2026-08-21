const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifies the JWT sent in the Authorization header and attaches the user to req.
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// Usage: requireRole("vendor") or requireRole("admin")
const requireRole = (...roles) => (req, res, next) => {
  const hasRole = req.user.roles.some((r) => roles.includes(r));
  if (!hasRole) {
    return res.status(403).json({ message: `Access denied. Requires role: ${roles.join(" or ")}` });
  }
  next();
};

module.exports = { protect, requireRole };
