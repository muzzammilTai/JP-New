import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { getAccommodations } from '../services/api';
import { MapPin, Filter, Search, ArrowRight, Sparkles, Heart, Bed, Bath, Maximize, Users, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';

const SearchPage = () => {
    const [searchParams] = useSearchParams();
    const [accommodations, setAccommodations] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const containerRef = useRef(null);

    // Filters
    const [typeFilter, setTypeFilter] = useState('all');

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            const data = await getAccommodations();
            setAccommodations(data);
            setFiltered(data); // Initial set
            setLoading(false);
        };
        fetchAll();
    }, []);

    // Filter Logic
    useEffect(() => {
        let result = accommodations;

        // Type Filter
        if (typeFilter !== 'all') {
            result = result.filter(item => item.accommodationType === typeFilter);
        }

        setFiltered(result);
    }, [typeFilter, accommodations]);

    // GSAP Animation for Cards
    useEffect(() => {
        if (!loading && filtered.length > 0) {
            const ctx = gsap.context(() => {
                gsap.fromTo(".property-card",
                    { y: 60, opacity: 0, scale: 0.95 },
                    {
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        duration: 0.8,
                        stagger: 0.1,
                        ease: "power3.out",
                        clearProps: "all"
                    }
                );
            }, containerRef);
            return () => ctx.revert();
        }
    }, [loading, filtered]);

    return (
        <MainLayout>
            <div className="min-h-screen bg-[#050505] selection:bg-secondary selection:text-black">
                {/* Header Section */}
                <div className="pt-32 pb-12 px-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />
                    <div className="container mx-auto max-w-7xl relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1 }}
                        >
                            <h1 className="text-4xl md:text-8xl font-serif text-white mb-6 tracking-tight">
                                Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-[#F9E29C] italic">Sanctuary</span>
                            </h1>
                            <p className="text-gray-400 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
                                Discover our curated collection of private villas and rustic farmstays.
                            </p>
                        </motion.div>
                    </div>
                </div>

                <div className="container mx-auto px-4 md:px-8 pb-20">
                    <div className="flex flex-col lg:flex-row gap-12">

                        {/* Modern Sidebar */}
                        <aside className="w-full lg:w-1/4 relative z-20">
                            <div className="sticky top-32 space-y-8">
                                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
                                        <div className="p-2 bg-secondary/10 rounded-lg">
                                            <Filter className="text-secondary h-5 w-5" />
                                        </div>
                                        <h3 className="text-white font-serif text-xl tracking-wide">Collections</h3>
                                    </div>

                                    {/* Categories */}
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-[0.2em] text-gray-500 mb-6 pl-1">Category</label>
                                        <div className="space-y-2">
                                            {['all', ...new Set(accommodations.map(item => item.accommodationType))].filter(Boolean).map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setTypeFilter(type)}
                                                    className={`
                                                        group w-full text-left px-5 py-4 text-sm rounded-2xl transition-all duration-300 relative overflow-hidden
                                                        ${typeFilter === type
                                                            ? 'bg-secondary text-black font-bold shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                                                            : 'bg-transparent text-gray-400 hover:bg-white/5 hover:text-white'}
                                                    `}
                                                >
                                                    <span className="relative z-10 flex items-center justify-between">
                                                        {type === 'all' ? 'All Stays' : type.charAt(0).toUpperCase() + type.slice(1)}
                                                        {typeFilter === type && <Sparkles size={14} className="animate-pulse" />}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        {/* Results Grid */}
                        <div ref={containerRef} className="w-full lg:w-3/4">
                            {/* Stats Bar */}
                            <div className="flex flex-col md:flex-row justify-between items-end mb-10 pb-6 border-b border-white/5">
                                <p className="text-gray-400 font-light">
                                    Showing <span className="text-white font-bold">{filtered.length}</span> exclusive properties
                                </p>
                            </div>

                            {loading ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {[1, 2, 3, 4, 5, 6].map(n => (
                                        <div key={n} className="h-[450px] bg-white/5 rounded-3xl animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                        {filtered.map((stay) => (
                                            <Link to={`/villas/${stay.slug || stay._id}`} key={stay._id} className="property-card group block">
                                                <div className="relative h-[450px] bg-[#0A0A0A] rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.7)] border border-white/10">

                                                    {/* Full Background Image */}
                                                    <div className="absolute inset-0">
                                                        <img
                                                            src={stay.images?.[0] || "/placeholder.jpg"}
                                                            alt={stay.title}
                                                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
                                                        />
                                                        {/* Gradient Shield */}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20" />
                                                    </div>

                                                    {/* Top Badges */}
                                                    <div className="absolute top-6 left-6 z-20">
                                                        <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                                            <span className="text-xs font-bold text-white uppercase tracking-wider">{stay.accommodationType}</span>
                                                        </div>
                                                    </div>

                                                    <div className="absolute top-6 right-6 z-20 flex gap-3">
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                // Share logic here
                                                            }}
                                                            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors"
                                                        >
                                                            <Share2 size={18} />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                // Wishlist logic here
                                                            }}
                                                            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-colors"
                                                        >
                                                            <Heart size={18} />
                                                        </button>
                                                    </div>

                                                    {/* Full Width Glass Panel */}
                                                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-xl border-t border-white/10 p-6 transition-all duration-300">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="w-full">
                                                                <h3 className="text-2xl font-serif text-white mb-2 leading-tight truncate pr-4">{stay.title}</h3>
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                                                                        <MapPin className="h-3 w-3 text-secondary" />
                                                                        <span className="tracking-wide">{stay.location}</span>
                                                                    </div>
                                                                    <h3 className="text-xl font-serif text-secondary leading-tight">
                                                                        ₹{stay.price?.toLocaleString()} <span className="text-xs font-sans text-gray-400 font-normal">/ 24 hrs</span>
                                                                    </h3>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Stats Row */}
                                                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                                                            <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-2 rounded-xl bg-white/5">
                                                                <Users size={16} className="text-secondary" />
                                                                <span className="text-[10px] uppercase font-bold tracking-wider">{stay.bedrooms || 4} Guests</span>
                                                            </div>
                                                            <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-2 rounded-xl bg-white/5">
                                                                <Bed size={16} className="text-secondary" />
                                                                <span className="text-[10px] uppercase font-bold tracking-wider">{stay.bedrooms || 3} Bd</span>
                                                            </div>
                                                            <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-2 rounded-xl bg-white/5">
                                                                <Maximize size={16} className="text-secondary" />
                                                                <span className="text-[10px] uppercase font-bold tracking-wider">{stay.size || '3500'} Sqft</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>

                                    {filtered.length === 0 && (
                                        <div className="flex flex-col items-center justify-center py-32 text-center border border-dashed border-white/10 rounded-3xl">
                                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                                                <Search className="h-8 w-8 text-secondary/50" />
                                            </div>
                                            <h3 className="text-2xl font-serif text-white mb-2">No properties found</h3>
                                            <p className="text-gray-500 mb-8">Try adjusting your category selection</p>
                                            <button
                                                onClick={() => setTypeFilter('all')}
                                                className="px-8 py-3 bg-secondary text-black font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white transition-colors"
                                            >
                                                View All Stays
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default SearchPage;
