import Booking from "../models/booking.js";
import Accommodation from "../models/accommodation.js";
import Razorpay from "razorpay";

let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  try {
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  } catch (_) {
    razorpay = null;
  }
}

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { postId, bookingDate, transactionId, checkInDate, checkOutDate, guests, totalAmount } = req.body;
    const userId = req.user._id;

    const accommodation = await Accommodation.findById(postId);
    if (!accommodation) {
      return res.status(404).json({ message: "Accommodation not found" });
    }

    if (!accommodation.isAvailable) {
      return res.status(400).json({ message: "Accommodation is not available" });
    }

    const booking = new Booking({
      user: userId,
      accommodation: postId,
      bookingDate: bookingDate || new Date(),
      transactionId,
      checkInDate: checkInDate || new Date(),
      checkOutDate: checkOutDate || new Date(Date.now() + 24*60*60*1000),
      guests: guests || 1,
      totalAmount: totalAmount || accommodation.price || 0,
      status: "confirmed",
      paymentStatus: transactionId ? "paid" : "pending",
    });

    await booking.save();

    accommodation.isAvailable = false;
    await accommodation.save();

    res.status(201).json({ message: "Booking created successfully", booking });
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const bookings = await Booking.find({ user: userId })
      .populate("accommodation", "title price image location")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("user", "name email")
      .populate("accommodation", "title price location")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    console.error("Get all bookings error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(bookingId, { status }, { new: true });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.status(200).json({ message: "Booking status updated successfully", booking });
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;

    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    await Accommodation.findByIdAndUpdate(booking.accommodation, { isAvailable: true });
    await Booking.findByIdAndDelete(bookingId);

    res.status(200).json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateAvailability = async (req, res) => {
  try {
    const { postId, isAvailable } = req.body;

    const accommodation = await Accommodation.findByIdAndUpdate(postId, { isAvailable }, { new: true });
    if (!accommodation) return res.status(404).json({ message: "Accommodation not found" });

    res.status(200).json({ message: "Availability updated successfully", accommodation });
  } catch (error) {
    console.error("Update availability error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkAvailability = async (req, res) => {
  try {
    const { accommodationId, propertyName, cottageId, checkInDate, checkOutDate, guests } = req.body;

    if (!checkInDate || !checkOutDate || !guests) {
      return res.status(400).json({ message: "checkInDate, checkOutDate, and guests are required" });
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Invalid date range" });
    }

    const isAccommodationAvailable = async (acc) => {
      if (!acc.isAvailable) return false;
      if (acc.guest < guests) return false;
      const overlapping = await Booking.exists({ accommodation: acc._id, checkInDate: { $lt: end }, checkOutDate: { $gt: start } });
      return !overlapping;
    };

    if (cottageId) {
      const cottage = await Accommodation.findById(cottageId);
      if (!cottage) return res.status(404).json({ message: "Cottage not found" });
      const available = await isAccommodationAvailable(cottage);
      return res.status(200).json({ available, accommodations: available ? [cottage] : [] });
    }

    if (accommodationId) {
      const acc = await Accommodation.findById(accommodationId);
      if (!acc) return res.status(404).json({ message: "Accommodation not found" });
      const available = await isAccommodationAvailable(acc);
      return res.status(200).json({ available, accommodations: available ? [acc] : [] });
    }

    if (propertyName && typeof propertyName === 'string' && propertyName.trim().toLowerCase().includes('jp farm')) {
      const cottages = await Accommodation.find({ accommodationType: 'cottage', location: { $regex: 'jp\\s*farm', $options: 'i' } });
      const results = [];
      for (const acc of cottages) if (await isAccommodationAvailable(acc)) results.push(acc);
      return res.status(200).json({ available: results.length > 0, accommodations: results });
    }

    const all = await Accommodation.find({ isAvailable: true, guest: { $gte: guests } });
    const results = [];
    for (const acc of all) if (await isAccommodationAvailable(acc)) results.push(acc);
    return res.status(200).json({ available: results.length > 0, accommodations: results });
  } catch (error) {
    console.error("Check availability error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    if (!razorpay) return res.status(200).json({ disabled: true, message: 'Razorpay not configured' });
    const { amount, currency = 'INR', receipt } = req.body || {};
    const order = await razorpay.orders.create({ amount: Math.max(1, Math.floor(amount || 0)), currency, receipt: receipt || `rcpt_${Date.now()}` });
    res.json({ order });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  }
};
