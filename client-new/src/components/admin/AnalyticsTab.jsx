import React, { useEffect, useState } from 'react';
import { DollarSign, Users, Calendar, Hotel, TrendingUp } from 'lucide-react';
import axios from 'axios';

const StatsCard = ({ title, value, icon: Icon, trend }) => (
    <div className="p-6 rounded-xl bg-black/40 border border-white/10 hover:border-secondary transition-all group hover:shadow-[0_4px_20px_rgba(212,175,55,0.1)]">
        <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                <Icon size={24} className="text-secondary" />
            </div>
            {trend && (
                <span className="text-xs font-bold bg-green-500/20 text-green-400 px-2 py-1 rounded flex items-center gap-1">
                    <TrendingUp size={12} /> {trend}
                </span>
            )}
        </div>
        <h4 className="text-3xl font-serif text-white mb-1">{value}</h4>
        <p className="text-gray-400 text-sm uppercase tracking-wider font-bold">{title}</p>
    </div>
);

const AnalyticsTab = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalBookings: 0,
        totalUsers: 0,
        totalAccommodations: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('/auth/analytics');
                setStats(res.data);
            } catch (error) {
                console.error("Failed to fetch analytics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="text-white text-center py-10">Loading analytics...</div>;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Revenue"
                    value={`₹${stats.totalRevenue?.toLocaleString()}`}
                    icon={DollarSign}
                    trend="+12%"
                />
                <StatsCard
                    title="Total Bookings"
                    value={stats.totalBookings}
                    icon={Calendar}
                />
                <StatsCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={Users}
                />
                <StatsCard
                    title="Properties"
                    value={stats.totalAccommodations}
                    icon={Hotel}
                />
            </div>

            {/* Charts Placeholder - Can use Recharts later */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-black/20 border border-white/5 rounded-xl p-6 h-64 flex items-center justify-center">
                    <p className="text-gray-500">Revenue Chart Placeholder</p>
                </div>
                <div className="bg-black/20 border border-white/5 rounded-xl p-6 h-64 flex items-center justify-center">
                    <p className="text-gray-500">Bookings Chart Placeholder</p>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsTab;
