import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MainLayout from '../layouts/MainLayout';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Star, Users, Wifi, Calendar, Minus, Plus } from 'lucide-react';
import { getFeaturedAccommodations } from '../services/api';
import { AMENITIES } from '../data/amenities';
import { CLOUDINARY_ASSETS } from '../utils/cloudinary-assets';
import { motion, useScroll, useTransform } from 'framer-motion';
import CustomDatePicker from '../components/ui/CustomDatePicker';
import AutoImageSlideshow from '../components/ui/AutoImageSlideshow';
import ReviewCarousel from '../components/ui/ReviewCarousel';
import { format } from 'date-fns';
import Marquee from '../components/ui/Marquee';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
    const heroRef = useRef(null);
    const textRef = useRef(null);
    const [featured, setFeatured] = useState([]);

    // Availability State
    const [checkIn, setCheckIn] = useState(null);
    const [checkOut, setCheckOut] = useState(null);
    const [guests, setGuests] = useState("2");

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"]
    });
    const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await getFeaturedAccommodations();
            // Filter to show only "JP Farm" as requested
            const jpFarm = data.filter(stay => stay.title.toLowerCase().includes("jp farm"));
            setFeatured(jpFarm.length > 0 ? jpFarm : data); // Fallback to all if not found, or just jpFarm
        };
        fetchData();

        // Hero Text Animation
        const ctx = gsap.context(() => {
            const tl = gsap.timeline();
            tl.fromTo(textRef.current.children,
                { y: 100, opacity: 0 },
                { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: "power4.out", delay: 0.5 }
            );
        }, heroRef);

        return () => ctx.revert();
    }, []);

    return (
        <MainLayout>
            {/* Hero Section with Parallax */}
            {/* Added -mx-4 md:mx-0 to counteract MainLayout padding on mobile */}
            <section ref={heroRef} className="relative h-[50vh] md:h-[70vh] lg:h-screen w-[calc(100%+2rem)] md:w-full -mx-4 md:mx-0 overflow-hidden -mt-20 flex items-center justify-center">
                <motion.div style={{ y }} className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-primary z-10" />
                    <video
                        key="hero-video"
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover scale-105"
                    >
                        <source src="https://res.cloudinary.com/dxbgqvipy/video/upload/v1765076845/Welcome_to_JP_Farm_Your_Perfect_Getaway_at_Ichhapur_Navsari_-_JP_Farmstays_Villas_1080p_h264_wgxjqm.mp4" type="video/mp4" />
                        <img src={CLOUDINARY_ASSETS.placeholder_large_image} className="w-full h-full object-cover" alt="Hero Background" />
                    </video>
                </motion.div>

                <div ref={textRef} className="relative z-20 text-center px-6 max-w-7xl mx-auto space-y-8">
                    <div className="overflow-hidden">
                        <h2 className="text-secondary tracking-[0.3em] uppercase text-sm md:text-base font-bold mb-2">Welcome to JP Farmstays & Villas</h2>
                    </div>
                    <h1 className="text-4xl md:text-7xl lg:text-9xl font-serif font-bold text-white tracking-tight leading-none">
                        Find Your <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-secondary to-white">Sanctuary</span>
                    </h1>
                    <p className="text-gray-300 text-base md:text-2xl max-w-2xl mx-auto font-light leading-relaxed px-4">
                        Exclusive private estates, luxury villas, and serene farmhouses. <br className="hidden md:block" />
                        Curated for weddings, events, and tranquil getaways.
                    </p>

                    <div className="pt-8 flex flex-col md:flex-row items-center justify-center gap-6">
                        <Link to="/villas" className="group relative px-8 py-4 bg-secondary text-primary font-bold uppercase tracking-widest overflow-hidden transition-all hover:scale-105 rounded-xl">
                            <span className="relative z-10 group-hover:text-white transition-colors">Book Your Stay</span>
                            <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                        </Link>
                        <Link to="/weddings" className="group px-8 py-4 border border-white/30 text-white font-bold uppercase tracking-widest hover:border-white hover:bg-white hover:text-primary transition-all rounded-xl">
                            Explore Events
                        </Link>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-70 animate-pulse z-20">
                    <span className="text-[10px] uppercase tracking-widest text-white">Scroll</span>
                    <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent" />
                </div>
            </section>

            {/* Quick Availability Check - Below Hero */}
            <section className="py-20 bg-primary border-b border-white/5 relative z-20">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl md:text-4xl font-serif text-white mb-4">Plan Your Perfect <span className="text-secondary italic">Getaway</span></h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Check availability for our exclusive villas and farmstays. Select your dates to view curated experiences tailored for you.
                        </p>
                    </div>

                    <div className="bg-neutral-900 border border-white/10 p-6 md:p-8 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const params = new URLSearchParams();
                                if (checkIn) params.append('checkIn', format(checkIn, 'yyyy-MM-dd'));
                                if (checkOut) params.append('checkOut', format(checkOut, 'yyyy-MM-dd'));
                                if (guests) params.append('guests', guests);
                                window.location.href = `/villas?${params.toString()}`;
                            }}
                            className="flex flex-col lg:flex-row items-end gap-6"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                                {/* Check In */}
                                <div className="flex flex-col gap-2 relative z-20">
                                    <label className="text-gray-400 text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                                        <Calendar size={14} className="text-secondary" /> Check In
                                    </label>
                                    <CustomDatePicker
                                        selected={checkIn}
                                        onChange={(date) => setCheckIn(date)}
                                        placeholder="Select Date"
                                        minDate={new Date()}
                                    />
                                </div>

                                {/* Check Out */}
                                <div className="flex flex-col gap-2 relative z-10">
                                    <label className="text-gray-400 text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                                        <Calendar size={14} className="text-secondary" /> Check Out
                                    </label>
                                    <CustomDatePicker
                                        selected={checkOut}
                                        onChange={(date) => setCheckOut(date)}
                                        placeholder="Select Date"
                                        minDate={checkIn || new Date()}
                                    />
                                </div>

                                {/* Guests */}
                                <div className="flex flex-col gap-2 z-0">
                                    <label className="text-gray-400 text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                                        <Users size={14} className="text-secondary" /> Guests
                                    </label>
                                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-2 h-[46px] relative">
                                        <button
                                            type="button"
                                            onClick={() => setGuests(prev => Math.max(1, parseInt(prev || 0) - 1))}
                                            className="p-2 text-gray-400 hover:text-white transition-colors"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <input
                                            type="number"
                                            min="1"
                                            value={guests}
                                            onChange={(e) => setGuests(e.target.value)}
                                            className="w-full bg-transparent text-center text-white focus:outline-none text-sm appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setGuests(prev => parseInt(prev || 0) + 1)}
                                            className="p-2 text-gray-400 hover:text-white transition-colors"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="w-full lg:w-auto px-8 py-3 bg-secondary text-black font-bold uppercase tracking-widest text-sm rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] whitespace-nowrap h-[46px]"
                            >
                                Check Availability
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            <Marquee />

            {/* Featured Stays - Single Featured Property Layout */}
            <section className="py-24 bg-primary relative z-10">
                <div className="container mx-auto px-6 md:px-12 max-w-7xl">
                    <div className="flex justify-between items-end mb-12">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            viewport={{ once: true }}
                        >
                            <h3 className="text-secondary uppercase tracking-widest text-sm font-bold mb-4">Our Collections</h3>
                            <h2 className="text-4xl md:text-5xl font-serif text-white">Featured <span className="italic text-gray-500">Stay</span></h2>
                        </motion.div>
                        <Link to="/villas" className="hidden md:flex items-center space-x-2 text-white hover:text-secondary transition-colors group">
                            <span className="uppercase tracking-widest text-xs font-bold">View All Collections</span>
                            <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    <div className="flex flex-col gap-10">
                        {featured.length > 0 ? (
                            featured.map((stay, index) => (
                                <motion.div
                                    key={stay._id || index}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: index * 0.2 }}
                                    viewport={{ once: true }}
                                    className="group relative bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden hover:border-secondary/40 transition-colors flex flex-col md:flex-row w-full h-auto md:h-[500px]"
                                >
                                    <Link to={`/villas/${stay.slug || stay._id}`} className="flex flex-col md:flex-row w-full h-full">
                                        {/* Image Section - 50% width */}
                                        <div className="w-full md:w-1/2 h-64 md:h-full relative overflow-hidden">
                                            <AutoImageSlideshow images={stay.images} />
                                            <div className="absolute top-6 left-6 z-20 bg-primary/60 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
                                                <p className="text-white text-xs font-bold uppercase tracking-wider">
                                                    {stay.accommodationType || "Luxury Stay"}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Content Section - 50% width */}
                                        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-between bg-zinc-900/50">
                                            <div className="space-y-6">
                                                <div>
                                                    <h3 className="text-3xl md:text-5xl font-serif text-white mb-3 group-hover:text-secondary transition-colors">{stay.title}</h3>
                                                    <p className="text-gray-400 text-sm md:text-base flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 text-secondary" /> {stay.location}
                                                    </p>
                                                </div>

                                                <p className="text-gray-400 text-base leading-relaxed line-clamp-3 md:line-clamp-4">
                                                    {stay.description || "Experience luxury in the lap of nature with premium amenities and bespoke services. Perfect for those seeking tranquility and exclusivity."}
                                                </p>

                                                {/* Amenities Preview */}
                                                <div className="flex flex-wrap gap-4 pt-2">
                                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
                                                        <Users size={14} className="text-secondary" /> <span>10-15 Guests</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
                                                        <Wifi size={14} className="text-secondary" /> <span>Fast Wifi</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
                                                        <Star size={14} className="text-secondary" /> <span>Premium Service</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-end border-t border-white/10 pt-6 mt-6">
                                                <div>
                                                    <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Starting from</p>
                                                    <div className="flex items-baseline gap-2">
                                                        <p className="text-secondary font-serif text-3xl md:text-4xl">₹{stay.price?.toLocaleString()}</p>
                                                        <p className="text-gray-500 text-sm">/ night</p>
                                                    </div>
                                                </div>
                                                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-secondary group-hover:text-black transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                                                    <ArrowRight size={20} className="-rotate-45 group-hover:rotate-0 transition-transform" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))
                        ) : (
                            // Loading Skeleton
                            <div className="w-full h-[500px] bg-neutral-900 rounded-3xl animate-pulse border border-white/5" />
                        )}
                    </div>
                </div>
            </section>

            {/* Amenities Section - Full List */}
            <section className="py-28 bg-primary relative overflow-hidden">
                <div className="container mx-auto px-6 md:px-12 relative z-10">
                    <div className="mb-16 text-center max-w-3xl mx-auto">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-4xl md:text-5xl font-serif text-white mb-6 leading-tight"
                        >
                            Curated <span className="text-secondary italic">Amenities</span>
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            viewport={{ once: true }}
                            className="text-gray-400 text-lg leading-relaxed"
                        >
                            We believe luxury lies in the details. From high-speed connectivity to private theaters,
                            every amenity is designed to enhance your stay.
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-10">
                        {AMENITIES.map((item, i) => (
                            <motion.div
                                key={item.key}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                viewport={{ once: true }}
                                className="group flex flex-col items-center text-center space-y-4"
                            >
                                <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-secondary group-hover:border-secondary transition-all duration-300 shadow-lg group-hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                                    <item.icon className="h-6 w-6 text-gray-400 group-hover:text-black transition-colors" />
                                </div>
                                <h4 className="text-gray-300 font-medium text-sm group-hover:text-white transition-colors">{item.label}</h4>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Review Carousel */}
            <div className="container mx-auto px-6 md:px-12 relative">
                <ReviewCarousel />
            </div>

            {/* CTA Section - Gold Theme */}
            <section className="py-24 bg-secondary text-primary">
                <div className="container mx-auto px-6 md:px-12 text-center max-w-4xl">
                    <motion.h2
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="text-4xl md:text-6xl font-serif font-bold text-black mb-6"
                    >
                        Create Unforgettable Memories
                    </motion.h2>
                    <p className="text-black/80 text-xl mb-12 font-medium max-w-2xl mx-auto">
                        Whether it's a dream wedding or a weekend escape, make it happen at JP Farmstays.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-6">
                        <Link to="/contact" className="px-10 py-5 bg-primary text-white font-bold uppercase tracking-widest text-sm hover:bg-white hover:text-primary transition-all shadow-xl rounded-xl">
                            Inquire Now
                        </Link>
                        <Link to="/villas" className="px-10 py-5 border-2 border-primary text-primary font-bold uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-all rounded-xl">
                            View Properties
                        </Link>
                    </div>
                </div>
            </section>

        </MainLayout>
    );
};

export default Home;
