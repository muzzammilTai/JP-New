import React, { useState, useEffect } from 'react';
import Sidebar from '../components/admin/Sidebar';
import BookingsModule from '../components/admin/BookingsModule';
import PropertiesManager from '../components/admin/PropertiesManager';
import UsersModule from '../components/admin/UsersModule';
import SettingsModule from '../components/admin/SettingsModule';
import HeroModule from '../components/admin/HeroModule';
import ReviewsModule from '../components/admin/ReviewsModule';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Calendar, Users, TrendingUp, Settings } from 'lucide-react';

const AdminDashboard = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        // Simple client-side protection
        if (!loading && (!user || user.role !== 'admin')) {
            if (!user) navigate('/login');
            // else navigate('/'); // Optional: redirect non-admins home
        }
    }, [user, loading, navigate]);

    if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

    // --- SUB-COMPONENTS ---

    const StatCard = ({ title, value, change, icon: Icon, trend }) => (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-xl bg-secondary/10 text-secondary">
                    <Icon size={24} />
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {change}
                </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-serif font-bold text-primary">{value}</p>
        </div>
    );

    const Overview = () => (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value="₹4,25,000" change="+12.5%" icon={DollarSign} trend="up" />
                <StatCard title="Active Bookings" value="24" change="+4.3%" icon={Calendar} trend="up" />
                <StatCard title="Total Guests" value="1,204" change="+8.1%" icon={Users} trend="up" />
                <StatCard title="Occupancy Rate" value="85%" change="-2.4%" icon={TrendingUp} trend="down" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Bookings Placeholder */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="font-serif font-bold text-lg mb-6">Recent Activity</h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">JD</div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">John Doe booked JP Villa</p>
                                        <p className="text-xs text-gray-500">2 minutes ago</p>
                                    </div>
                                </div>
                                <span className="text-xs font-bold bg-white border border-gray-200 px-3 py-1 rounded-full">New Booking</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats or Chart Placeholder */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="font-serif font-bold text-lg mb-6">Property Status</h3>
                    <div className="space-y-4">
                        {['JP Villa 1', 'JP Farmhouse', 'Riverside Cottage'].map((stay, i) => (
                            <div key={i} className="flex items-center justify-between">
                                <span className="text-gray-700 font-medium">{stay}</span>
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                    <span className="text-xs text-gray-500">{i === 0 ? 'Available' : 'Booked'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const PlaceholderView = ({ title }) => (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                <Settings size={32} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-300">
                {title} Module
            </h2>
            <p className="text-gray-400">This feature is being migrated from the legacy system.</p>
        </div>
    );

    // --- RENDER CONTENT ---
    const renderContent = () => {
        switch (activeTab) {
            case 'overview': return <Overview />;
            case 'bookings': return <BookingsModule />;
            case 'users': return <UsersModule />;
            case 'admins': return <UsersModule />;
            case 'settings': return <SettingsModule />;
            case 'reviews': return <ReviewsModule />;
            case 'accommodations': return <PropertiesManager initialView="list" />;
            case 'create-stay': return <PropertiesManager initialView="form" />;
            case 'pages': return <PlaceholderView title="Content Pages" />;
            case 'gallery': return <PlaceholderView title="Gallery Management" />;
            case 'hero': return <HeroModule />;
            default: return <Overview />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isMobile={isMobile}
                setIsMobile={setIsMobile}
            />

            <main className="flex-1 overflow-y-auto h-full">
                {/* Topbar for Mobile Title */}
                <div className="md:hidden h-16 bg-white border-b border-gray-100 flex items-center justify-center sticky top-0 z-20">
                    <h1 className="font-serif font-bold text-lg">Dashboard</h1>
                </div>

                <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
                    {/* Page Header */}
                    <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-gray-900 capitalize">
                                {activeTab.replace('-', ' ')}
                            </h1>
                            <p className="text-gray-500 mt-1">
                                Welcome back, {user?.name || 'Admin'}. Here's what's happening today.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold shadow-sm">
                                Download Report
                            </button>
                            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-neutral-800 transition-colors text-sm font-bold shadow-lg">
                                + Quick Action
                            </button>
                        </div>
                    </div>

                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
