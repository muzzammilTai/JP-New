import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import { User, Calendar, LogOut, Settings, LayoutDashboard, ShieldCheck, Users, Hotel } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import AnalyticsTab from '../components/admin/AnalyticsTab';
import BookingsTable from '../components/admin/BookingsTable';
import UsersTable from '../components/admin/UsersTable';
import PropertiesTable from '../components/admin/PropertiesTable';
import PropertyForm from '../components/admin/PropertyForm';
import SettingsTab from '../components/admin/SettingsTab';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Admin States
    const [adminSubTab, setAdminSubTab] = useState('analytics');
    const [showPropertyForm, setShowPropertyForm] = useState(false);
    const [editingProperty, setEditingProperty] = useState(null);

    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-primary text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-secondary"></div>
            </div>
        );
    }

    const isAdmin = user.role === 'admin';
    const isEmployee = user.role === 'employee' || isAdmin;

    const tabs = [
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'bookings', label: 'My Bookings', icon: Calendar },
        ...(isEmployee ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldCheck }] : []),
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="bg-primary min-h-screen text-white flex flex-col relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-secondary/10 to-transparent pointer-events-none" />

            <Navbar />

            <div className="flex-grow pt-32 pb-20 container mx-auto px-4 md:px-8 relative z-10">
                <div className="flex items-end justify-between mb-8 border-b border-white/10 pb-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-serif text-white">Dashboard</h1>
                        <p className="text-gray-400 mt-2">Manage your profile and bookings</p>
                    </div>
                    <div className="hidden md:block">
                        <span className="px-3 py-1 rounded-full border border-secondary text-secondary text-xs uppercase font-bold tracking-widest">
                            {user.role} Account
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Sidebar */}
                    <div className="lg:col-span-3">
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 sticky top-28">
                            <div className="flex flex-col items-center mb-8">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-secondary/40 to-secondary/10 flex items-center justify-center border-2 border-secondary mb-4 shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                                    <span className="text-3xl font-serif text-secondary">{user.name.charAt(0)}</span>
                                </div>
                                <h2 className="text-xl font-serif font-bold text-center text-white">{user.name}</h2>
                                <p className="text-xs text-secondary uppercase tracking-widest mt-1 font-bold">{user.role}</p>
                            </div>

                            <nav className="space-y-2">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            if (tab.id === 'settings') {
                                                navigate('/admin');
                                            } else {
                                                setActiveTab(tab.id);
                                            }
                                        }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === tab.id
                                            ? 'bg-secondary text-primary font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                            }`}
                                    >
                                        <tab.icon size={18} />
                                        <span className="text-sm tracking-wide">{tab.label}</span>
                                    </button>
                                ))}
                                <div className="pt-4 mt-4 border-t border-white/10">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                                    >
                                        <LogOut size={18} />
                                        <span className="text-sm tracking-wide">Logout</span>
                                    </button>
                                </div>
                            </nav>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-9">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4 }}
                            className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 md:p-10 border border-white/10 min-h-[600px] shadow-2xl"
                        >
                            {activeTab === 'profile' && (
                                <div>
                                    <h3 className="text-2xl font-serif text-secondary mb-8 pb-4 border-b border-white/5">Profile Information</h3>
                                    <div className="grid md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Full Name</label>
                                            <div className="p-4 rounded-xl bg-primary/40 border border-white/10 text-lg text-white">
                                                {user.name}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Email Address</label>
                                            <div className="p-4 rounded-xl bg-primary/40 border border-white/10 text-lg text-white">
                                                {user.email}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Account Type</label>
                                            <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-lg text-white capitalize">
                                                {user.role}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-gray-500 font-bold">Member Since</label>
                                            <div className="p-4 rounded-xl bg-primary/40 border border-white/10 text-lg text-white">
                                                {new Date().toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-12 p-6 rounded-xl bg-secondary/5 border border-secondary/20">
                                        <h4 className="text-secondary font-bold mb-2">Need Help?</h4>
                                        <p className="text-gray-400 text-sm mb-4">Update your profile details or contact support if you need assistance with your account.</p>
                                        <Link to="/contact" className="text-white hover:text-secondary underline text-sm">Contact Support</Link>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'bookings' && (
                                <div>
                                    <h3 className="text-2xl font-serif text-secondary mb-8 pb-4 border-b border-white/5">My Bookings</h3>
                                    <div className="text-center py-20 bg-primary/20 rounded-2xl border border-white/5 border-dashed">
                                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <Calendar size={32} className="text-gray-500" />
                                        </div>
                                        <h4 className="text-xl text-white font-serif mb-2">No active bookings</h4>
                                        <p className="text-gray-400 max-w-md mx-auto mb-8">You haven't booked any stays with us yet. Explore our collection of luxury villas and farmstays.</p>
                                        <Link to="/villas" className="inline-block px-8 py-3 rounded-full bg-secondary text-primary font-bold hover:bg-white transition-colors uppercase text-sm tracking-widest">
                                            Explore Villas
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'admin' && (
                                <div>
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-white/5">
                                        <h3 className="text-2xl font-serif text-secondary">Admin Control Panel</h3>
                                        <div className="flex bg-primary/40 p-1 rounded-lg border border-white/10 overflow-x-auto hide-scrollbar">
                                            {[
                                                { id: 'analytics', label: 'Analytics', icon: LayoutDashboard },
                                                { id: 'bookings', label: 'Bookings', icon: Calendar },
                                                { id: 'users', label: 'Users', icon: Users },
                                                { id: 'properties', label: 'Properties', icon: Hotel },
                                                { id: 'settings', label: 'Global Settings', icon: Settings },
                                            ].map((sub) => (
                                                <button
                                                    key={sub.id}
                                                    onClick={() => setAdminSubTab(sub.id)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all whitespace-nowrap ${adminSubTab === sub.id
                                                        ? 'bg-secondary text-primary font-bold'
                                                        : 'text-gray-400 hover:text-white hover:bg-white/10'
                                                        }`}
                                                >
                                                    <sub.icon size={16} />
                                                    {sub.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="min-h-[400px]">
                                        {adminSubTab === 'analytics' && <AnalyticsTab />}
                                        {adminSubTab === 'bookings' && <BookingsTable />}
                                        {adminSubTab === 'users' && <UsersTable />}
                                        {adminSubTab === 'properties' && (
                                            <PropertiesTable
                                                onCreate={() => {
                                                    setEditingProperty(null);
                                                    setShowPropertyForm(true);
                                                }}
                                                onEdit={(prop) => {
                                                    setEditingProperty(prop);
                                                    setShowPropertyForm(true);
                                                }}
                                            />
                                        )}
                                        {adminSubTab === 'settings' && <SettingsTab />}
                                    </div>

                                    {showPropertyForm && (
                                        <PropertyForm
                                            onClose={() => setShowPropertyForm(false)}
                                            onSuccess={() => {
                                                // Trigger refresh logic if needed, or rely on component unmount/remount
                                                // For now, closing the form is enough, state updates will happen in children
                                            }}
                                            initialData={editingProperty}
                                        />
                                    )}

                                    <div className="mt-8 p-4 bg-secondary/10 border border-secondary/20 rounded-lg text-sm flex items-center gap-3">
                                        <ShieldCheck size={20} className="text-secondary" />
                                        <span className="text-secondary-100">You are logged in with excessive privileges. Changes made here apply immediately.</span>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'settings' && (
                                <div>
                                    <h3 className="text-2xl font-serif text-secondary mb-8 pb-4 border-b border-white/5">Account Settings</h3>
                                    <div className="bg-primary/20 rounded-xl p-8 text-center border border-white/5">
                                        <Settings size={48} className="text-gray-600 mx-auto mb-4" />
                                        <p className="text-gray-400">Settings are currently disabled for security reasons.</p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Dashboard;
