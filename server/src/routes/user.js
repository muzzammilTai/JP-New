import express from "express";
import { registerController, loginController, getAllUsers, getActiveUsers, updateAvatar, uploadAvatarImage, getWishlist, addToWishlist, removeFromWishlist, getProfile, updateProfile, changePassword, listSessions, revokeSession, revokeOtherSessions, updateUserRole, deleteUser, getAnalytics } from "../controller/user.js";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import {
  redirectToGoogle,
  handleGoogleCallback,
  redirectToFacebook,
  handleFacebookCallback
} from "../controller/oauth.js";

const app = express.Router();

app.post("/register", registerController);
app.post("/login", loginController);

// OAuth routes
app.get("/google", redirectToGoogle);
app.get("/google/callback", handleGoogleCallback);
app.get("/facebook", redirectToFacebook);
app.get("/facebook/callback", handleFacebookCallback);

app.get("/user-auth", requireSignIn, (req, res) => {
  res.status(200).send({
    success: true,
    message: "User is authenticated",
    user: req.user,
  });
});

app.get("/admin-auth", requireSignIn, isAdmin, (req, res) => {
  console.log("✅ admin-auth route reached for:", req.user); // <--- ADD THIS

  res.status(200).send({
    ok: true, // <--- THIS MUST EXIST
    success: true,
    message: "Admin is authenticated",
    user: req.user,
  });
});

// Admin user endpoints
app.get("/users", requireSignIn, isAdmin, getAllUsers);
app.get("/users/active", requireSignIn, isAdmin, getActiveUsers);
app.patch("/users/:userId/role", requireSignIn, isAdmin, updateUserRole);
app.delete("/users/:userId", requireSignIn, isAdmin, deleteUser);
app.get("/analytics", requireSignIn, isAdmin, getAnalytics);

// User profile endpoints
app.get("/me", requireSignIn, getProfile);
app.put("/me", requireSignIn, updateProfile);
app.put("/me/avatar", requireSignIn, updateAvatar);
app.post("/me/avatar/upload", requireSignIn, uploadAvatarImage);

// Password
app.post("/me/change-password", requireSignIn, changePassword);

// Sessions
app.get("/me/sessions", requireSignIn, listSessions);
app.delete("/me/sessions/:token", requireSignIn, revokeSession);
app.delete("/me/sessions", requireSignIn, revokeOtherSessions);

// Wishlist endpoints
app.get("/me/wishlist", requireSignIn, getWishlist);
app.post("/me/wishlist", requireSignIn, addToWishlist);
app.delete("/me/wishlist/:accommodationId", requireSignIn, removeFromWishlist);


export default app;
