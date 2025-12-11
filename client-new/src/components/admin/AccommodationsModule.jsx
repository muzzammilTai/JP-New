import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, Plus, MapPin, Edit, Trash2, Home, BedDouble, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AccommodationsModule = ({ onEdit, onCreate }) => {
    const [accommodations, setAccommodations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAccommodations();
    }, []);

    const fetchAccommodations = async () => {
        try {
            const { data } = await api.get('/api/accommodation/get-all-accommodation');
            setAccommodations(data.data?.accommodations || []);
        } catch (error) {
            console.error("Failed to load accommodations", error);
            toast.error("Failed to load accommodations");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this property? This cannot be undone.")) return;
        try {
            await api.delete(`/api/accommodation/delete/${id}`);
            toast.success("Property deleted successfully");
            setAccommodations(prev => prev.filter(a => a._id !== id));
        } catch (error) {
            console.error("Delete failed", error);
            toast.error("Failed to delete property");
        }
    };

    const filtered = accommodations.filter(a =>
        a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.location?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="h-64 flex items-center justify-center">Loading Properties...</div>;

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search properties..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/5"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button
                    onClick={onCreate}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors shadow-lg"
                >
                    <Plus size={18} />
                    <span>Add New Property</span>
                </button>
            </div>

            {/* Grid View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((stay) => (
                    <div key={stay._id} className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                        {/* Image */}
                        <div className="relative h-48 overflow-hidden">
                            <img
                                src={stay.images?.[0] || 'https://placehold.co/600x400?text=No+Image'}
                                alt={stay.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                                ₹{stay.price?.toLocaleString()}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="text-secondary text-xs uppercase font-bold tracking-wider mb-1">
                                        {stay.accommodationType || 'Villa'}
                                    </p>
                                    <h3 className="font-serif font-bold text-lg leading-tight mb-2">{stay.title}</h3>
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-gray-500 text-xs">
                                    <MapPin size={14} /> {stay.location}
                                </div>
                                <div className="flex items-center gap-4 text-gray-400 text-xs">
                                    <div className="flex items-center gap-1"><Users size={14} /> {stay.guest || '-'} Guests</div>
                                    <div className="flex items-center gap-1"><BedDouble size={14} /> {stay.bedrooms || '-'} Beds</div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-gray-50">
                                <button
                                    onClick={() => onEdit(stay)}
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-gray-50 hover:bg-black hover:text-white rounded-lg transition-colors text-sm font-medium"
                                >
                                    <Edit size={16} /> Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(stay._id)}
                                    className="px-3 py-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                    No properties found. Try adding one!
                </div>
            )}
        </div>
    );
};

export default AccommodationsModule;
