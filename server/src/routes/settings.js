import express from "express";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import { getSettings, updateSettings } from "../controller/settings.js";

const router = express.Router();

// Public route to get settings
router.get("/", getSettings);

// Admin only route to update settings
router.put("/", requireSignIn, isAdmin, updateSettings);

export default router;