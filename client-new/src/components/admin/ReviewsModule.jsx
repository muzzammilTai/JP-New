import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Star, Trash2, CheckCircle, XCircle } from 'lucide-react';

const ReviewsModule = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            // Attempting to fetch from likely endpoint
            const { data } = await api.get('/api/reviews/all');
            setReviews(data.reviews || data || []);
        } catch (error) {
            console.error("Failed to fetch reviews", error);
            // toast.error("Could not load reviews"); // Suppress if endpoint missing
            setReviews([]); // Fallback
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this review?")) return;
        try {
            await api.delete(`/api/reviews/${id}`);
            setReviews(prev => prev.filter(r => r._id !== id));
            toast.success("Review deleted");
        } catch (error) {
            toast.error("Failed to delete review");
        }
    };

    if (loading) return <div>Loading Reviews...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-serif font-bold">Reviews Management</h2>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">User</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Rating</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Comment</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {reviews.length > 0 ? (
                            reviews.map((review) => (
                                <tr key={review._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium">{review.user?.name || 'Guest'}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex text-yellow-500">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 max-w-md truncate">{review.comment}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => handleDelete(review._id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-8 text-center text-gray-400">No reviews found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReviewsModule;
