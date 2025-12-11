import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Upload, Check, X, MapPin } from 'lucide-react';
import MapPicker from '../MapPicker';
import { AMENITIES, defaultAmenitiesState } from '../../data/amenities';

const AccommodationForm = ({ initialData, onCancel, onSuccess }) => {
    const isEdit = !!initialData;
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [categories, setCategories] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        location: initialData?.location || '',
        description: initialData?.description || '',
        price: initialData?.price || '',
        guest: initialData?.guest || '',
        bedrooms: initialData?.bedrooms || '',
        bathrooms: initialData?.bathrooms || '',
        category: initialData?.category?._id || initialData?.category || '',
        isAvailable: initialData?.isAvailable ?? true,
        images: initialData?.images || [],
        coordinates: initialData?.coordinates || null,
        amenities: initialData?.amenities || defaultAmenitiesState(),
        nearArea: initialData?.nearArea || [],
    });

    // Nearby Places Temporary State
    const [nearName, setNearName] = useState('');
    const [nearDist, setNearDist] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const { data } = await api.get('/api/category/get-category');
            setCategories(data.category || []);
        } catch (error) {
            console.error("Failed to load categories", error);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAmenityChange = (key) => {
        setFormData(prev => ({
            ...prev,
            amenities: { ...prev.amenities, [key]: !prev.amenities[key] }
        }));
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        setUploading(true);
        try {
            const uploadPromises = files.map(async (file) => {
                const formData = new FormData();
                formData.append("file", file);
                const { data } = await api.post(`/api/media/upload`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                return data.asset.url;
            });
            const urls = await Promise.all(uploadPromises);
            setFormData(prev => ({ ...prev, images: [...prev.images, ...urls] }));
            toast.success(`${urls.length} images uploaded`);
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload images");
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const addNearby = () => {
        if (!nearName) return;
        setFormData(prev => ({
            ...prev,
            nearArea: [...prev.nearArea, { name: nearName, distance: nearDist }]
        }));
        setNearName('');
        setNearDist('');
    };

    const removeNearby = (index) => {
        setFormData(prev => ({
            ...prev,
            nearArea: prev.nearArea.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Validation
        if (!formData.title || !formData.price || !formData.images.length) {
            toast.error("Title, Price and at least 1 Image are required");
            setLoading(false);
            return;
        }

        const payload = {
            ...formData,
            price: Number(formData.price),
            guest: Number(formData.guest),
            bedrooms: Number(formData.bedrooms),
            bathrooms: Number(formData.bathrooms),
            accommodationType: 'farmstay' // Default
        };

        try {
            if (isEdit) {
                await api.put(`/api/accommodation/update/${initialData._id}`, payload);
                toast.success("Property updated successfully");
            } else {
                await api.post('/api/accommodation/create', payload);
                toast.success("Property created successfully");
            }
            onSuccess();
        } catch (error) {
            console.error("Submit failed", error);
            toast.error(error.response?.data?.message || "Operation failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-serif font-bold">
                    {isEdit ? 'Edit Property' : 'Add New Property'}
                </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 pb-20">
                {/* Basic Info */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Basic Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className="label">Property Title</label>
                            <input name="title" value={formData.title} onChange={handleChange} className="input-field" placeholder="e.g. Riverside Villa" />
                        </div>
                        <div className="col-span-2">
                            <label className="label">Description</label>
                            <textarea name="description" value={formData.description} onChange={handleChange} className="input-field h-32" placeholder="Describe the property..." />
                        </div>
                        <div>
                            <label className="label">Location (Address)</label>
                            <input name="location" value={formData.location} onChange={handleChange} className="input-field" placeholder="e.g. Navsari, Gujarat" />
                        </div>
                        <div>
                            <label className="label">Category</label>
                            <select name="category" value={formData.category} onChange={handleChange} className="input-field">
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Pricing & Capacity */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Details</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div>
                            <label className="label">Price (Per Night)</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                            <label className="label">Guests (Max)</label>
                            <input type="number" name="guest" value={formData.guest} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                            <label className="label">Bedrooms</label>
                            <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                            <label className="label">Bathrooms</label>
                            <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} className="input-field" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={(e) => setFormData(prev => ({ ...prev, isAvailable: e.target.checked }))} className="w-5 h-5 accent-black" />
                            <span className="font-medium">Available for Booking</span>
                        </label>
                    </div>
                </div>

                {/* Media */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {formData.images.map((url, i) => (
                            <div key={i} className="relative aspect-square rounded-lg overflow-hidden group border border-gray-100">
                                <img src={url} alt="" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => removeImage(i)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-black hover:bg-gray-50 transition-colors">
                            <Upload size={24} className="text-gray-400" />
                            <span className="text-xs text-gray-500 mt-2">{uploading ? 'Uploading...' : 'Upload Images'}</span>
                            <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                        </label>
                    </div>
                </div>

                {/* Location Map */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Exact Location</h3>
                    <MapPicker
                        value={formData.coordinates}
                        onChange={(coords) => setFormData(prev => ({ ...prev, coordinates: coords }))}
                    />
                </div>

                {/* Amenities */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Amenities</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {AMENITIES.map(({ key, label, icon: Icon }) => (
                            <label key={key} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-colors ${formData.amenities[key] ? 'border-black bg-black text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-600'}`}>
                                <input type="checkbox" checked={!!formData.amenities[key]} onChange={() => handleAmenityChange(key)} className="hidden" />
                                <Icon size={18} />
                                <span className="text-sm font-medium">{label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Nearby Places */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Nearby Places</h3>
                    <div className="flex gap-4 mb-4">
                        <input value={nearName} onChange={e => setNearName(e.target.value)} placeholder="Place Name (e.g. Beach)" className="input-field flex-1" />
                        <input value={nearDist} onChange={e => setNearDist(e.target.value)} placeholder="Distance (e.g. 2km)" className="input-field w-32" />
                        <button type="button" onClick={addNearby} className="btn-black px-4 rounded-lg">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {formData.nearArea.map((near, i) => (
                            <div key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                                <span>{near.name} ({near.distance})</span>
                                <button type="button" onClick={() => removeNearby(i)}><X size={14} /></button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex justify-end gap-4">
                    <button type="button" onClick={onCancel} className="px-6 py-3 border border-gray-300 rounded-xl font-bold hover:bg-gray-50">Cancel</button>
                    <button type="submit" disabled={loading} className="px-8 py-3 bg-black text-white rounded-xl font-bold hover:bg-neutral-800 shadow-lg disabled:opacity-50">
                        {loading ? 'Saving...' : (isEdit ? 'Update Property' : 'Create Property')}
                    </button>
                </div>
            </form>

            <style jsx>{`
                .label { @apply block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2; }
                .input-field { @apply w-full p-3 border border-gray-200 rounded-xl text-black bg-white focus:outline-none focus:border-secondary transition-colors; }
                .btn-black { @apply bg-black text-white hover:bg-neutral-800 transition-colors; }
            `}</style>
        </div>
    );
};

export default AccommodationForm;
