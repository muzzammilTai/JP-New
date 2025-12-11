import userModel from "../models/user.js";
import Accommodation from "../models/accommodation.js";
import Booking from "../models/booking.js";
import session from "../models/session.js";
import bcrypt from "bcrypt";
import JWT from "jsonwebtoken";
import cloudinary from "../config/cloudinary.js";

// User registration and login controllers
export const registerController = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const loginController = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Fill all the required fields" });
  }

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not Registered" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = JWT.sign({ _id: user._id }, process.env.JWT_SECRET);
    const newSession = new session({
      email,
      token,
    });

    await newSession.save();

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || "",
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update profile avatar (URL-based)
export const updateAvatar = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { avatar } = req.body || {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!avatar || typeof avatar !== 'string') return res.status(400).json({ message: "avatar URL required" });

    const updated = await userModel.findByIdAndUpdate(userId, { avatar }, { new: true }).select("name email role avatar");
    if (!updated) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "Avatar updated", user: updated });
  } catch (error) {
    console.error("Update avatar error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Upload avatar (file or data URL) and set as profile picture
export const uploadAvatarImage = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const file = req.files?.file;
    const dataUrl = req.body?.dataUrl;
    if (!file && !dataUrl) {
      return res.status(400).json({ message: "Provide a file or dataUrl" });
    }

    let result;
    if (file) {
      result = await cloudinary.uploader.upload(file.tempFilePath, {
        folder: "farmstay-booking/avatars",
        resource_type: "image",
        transformation: [{ width: 512, height: 512, crop: "fill", gravity: "auto" }],
      });
    } else {
      result = await cloudinary.uploader.upload(dataUrl, {
        folder: "farmstay-booking/avatars",
        resource_type: "image",
        transformation: [{ width: 512, height: 512, crop: "fill", gravity: "auto" }],
      });
    }

    const avatarUrl = result.secure_url;
    const updated = await userModel.findByIdAndUpdate(userId, { avatar: avatarUrl }, { new: true }).select("name email role avatar");
    if (!updated) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "Avatar uploaded", user: updated, avatar: avatarUrl });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin: list all registered users
export const getAllUsers = async (req, res) => {
  try {
    const users = await userModel
      .find({})
      .select("name email role provider avatar")
      .lean();
    res.status(200).json({ users });
  } catch (error) {
    console.error("List users error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin: list active users (those with active sessions)
export const getActiveUsers = async (req, res) => {
  try {
    const sessions = await session.find({}).lean();
    const emails = Array.from(new Set((sessions || []).map((s) => s.email).filter(Boolean)));
    const users = await userModel
      .find({ email: { $in: emails } })
      .select("name email role provider avatar")
      .lean();
    res.status(200).json({ users, activeCount: users.length, sessionCount: sessions.length });
  } catch (error) {
    console.error("List active users error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Wishlist: get current user's saved accommodations
export const getWishlist = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await userModel.findById(userId).populate("wishlist", "title price images location slug").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ wishlist: user.wishlist || [] });
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Wishlist: add accommodation
export const addToWishlist = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { accommodationId } = req.body || {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!accommodationId) return res.status(400).json({ message: "accommodationId is required" });

    const exists = await Accommodation.exists({ _id: accommodationId });
    if (!exists) return res.status(404).json({ message: "Accommodation not found" });

    const updated = await userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { wishlist: accommodationId } },
      { new: true }
    ).select("_id wishlist");
    res.status(200).json({ message: "Added to wishlist", wishlist: updated.wishlist });
  } catch (error) {
    console.error("Add to wishlist error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Wishlist: remove accommodation
export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { accommodationId } = req.params || {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!accommodationId) return res.status(400).json({ message: "accommodationId is required" });

    const updated = await userModel.findByIdAndUpdate(
      userId,
      { $pull: { wishlist: accommodationId } },
      { new: true }
    ).select("_id wishlist");
    res.status(200).json({ message: "Removed from wishlist", wishlist: updated.wishlist });
  } catch (error) {
    console.error("Remove from wishlist error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get current user's profile
export const getProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await userModel.findById(userId).select("name email role avatar provider phone").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update profile (name only)
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { name, phone, avatar } = req.body || {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: "Valid name is required" });
    }
    const updates = { name: name.trim() };
    if (typeof phone === 'string') updates.phone = phone.trim();
    if (typeof avatar === 'string') updates.avatar = avatar.trim();
    const updated = await userModel.findByIdAndUpdate(userId, updates, { new: true }).select("name email role avatar provider phone");
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "Profile updated", user: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Change password (local provider only)
export const changePassword = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { currentPassword, newPassword } = req.body || {};
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!currentPassword || !newPassword) return res.status(400).json({ message: "currentPassword and newPassword are required" });
    const user = await userModel.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.provider && user.provider !== 'local') {
      return res.status(400).json({ message: "Password change not available for social login accounts" });
    }
    const ok = await bcrypt.compare(currentPassword, user.password || "");
    if (!ok) return res.status(400).json({ message: "Current password is incorrect" });
    if (newPassword.length < 6) return res.status(400).json({ message: "New password must be at least 6 characters" });
    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();
    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Sessions: list active sessions for current user
export const listSessions = async (req, res) => {
  try {
    const email = req.user?.email;
    const currentToken = req.headers.authorization?.replace('Bearer ', '');
    if (!email) return res.status(401).json({ message: "Unauthorized" });
    const sessions = await session.find({ email }).select('email token').lean();
    res.status(200).json({ sessions, currentToken });
  } catch (error) {
    console.error("List sessions error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Sessions: revoke a specific session token
export const revokeSession = async (req, res) => {
  try {
    const email = req.user?.email;
    const { token } = req.params || {};
    if (!email) return res.status(401).json({ message: "Unauthorized" });
    if (!token) return res.status(400).json({ message: "token is required" });
    await session.deleteOne({ email, token });
    res.status(200).json({ message: "Session revoked" });
  } catch (error) {
    console.error("Revoke session error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Sessions: revoke all other sessions except current
export const revokeOtherSessions = async (req, res) => {
  try {
    const email = req.user?.email;
    const currentToken = req.headers.authorization?.replace('Bearer ', '');
    if (!email) return res.status(401).json({ message: "Unauthorized" });
    if (!currentToken) return res.status(400).json({ message: "Missing token" });
    await session.deleteMany({ email, token: { $ne: currentToken } });
    res.status(200).json({ message: "Other sessions revoked" });
  } catch (error) {
    console.error("Revoke other sessions error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin: update a user's role
export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body || {};
    if (!userId) return res.status(400).json({ message: "userId is required" });
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ message: "role must be 'user' or 'admin'" });
    const updated = await userModel.findByIdAndUpdate(userId, { role }, { new: true }).select('name email role provider avatar');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'Role updated', user: updated });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


// Admin: Delete a user
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "userId is required" });

    const deletedUser = await userModel.findByIdAndDelete(userId);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });

    // Cleanup sessions
    await session.deleteMany({ email: deletedUser.email });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin: Get Dashboard Analytics
export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await userModel.countDocuments({});
    const totalAccommodations = await Accommodation.countDocuments({});
    const totalBookings = await Booking.countDocuments({});

    // Aggregation for revenue
    const revenueAgg = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    res.status(200).json({
      totalUsers,
      totalAccommodations,
      totalBookings,
      totalRevenue
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
