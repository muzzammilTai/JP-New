import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Save, Upload, Type, Video, Image as ImageIcon } from 'lucide-react';

const HeroModule = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [hero, setHero] = useState({
        type: 'video', // video or image
        videoUrl: '',
        imageUrl: '',
        heading: '',
        subheading: '',
        ctaText: '',
        ctaLink: ''
    });

    useEffect(() => {
        fetchHero();
    }, []);

    const fetchHero = async () => {
        try {
            // Re-using settings endpoint or a specific 'content' endpoint
            // For now, let's assume it's stored under a 'hero' key in settings or a dedicated page doc
            // We'll use a new route /api/content/hero if possible, but let's stick to settings wrapper for simplicity if backend allows,
            // OR create a 'page' document for 'home'.
            // Let's try fetching 'hero' settings.
            const { data } = await api.get('/api/settings/hero');
            if (data) setHero(prev => ({ ...prev, ...data }));
        } catch (error) {
            console.log("No existing hero config found, using defaults.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setHero(prev => ({ ...prev, [name]: value }));
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        const toastId = toast.loading("Uploading...");
        try {
            const { data } = await api.post('/api/media/upload', formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (type === 'video') {
                setHero(prev => ({ ...prev, videoUrl: data.asset.url }));
            } else {
                setHero(prev => ({ ...prev, imageUrl: data.asset.url }));
            }
            toast.success("Uploaded successfully", { id: toastId });
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Upload failed", { id: toastId });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put('/api/settings/hero', hero);
            toast.success("Hero section updated!");
        } catch (error) {
            console.error("Save failed", error);
            toast.error("Failed to update hero section");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-serif font-bold">Hero Section</h2>
                    <p className="text-gray-500">Manage the main banner on the homepage.</p>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl hover:bg-neutral-800 transition-colors shadow-lg font-bold disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* Media Type */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Background Media</h3>
                <div className="flex gap-4">
                    <button
                        onClick={() => setHero(prev => ({ ...prev, type: 'video' }))}
                        className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center gap-2 font-bold transition-all ${hero.type === 'video' ? 'border-secondary bg-secondary/10 text-black' : 'border-gray-100 text-gray-400 hover:border-gray-200'
                            }`}
                    >
                        <Video size={20} /> Video Background
                    </button>
                    <button
                        onClick={() => setHero(prev => ({ ...prev, type: 'image' }))}
                        className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center gap-2 font-bold transition-all ${hero.type === 'image' ? 'border-secondary bg-secondary/10 text-black' : 'border-gray-100 text-gray-400 hover:border-gray-200'
                            }`}
                    >
                        <ImageIcon size={20} /> Static Image
                    </button>
                </div>

                {hero.type === 'video' ? (
                    <div>
                        <label className="label">Video URL (Upload or Direct Link)</label>
                        <div className="flex gap-4">
                            <input
                                name="videoUrl"
                                value={hero.videoUrl}
                                onChange={handleChange}
                                className="input-field flex-1"
                                placeholder="https://..."
                            />
                            <label className="btn-upload">
                                <Upload size={18} /> Upload
                                <input type="file" className="hidden" accept="video/*" onChange={(e) => handleFileUpload(e, 'video')} />
                            </label>
                        </div>
                        {hero.videoUrl && (
                            <div className="mt-4 aspect-video rounded-xl overflow-hidden bg-black">
                                <video src={hero.videoUrl} controls className="w-full h-full" />
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        <label className="label">Image URL</label>
                        <div className="flex gap-4">
                            <input
                                name="imageUrl"
                                value={hero.imageUrl}
                                onChange={handleChange}
                                className="input-field flex-1"
                                placeholder="https://..."
                            />
                            <label className="btn-upload">
                                <Upload size={18} /> Upload
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} />
                            </label>
                        </div>
                        {hero.imageUrl && (
                            <div className="mt-4 aspect-video rounded-xl overflow-hidden bg-gray-100">
                                <img src={hero.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Text Content */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <h3 className="font-bold text-lg border-b border-gray-100 pb-2">Text Content</h3>
                <div className="grid gap-6">
                    <div>
                        <label className="label">Main Heading</label>
                        <input name="heading" value={hero.heading} onChange={handleChange} className="input-field font-serif text-lg" placeholder="Welcome to JP Farmstays" />
                    </div>
                    <div>
                        <label className="label">Subheading / Description</label>
                        <textarea name="subheading" value={hero.subheading} onChange={handleChange} className="input-field h-24" placeholder="Experience luxury..." />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="label">CTA Button Text</label>
                            <input name="ctaText" value={hero.ctaText} onChange={handleChange} className="input-field" placeholder="Book Now" />
                        </div>
                        <div>
                            <label className="label">CTA Link</label>
                            <input name="ctaLink" value={hero.ctaLink} onChange={handleChange} className="input-field" placeholder="/villas" />
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .label { @apply block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2; }
                .input-field { @apply w-full p-3 border border-gray-200 rounded-xl text-black bg-white focus:outline-none focus:border-secondary transition-colors; }
                .btn-upload { @apply cursor-pointer flex items-center gap-2 px-6 bg-black text-white rounded-xl hover:bg-neutral-800 transition-colors font-bold whitespace-nowrap; }
            `}</style>
        </div>
    );
};

export default HeroModule;
