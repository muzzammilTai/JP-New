import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Search, Filter, CheckCircle, XCircle, Clock,
    MoreHorizontal, Calendar, User, CreditCard
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const BookingsModule = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/api/booking/all-bookings');
            // Support both data formats in case backend wraps it differently
            const list = data.bookings || data;
            setBookings(Array.isArray(list) ? list : []);
        } catch (error) {
            console.error("Failed to load bookings", error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        if (!window.confirm(`Are you sure you want to mark this booking as ${newStatus}?`)) return;

        try {
            await api.patch(`/api/booking/update-status/${id}`, { status: newStatus });
            toast.success(`Booking marked as ${newStatus}`);
            fetchBookings(); // Refresh list
        } catch (error) {
            console.error("Update failed", error);
            toast.error("Failed to update status");
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to CANCEL this booking? This might process a refund depending on policy.")) return;

        try {
            await api.delete(`/api/booking/cancel/${id}`);
            toast.success("Booking cancelled successfully");
            fetchBookings();
        } catch (error) {
            console.error("Cancel failed", error);
            toast.error("Failed to cancel booking");
        }
    };

    // Filter Logic
    const filteredBookings = bookings.filter(b => {
        const matchesStatus = filter === 'all' || b.status?.toLowerCase() === filter;
        const matchesSearch =
            b.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.accommodation?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b._id?.includes(searchTerm);
        return matchesStatus && matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
            case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64">Loading Bookings...</div>;

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by guest, property, or ID..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 placeholder:text-gray-400"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex gap-2 bg-white/50 p-1 rounded-lg border border-gray-100">
                    {['all', 'pending', 'confirmed', 'cancelled'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f
                                ? 'bg-secondary text-primary font-bold shadow-md'
                                : 'text-gray-500 hover:text-black hover:bg-gray-50'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Property & Guest</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Dates</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredBookings.length > 0 ? (
                                filteredBookings.map((booking) => (
                                    <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-gray-200 overflow-hidden">
                                                    {booking.accommodation?.images?.[0] && (
                                                        // eslint-disable-next-line
                                                        <img src={booking.accommodation.images[0]} alt="" className="w-full h-full object-cover" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">{booking.accommodation?.title || 'Unknown Property'}</p>
                                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                                        <User size={12} /> {booking.user?.name || booking.guestName || 'Guest'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-sm text-gray-700">
                                                    <Calendar size={14} className="text-gray-400" />
                                                    <span>{new Date(booking.checkInDate).toLocaleDateString()}</span>
                                                </div>
                                                <div className="text-xs text-gray-500 pl-6">
                                                    to {new Date(booking.checkOutDate).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-serif font-bold text-gray-900">₹{booking.totalAmount?.toLocaleString()}</div>
                                            <div className="text-xs text-green-600 flex items-center gap-1">
                                                <CreditCard size={10} /> Paid
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(booking.status)}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {booking.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(booking._id, 'confirmed')}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg tooltip"
                                                        title="Approve / Confirm"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                )}
                                                {booking.status !== 'cancelled' && (
                                                    <button
                                                        onClick={() => handleCancel(booking._id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                        title="Deny / Cancel"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                )}
                                                <button className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg">
                                                    <MoreHorizontal size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        No bookings found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Simple) */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-xs text-gray-500">Showing {filteredBookings.length} results</span>
                    <div className="flex gap-2">
                        <button disabled className="px-3 py-1 text-xs font-bold text-gray-400 border border-gray-200 rounded bg-white">Prev</button>
                        <button disabled className="px-3 py-1 text-xs font-bold text-gray-400 border border-gray-200 rounded bg-white">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingsModule;
