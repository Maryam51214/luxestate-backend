const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// ── Protect Route — must be logged in ──
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
};

// ── Admin Only ──
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admins only.",
    });
  }
  next();
};

// ── Agent or Admin ──
const agentOrAdmin = (req, res, next) => {
  if (!["agent", "admin"].includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Agents or admins only.",
    });
  }
  next();
};

module.exports = { protect, adminOnly, agentOrAdmin };