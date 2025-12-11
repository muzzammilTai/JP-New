import User from "../models/user.js";

// ✅ Middleware to verify JWT token
import jwt from "jsonwebtoken";

export const requireSignIn = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded._id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("JWT Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};


// Optional auth: attaches req.user if a valid token is provided, otherwise continues
export const optionalSignIn = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded._id);
      if (user) req.user = user;
    }
  } catch (error) {
    // ignore invalid token for optional auth
  }
  next();
};

// Middleware to check admin role
export const isAdmin = async (req, res, next) => {
  try {
    const role = req.user?.role;
    const isAdminRole = role === "admin" || role === 1 || role === "1";
    if (!isAdminRole) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required.",
      });
    }

    next();
  } catch (error) {
    console.error("Admin Check Failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error in admin authorization",
    });
  }
};
