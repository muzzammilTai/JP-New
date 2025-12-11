import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Upload, Plus, Trash } from 'lucide-react';

const PropertyForm = ({ onClose, onSuccess, initialData }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        location: '',
        accommodationType: 'suite', // or cottage, villa
        guest: 2,
        bedroom: 1,
        bathroom: 1,
        size: '',
        images: [],
        amenities: [],
        nearArea: []
    });
    const [loading, setLoading] = useState(false);
    const [newAmenity, setNewAmenity] = useState('');
    const [newArea, setNewArea] = useState({ name: '', distance: '' });

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                // Ensure arrays are initialized
                images: initialData.images || [],
                amenities: initialData.amenities || [],
                nearArea: initialData.nearArea || []
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e) => {
        // Implement Cloudinary upload widget or simple URL input for now
        // For simplicity in this iteration, let's assume we paste URLs or implement a basic file reader
        // Real implementation should use the uploadAvatar logic adapted for properties
        const files = Array.from(e.target.files);
        // This is a placeholder for actual file upload logic
        // In a real app, you'd upload to Cloudinary here
        alert("Image upload implementation requires Cloudinary widget integration. For now, please edit code to add specific URLs or implement full file upload.");
    };

    const handleAddAmenity = () => {
        if (!newAmenity.trim()) return;
        setFormData(prev => ({
            ...prev,
            amenities: [...prev.amenities, newAmenity]
        }));
        setNewAmenity('');
    };

    const handleAddArea = () => {
        if (!newArea.name.trim()) return;
        setFormData(prev => ({
            ...prev,
            nearArea: [...prev.nearArea, newArea]
        }));
        setNewArea({ name: '', distance: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData) {
                await axios.put(`/accommodation/update/${initialData._id}`, formData);
            } else {
                await axios.post('/accommodation/create', formData);
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to save property");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <div className="bg-primary border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-2xl">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full"
                >
                    <X size={24} className="text-white" />
                </button>

                <div className="p-8">
                    <h2 className="text-2xl font-serif text-white mb-6">
                        {initialData ? 'Edit Property' : 'Add New Property'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Title</label>
                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Type</label>
                                <select
                                    name="accommodationType"
                                    value={formData.accommodationType}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                                >
                                    <option value="suite" className="bg-primary">Suite</option>
                                    <option value="cottage" className="bg-primary">Cottage</option>
                                    <option value="villa" className="bg-primary">Villa</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Price (₹)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Location</label>
                                <input
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                                required
                            />
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs text-gray-500">Guests</label>
                                <input type="number" name="guest" value={formData.guest} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-gray-500">Bedrooms</label>
                                <input type="number" name="bedroom" value={formData.bedroom} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-gray-500">Bathrooms</label>
                                <input type="number" name="bathroom" value={formData.bathroom} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-gray-500">Size (sq ft)</label>
                                <input type="text" name="size" value={formData.size} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                            </div>
                        </div>

                        {/* Amenities */}
                        <div>
                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2 block">Amenities</label>
                            <div className="flex gap-2 mb-2">
                                <input
                                    value={newAmenity}
                                    onChange={(e) => setNewAmenity(e.target.value)}
                                    placeholder="Add amenity..."
                                    className="flex-grow bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white"
                                />
                                <button type="button" onClick={handleAddAmenity} className="bg-secondary text-primary px-4 rounded-lg font-bold"><Plus /></button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {formData.amenities.map((item, idx) => (
                                    <span key={idx} className="bg-white/10 px-3 py-1 rounded-full text-sm flex items-center gap-2 text-gray-300">
                                        {item}
                                        <button type="button" onClick={() => setFormData(prev => ({ ...prev, amenities: prev.amenities.filter((_, i) => i !== idx) }))} className="hover:text-red-400"><X size={12} /></button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-secondary text-primary font-bold py-4 rounded-xl uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Property'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PropertyForm;
