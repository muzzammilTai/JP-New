import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Save, Upload, Globe, Palette, Type, Share2, Layout } from 'lucide-react';

const SettingsModule = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        siteName: "",
        footerText: "",
        logo: "",
        favicon: "",
        primaryColor: "#F5B92A",
        secondaryColor: "#2f2f2f",
        accentColor: "#FFFEFA",
        headingFontFamily: "Georgia, serif",
        bodyFontFamily: "Inter, sans-serif",
        socialLinks: { facebook: "", instagram: "", youtube: "", whatsapp: "" },
        featuredStaySlug: ""
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await api.get('/api/settings'); // Assuming this endpoint exists or will be created
            // Fallback if data is empty (first run)
            if (data) setSettings(prev => ({ ...prev, ...data }));
        } catch (error) {
            console.error("Failed to load settings", error);
            // Don't toast error on 404/empty, just let user create
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setSettings(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFileUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        const toastId = toast.loading("Uploading...");
        try {
            const { data } = await api.post('/api/media/upload', formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSettings(prev => ({ ...prev, [field]: data.asset.url }));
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
            await api.put('/api/settings', settings); // Update endpoint
            toast.success("Settings saved successfully!");
        } catch (error) {
            console.error("Save failed", error);
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="h-64 flex items-center justify-center">Loading Settings...</div>;

    return (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-20 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-serif font-bold">Global Settings</h2>
                    <p className="text-gray-500">Manage site branding, colors, and configuration.</p>
                </div>
                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl hover:bg-neutral-800 transition-colors shadow-lg font-bold disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* General Info */}
            <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4">
                    <Globe size={20} className="text-gray-400" />
                    <h3 className="font-bold text-lg">General Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="label">Site Name</label>
                        <input name="siteName" value={settings.siteName} onChange={handleChange} className="input-field" placeholder="JP Farmstays" />
                    </div>
                    <div>
                        <label className="label">Footer Text</label>
                        <input name="footerText" value={settings.footerText} onChange={handleChange} className="input-field" placeholder="© 2024 JP Farmstays" />
                    </div>
                </div>
            </section>

            {/* Branding */}
            <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4">
                    <Layout size={20} className="text-gray-400" />
                    <h3 className="font-bold text-lg">Branding</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Logo */}
                    <div>
                        <label className="label">Site Logo</label>
                        <div className="flex items-center gap-4 mt-2">
                            <div className="w-24 h-24 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden">
                                {settings.logo ? <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" /> : <span className="text-xs text-gray-400">No Logo</span>}
                            </div>
                            <label className="cursor-pointer btn-secondary">
                                <Upload size={16} /> Upload
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                            </label>
                        </div>
                    </div>
                    {/* Favicon */}
                    <div>
                        <label className="label">Favicon</label>
                        <div className="flex items-center gap-4 mt-2">
                            <div className="w-16 h-16 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden">
                                {settings.favicon ? <img src={settings.favicon} alt="Favicon" className="w-full h-full object-contain" /> : <span className="text-xs text-gray-400">No Icon</span>}
                            </div>
                            <label className="cursor-pointer btn-secondary">
                                <Upload size={16} /> Upload
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'favicon')} />
                            </label>
                        </div>
                    </div>
                </div>
            </section>

            {/* Theme & Colors */}
            <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4">
                    <Palette size={20} className="text-gray-400" />
                    <h3 className="font-bold text-lg">Theme & Colors</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                        <label className="label">Primary Color</label>
                        <div className="flex items-center gap-2">
                            <input type="color" name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="w-10 h-10 rounded border-0 cursor-pointer" />
                            <input name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="input-field text-xs" />
                        </div>
                    </div>
                    <div>
                        <label className="label">Secondary Color</label>
                        <div className="flex items-center gap-2">
                            <input type="color" name="secondaryColor" value={settings.secondaryColor} onChange={handleChange} className="w-10 h-10 rounded border-0 cursor-pointer" />
                            <input name="secondaryColor" value={settings.secondaryColor} onChange={handleChange} className="input-field text-xs" />
                        </div>
                    </div>
                    <div>
                        <label className="label">Accent Color</label>
                        <div className="flex items-center gap-2">
                            <input type="color" name="accentColor" value={settings.accentColor} onChange={handleChange} className="w-10 h-10 rounded border-0 cursor-pointer" />
                            <input name="accentColor" value={settings.accentColor} onChange={handleChange} className="input-field text-xs" />
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div>
                        <label className="label flex items-center gap-2"><Type size={14} /> Heading Font</label>
                        <input name="headingFontFamily" value={settings.headingFontFamily} onChange={handleChange} className="input-field" placeholder="Georgia, serif" />
                    </div>
                    <div>
                        <label className="label flex items-center gap-2"><Type size={14} /> Body Font</label>
                        <input name="bodyFontFamily" value={settings.bodyFontFamily} onChange={handleChange} className="input-field" placeholder="Inter, sans-serif" />
                    </div>
                </div>
            </section>

            {/* Social Links */}
            <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4">
                    <Share2 size={20} className="text-gray-400" />
                    <h3 className="font-bold text-lg">Social Media</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="label">Instagram URL</label>
                        <input name="socialLinks.instagram" value={settings.socialLinks?.instagram || ''} onChange={handleChange} className="input-field" placeholder="https://instagram.com/..." />
                    </div>
                    <div>
                        <label className="label">Facebook URL</label>
                        <input name="socialLinks.facebook" value={settings.socialLinks?.facebook || ''} onChange={handleChange} className="input-field" placeholder="https://facebook.com/..." />
                    </div>
                    <div>
                        <label className="label">WhatsApp Number</label>
                        <input name="socialLinks.whatsapp" value={settings.socialLinks?.whatsapp || ''} onChange={handleChange} className="input-field" placeholder="+91..." />
                    </div>
                    <div>
                        <label className="label">YouTube URL</label>
                        <input name="socialLinks.youtube" value={settings.socialLinks?.youtube || ''} onChange={handleChange} className="input-field" placeholder="https://youtube.com/..." />
                    </div>
                </div>
            </section>

            <style jsx>{`
                .label { @apply block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2; }
                .input-field { @apply w-full p-3 border border-gray-200 rounded-xl text-black bg-white focus:outline-none focus:border-black transition-colors text-sm; }
                .btn-secondary { @apply flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-bold; }
            `}</style>
        </form>
    );
};

export default SettingsModule;
