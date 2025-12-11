import express from "express";
import { getAdminAnalytics, getCalendarData, blockDates, unblockDates } from "../controller/dashboardController.js";
// import { verifyAdmin, verifyEmployee } from "../middlewares/auth.js"; // Assuming middleware exists

const router = express.Router();

// Admin Routes
router.get("/admin/analytics", getAdminAnalytics);
// router.get("/admin/analytics", verifyAdmin, getAdminAnalytics); // Enable auth later

// Employee/Owner Routes
router.get("/calendar", getCalendarData);
router.post("/calendar/block", blockDates);
router.delete("/calendar/block/:id", unblockDates);

export default router;
