import React, { useState } from 'react';
import {
    LayoutDashboard, CalendarRange, Building2, Users,
    FileText, Settings, Image, MessageSquare,
    LogOut, ChevronLeft, ChevronRight, Menu,
    Globe, Shield, BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ activeTab, setActiveTab, isMobile, setIsMobile }) => {
    const [collapsed, setCollapsed] = useState(false);
    const { logout } = useAuth();
    const navigate = useNavigate();

    const menuGroups = [
        {
            title: "Management",
            items: [
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'bookings', label: 'Bookings', icon: CalendarRange },
                { id: 'users', label: 'Users', icon: Users },
                { id: 'reviews', label: 'Reviews', icon: MessageSquare },
            ]
        },
        {
            title: "Properties",
            items: [
                { id: 'accommodations', label: 'All Stays', icon: Building2 },
                { id: 'create-stay', label: 'Add New Stay', icon: Globe },
                // { id: 'categories', label: 'Categories', icon: Layers }, // Future
            ]
        },
        {
            title: "Content (CMS)",
            items: [
                { id: 'pages', label: 'Pages', icon: FileText },
                { id: 'gallery', label: 'Gallery', icon: Image },
                { id: 'hero', label: 'Hero Section', icon: LayoutDashboard }, // Was Banners
            ]
        },
        {
            title: "System",
            items: [
                { id: 'settings', label: 'Settings', icon: Settings },
                { id: 'admins', label: 'Admins', icon: Shield },
            ]
        }
    ];

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <>
            {/* Mobile Toggle */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-primary text-white rounded-lg shadow-lg"
                onClick={() => setIsMobile(!isMobile)}
            >
                <Menu size={24} />
            </button>

            {/* Sidebar Container */}
            <div className={`
                fixed md:static inset-y-0 left-0 z-40 bg-white border-r border-gray-200 h-screen transition-all duration-300 flex flex-col
                ${isMobile ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
                ${collapsed ? 'md:w-20' : 'md:w-64'}
            `}>

                {/* Header */}
                <div className="h-20 flex items-center justify-center border-b border-gray-100">
                    {collapsed ? (
                        <div className="w-10 h-10 bg-primary text-secondary flex items-center justify-center font-bold text-xl rounded-lg">JP</div>
                    ) : (
                        <h1 className="font-serif text-2xl font-bold tracking-tighter">JP <span className="text-secondary">Admin</span></h1>
                    )}
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
                    {menuGroups.map((group, idx) => (
                        <div key={idx}>
                            {!collapsed && (
                                <h3 className="px-3 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                                    {group.title}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                setActiveTab(item.id);
                                                setIsMobile(false);
                                            }}
                                            className={`
                                                w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                                                ${isActive
                                                    ? 'bg-secondary text-primary font-bold shadow-[0_4px_20px_rgba(212,175,55,0.3)]'
                                                    : 'text-gray-500 hover:bg-gray-50 hover:text-black'
                                                }
                                                ${collapsed ? 'justify-center' : ''}
                                            `}
                                        >
                                            <Icon size={20} className={isActive ? 'text-primary' : 'text-gray-400 group-hover:text-secondary transition-colors'} />
                                            {!collapsed && (
                                                <span className={`font-medium text-sm ${isActive ? 'text-primary' : ''}`}>
                                                    {item.label}
                                                </span>
                                            )}

                                            {/* Tooltip for collapsed state */}
                                            {collapsed && (
                                                <div className="absolute left-full ml-4 px-2 py-1 bg-primary text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                                                    {item.label}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer / Toggle */}
                <div className="p-4 border-t border-gray-100 space-y-2">
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden md:flex w-full items-center justify-center p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                    </button>

                    <button
                        onClick={handleLogout}
                        className={`
                            w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors
                            ${collapsed ? 'justify-center' : ''}
                        `}
                    >
                        <LogOut size={20} />
                        {!collapsed && <span className="font-medium text-sm">Logout</span>}
                    </button>
                </div>
            </div>

            {/* Mobile Overlay */}
            {isMobile && (
                <div
                    className="fixed inset-0 bg-primary/50 z-30 md:hidden backdrop-blur-sm"
                    onClick={() => setIsMobile(false)}
                />
            )}
        </>
    );
};

export default Sidebar;
