import Booking from "../models/booking.js";
import User from "../models/user.js";
import Accommodation from "../models/accommodation.js";

// Admin Dashboard Analytics
export const getAdminAnalytics = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const totalUsers = await User.countDocuments({ role: "user" });
        const totalRevenue = await Booking.aggregate([
            { $match: { paymentStatus: "paid" } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);
        const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email");

        const bookingsByStatus = await Booking.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalBookings,
                totalUsers,
                totalRevenue: totalRevenue[0]?.total || 0,
                recentBookings,
                bookingsByStatus,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Employee/Owner: Get Calendar Data (Bookings + Blocks)
export const getCalendarData = async (req, res) => {
    try {
        const { start, end } = req.query;
        const query = {};
        if (start && end) {
            query.checkInDate = { $gte: new Date(start) };
            query.checkOutDate = { $lte: new Date(end) };
        }

        const events = await Booking.find(query)
            .select("checkInDate checkOutDate status type accommodation user")
            .populate("accommodation", "title")
            .populate("user", "name");

        res.status(200).json({ success: true, data: events });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Employee/Owner: Block Dates
export const blockDates = async (req, res) => {
    try {
        const { accommodationId, checkInDate, checkOutDate, reason } = req.body;

        // Check for overlap
        const existing = await Booking.findOne({
            accommodation: accommodationId,
            status: { $ne: "cancelled" },
            $or: [
                { checkInDate: { $lt: new Date(checkOutDate), $gte: new Date(checkInDate) } },
                { checkOutDate: { $gt: new Date(checkInDate), $lte: new Date(checkOutDate) } }
            ]
        });

        if (existing) {
            return res.status(400).json({ success: false, message: "Dates already booked or blocked" });
        }

        const newBlock = new Booking({
            accommodation: accommodationId,
            checkInDate,
            checkOutDate,
            type: "blocked", // or 'maintenance'
            status: "confirmed",
            user: req.user._id, // The employee/owner blocking it
            blockedBy: req.user._id,
            guests: 1, // Placeholder
            totalAmount: 0,
            transactionId: `BLOCK-${Date.now()}`,
            paymentStatus: "paid" // N/A
        });

        await newBlock.save();
        res.status(201).json({ success: true, message: "Dates blocked successfully", data: newBlock });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Employee/Owner: Unblock Dates (Delete Booking if type is blocked)
export const unblockDates = async (req, res) => {
    try {
        const { id } = req.params;
        const block = await Booking.findById(id);

        if (!block) return res.status(404).json({ success: false, message: "Block not found" });
        if (block.type !== "blocked" && block.type !== "maintenance") {
            return res.status(400).json({ success: false, message: "Cannot delete actual bookings via this endpoint" });
        }

        await Booking.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "Dates unblocked" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
