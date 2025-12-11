import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, Globe, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

const SettingsTab = () => {
    const [settings, setSettings] = useState({
        siteTitle: '',
        logoUrl: '',
        faviconUrl: '',
        contactEmail: '',
        contactPhone: '',
        address: '',
        footerText: '',
        socialLinks: {
            facebook: '',
            instagram: '',
            twitter: ''
        },
        metaDescription: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await axios.get('/settings');
            if (res.data.settings) {
                // Merge properly to avoid undefined errors if simpler object returned
                setSettings(prev => ({
                    ...prev,
                    ...res.data.settings,
                    socialLinks: { ...prev.socialLinks, ...res.data.settings.socialLinks }
                }));
            }
        } catch (error) {
            console.error("Failed to fetch settings", error);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            await axios.put('/settings', settings);
            setMessage({ type: 'success', text: 'Settings updated successfully!' });
            // Optionally reload page to apply global changes if context isn't set up yet
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update settings.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-white text-center py-10">Loading settings...</div>;

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
            {message && (
                <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {message.text}
                </div>
            )}

            {/* General Settings */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="text-xl font-serif text-white mb-6 flex items-center gap-2">
                    <Globe size={20} className="text-secondary" /> General Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Site Title</label>
                        <input
                            name="siteTitle"
                            value={settings.siteTitle}
                            onChange={handleChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Footer Text</label>
                        <input
                            name="footerText"
                            value={settings.footerText}
                            onChange={handleChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Meta Description</label>
                        <textarea
                            name="metaDescription"
                            value={settings.metaDescription}
                            onChange={handleChange}
                            rows={3}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="text-xl font-serif text-white mb-6 flex items-center gap-2">
                    <Mail size={20} className="text-secondary" /> Contact Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Official Email</label>
                        <input
                            name="contactEmail"
                            value={settings.contactEmail}
                            onChange={handleChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Phone Number</label>
                        <input
                            name="contactPhone"
                            value={settings.contactPhone}
                            onChange={handleChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Physical Address</label>
                        <input
                            name="address"
                            value={settings.address}
                            onChange={handleChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Social Links */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="text-xl font-serif text-white mb-6 flex items-center gap-2">
                    <Facebook size={20} className="text-secondary" /> Social Media
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Facebook URL</label>
                        <input
                            name="socialLinks.facebook"
                            value={settings.socialLinks?.facebook}
                            onChange={handleChange}
                            placeholder="https://facebook.com/..."
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Instagram URL</label>
                        <input
                            name="socialLinks.instagram"
                            value={settings.socialLinks?.instagram}
                            onChange={handleChange}
                            placeholder="https://instagram.com/..."
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Twitter/X URL</label>
                        <input
                            name="socialLinks.twitter"
                            value={settings.socialLinks?.twitter}
                            onChange={handleChange}
                            placeholder="https://twitter.com/..."
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-secondary transition-colors"
                        />
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={saving}
                className="bg-secondary text-primary font-bold py-4 px-8 rounded-xl uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-2"
            >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save All Settings'}
            </button>
        </form>
    );
};

export default SettingsTab;
