import express from "express";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import { 
  createBooking, 
  getUserBookings, 
  getAllBookings, 
  updateBookingStatus, 
  cancelBooking,
  updateAvailability,
  checkAvailability,
  createRazorpayOrder
} from "../controller/booking.js";

const router = express.Router();

// Create a new booking
router.post("/create-booking", requireSignIn, createBooking);

// Get user's bookings
router.get("/user-bookings", requireSignIn, getUserBookings);

// Get all bookings (admin only)
router.get("/all-bookings", requireSignIn, isAdmin, getAllBookings);

// Update booking status (admin only)
router.patch("/update-status/:bookingId", requireSignIn, isAdmin, updateBookingStatus);

// Cancel booking
router.delete("/cancel/:bookingId", requireSignIn, cancelBooking);

// Update accommodation availability
router.patch("/update-availability", requireSignIn, isAdmin, updateAvailability);

// Check availability
router.post("/check-availability", checkAvailability);

// Create Razorpay order (safe if not configured)
router.post("/create-order", requireSignIn, createRazorpayOrder);

export default router;
