import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Check, X, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const BookingsTable = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await axios.get('/booking/all-bookings');
            setBookings(res.data.bookings);
        } catch (error) {
            console.error("Failed to fetch bookings", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (bookingId, newStatus) => {
        try {
            await axios.patch(`/booking/update-status/${bookingId}`, { status: newStatus });
            setBookings(bookings.map(b => b._id === bookingId ? { ...b, status: newStatus } : b));
        } catch (error) {
            alert("Failed to update booking status");
        }
    };

    const handleDelete = async (bookingId) => {
        if (!window.confirm("Permanently delete this booking?")) return;
        try {
            await axios.delete(`/booking/cancel/${bookingId}`); // Verify if cancel endpoint deletes or just updates status. Based on backend investigation, it's delete.
            setBookings(bookings.filter(b => b._id !== bookingId));
        } catch (error) {
            alert("Failed to delete booking");
        }
    };

    if (loading) return <div className="text-center py-10 text-white">Loading bookings...</div>;

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="text-gray-400 border-b border-white/10 text-xs uppercase tracking-wider">
                        <th className="p-4 font-bold">Property</th>
                        <th className="p-4 font-bold">Customer</th>
                        <th className="p-4 font-bold">Dates</th>
                        <th className="p-4 font-bold">Status</th>
                        <th className="p-4 font-bold text-right">Amount</th>
                        <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="text-white divide-y divide-white/5">
                    {bookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4">
                                <Link to={`/villas/${booking.accommodation?.slug || booking.accommodation?._id}`} className="hover:text-secondary font-medium block max-w-[150px] truncate">
                                    {booking.accommodation?.title || "Unknown Property"}
                                </Link>
                                <span className="text-xs text-gray-500">{booking.accommodation?.location}</span>
                            </td>
                            <td className="p-4">
                                <div className="font-medium text-sm">{booking.user?.name || "Guest"}</div>
                                <div className="text-xs text-gray-500">{booking.user?.email}</div>
                            </td>
                            <td className="p-4 text-sm">
                                <div><span className="text-gray-500 text-xs">In:</span> {new Date(booking.checkInDate).toLocaleDateString()}</div>
                                <div><span className="text-gray-500 text-xs">Out:</span> {new Date(booking.checkOutDate).toLocaleDateString()}</div>
                            </td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                                        booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                            'bg-red-500/20 text-red-400'
                                    }`}>
                                    {booking.status}
                                </span>
                            </td>
                            <td className="p-4 text-right font-serif">₹{booking.totalAmount?.toLocaleString()}</td>
                            <td className="p-4 text-right flex justify-end gap-2">
                                {booking.status === 'pending' && (
                                    <>
                                        <button
                                            onClick={() => handleStatusUpdate(booking._id, 'confirmed')}
                                            className="p-1.5 bg-green-500/10 text-green-400 rounded hover:bg-green-500/20"
                                            title="Confirm"
                                        >
                                            <Check size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(booking._id, 'cancelled')}
                                            className="p-1.5 bg-red-500/10 text-red-400 rounded hover:bg-red-500/20"
                                            title="Reject"
                                        >
                                            <X size={16} />
                                        </button>
                                    </>
                                )}
                                <button
                                    onClick={() => handleDelete(booking._id)}
                                    className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-red-400 transition-colors"
                                    title="Remove"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default BookingsTable;
