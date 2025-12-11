import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { getAccommodations } from '../services/api';
import {
    MapPin, Users, Bath, Bed, Star, Check, Share2, Heart,
    Shield, Sparkles, Coffee, ChevronLeft, ChevronRight,
    Wifi, Car, Tv, Wind, Zap, MessageCircle, CreditCard, X, ArrowLeft,
    Maximize, Flame, Utensils, Droplets, Dumbbell, Gamepad2, Tent, Music, Minus, Plus,
    ChefHat, Refrigerator, Trees, PawPrint, Laptop, Mountain, Waves, Sun, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import CustomDatePicker from '../components/ui/CustomDatePicker';
import { AMENITIES } from '../data/amenities';
import ReviewCarousel from '../components/ui/ReviewCarousel';
import ReviewForm from '../components/ui/ReviewForm';

// --- LIGHTBOX COMPONENT ---
const Lightbox = ({ images, index, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(index);

    const nextImage = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') setCurrentIndex((prev) => (prev + 1) % images.length);
            if (e.key === 'ArrowLeft') setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [images.length, onClose]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-primary/95 flex items-center justify-center p-4 backdrop-blur-xl"
            onClick={onClose}
        >
            <button onClick={onClose} className="absolute top-6 right-6 text-white hover:text-secondary p-2 z-50 transition-colors">
                <X size={32} />
            </button>

            <button onClick={prevImage} className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-4 rounded-full transition-all z-50 hidden md:block border border-white/10">
                <ChevronLeft size={40} />
            </button>

            <div className="relative w-full max-w-7xl h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                <motion.img
                    key={currentIndex}
                    src={images[currentIndex]}
                    alt="Gallery"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="max-h-[85vh] max-w-full object-contain shadow-2xl rounded-sm"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-gray-400 text-sm tracking-[0.2em] font-light">
                    {currentIndex + 1} / {images.length}
                </div>
            </div>

            <button onClick={nextImage} className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-4 rounded-full transition-all z-50 hidden md:block border border-white/10">
                <ChevronRight size={40} />
            </button>
        </motion.div>
    );
};

// --- MAIN COMPONENT ---
const AccommodationDetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const locationState = useLocation();
    const { user } = useAuth();

    // Parallax
    const { scrollYProgress } = useScroll();
    const yRange = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
    const opacityRange = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    // Data State
    const [stay, setStay] = useState(null);
    const [relatedStays, setRelatedStays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Booking Form State
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');

    // Lightbox State
    const [lightboxIndex, setLightboxIndex] = useState(null);

    // Advanced Guest State for JP Farm Logic
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0); // Children > 5 years
    const [cottages, setCottages] = useState(1);
    const [isJPFarm, setIsJPFarm] = useState(false);
    const [refreshReviews, setRefreshReviews] = useState(0);

    const MAX_COTTAGES = 9;
    const COTTAGE_BASE_CAPACITY = 4; // Standard capacity (Base Price)
    const MAX_PHYSICAL_CAPACITY_PER_COTTAGE = 5; // Absolute max with extra person

    useEffect(() => {
        const fetchStay = async () => {
            setLoading(true);
            try {
                const allStays = await getAccommodations();
                const found = allStays.find(s => s.slug === slug || s._id === slug);
                if (found) {
                    setStay(found);
                    setRelatedStays(allStays.filter(s => s._id !== found._id && s.slug !== found.slug));
                    const isJP = (found.title + found.location).toLowerCase().includes("jp farm");
                    setIsJPFarm(isJP);

                    // Initial State logic
                    if (isJP) {
                        setAdults(2);
                        setCottages(1);
                    } else {
                        setAdults(1);
                        setCottages(1);
                    }
                } else {
                    setError("Accommodation not found");
                }
            } catch (err) {
                console.error("Error loading stay:", err);
                setError("Failed to load accommodation details");
            } finally {
                setLoading(false);
            }
        };
        fetchStay();
    }, [slug]);

    // Logic: 
    // 1 Cottage = 4 Pax Base. Max 5 Pax (with fee).
    // If > 5 Pax, MUST have 2 Cottages.
    // If > 10 Pax, MUST have 3 Cottages.
    // "Auto-add" cottages if limit exceeded. "Auto-remove" if count drops significantly.

    const updateCottagesForGuests = (newTotalGuests, currentCottages) => {
        const minCottagesNeeded = Math.ceil(newTotalGuests / MAX_PHYSICAL_CAPACITY_PER_COTTAGE);

        // 1. Force Upgrade: Guests don't fit in current cottages
        if (currentCottages < minCottagesNeeded) {
            return minCottagesNeeded;
        }

        // 2. Auto Downgrade: Guests fit in fewer cottages? 
        // User requested: "Decrease accordingly... if fits to logic"
        // If guests fit in (Current - 1) cottages at MAX capacity, we should probably drop?
        // But maybe we stay if it was a voluntary upgrade? 
        // User said: "5 is fine... 6 don't give option just add... 10 adds 3... 9 logic goes on"
        // User also complained "cottages don't decrease accordingly".
        // Let's strictly strictly adhere to efficiency for the "Auto" part, 
        // but arguably we should respect the "Choice" zone (Base vs Max).
        // BUT, the simplest fix for "don't decrease" is to just set to MinRequired.
        // Let's set to MinRequired to ensure "decrease accordingly".
        // Use Math.max(1, ...) to ensure at least 1.

        return Math.max(1, minCottagesNeeded);
    };

    const changeAdults = (delta) => {
        const newVal = adults + delta;
        if (newVal < 1) return;

        const totalGuests = newVal + children;
        const newCottages = updateCottagesForGuests(totalGuests, cottages);

        // Check global max
        if (newCottages > MAX_COTTAGES) return;

        setAdults(newVal);
        setCottages(newCottages); // Auto-update
    };

    const changeChildren = (delta) => {
        const newVal = children + delta;
        if (newVal < 0) return;

        const totalGuests = adults + newVal;
        const newCottages = updateCottagesForGuests(totalGuests, cottages);

        if (newCottages > MAX_COTTAGES) return;

        setChildren(newVal);
        setCottages(newCottages);
    };

    const changeCottages = (delta) => {
        const newVal = cottages + delta;
        if (newVal < 1 || newVal > MAX_COTTAGES) return;

        // Allow manual change ONLY if it implies a valid state
        // User can ALWAYS increase (Luxury)
        // User can DECREASE only if guests fit in new count

        const totalGuests = adults + children;
        const capacityOfNew = newVal * MAX_PHYSICAL_CAPACITY_PER_COTTAGE;

        if (totalGuests > capacityOfNew) {
            // Block decrease if guests won't fit
            return;
        }

        setCottages(newVal);
    };

    // --- PRICING CALCULATOR ---
    const calculateTotal = () => {
        if (!stay) return null;
        const COTTAGE_PRICE = 7000;
        const EXTRA_PERSON_FEE = 500;

        let nights = 0;
        if (checkIn && checkOut) {
            const start = new Date(checkIn);
            const end = new Date(checkOut);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            if (end > start) {
                nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
            }
        }

        if (nights < 1) return null;

        let subtotal = 0;
        let details = [];

        if (isJPFarm) {
            // Logic:
            // 1. Calculate Base Capacity covered by cottages (e.g. 4 pax per cottage)
            // 2. Count Extra People
            // 3. Price = (Cottages * 7000) + (ExtraPeople * 500)

            const baseCostPerNight = cottages * COTTAGE_PRICE;
            const totalPersons = adults + children;
            const includedCapacity = cottages * COTTAGE_BASE_CAPACITY;
            const extraPeople = Math.max(0, totalPersons - includedCapacity);
            const extraCostPerNight = extraPeople * EXTRA_PERSON_FEE;

            const nightlyRate = baseCostPerNight + extraCostPerNight;
            subtotal = nightlyRate * nights;

            details.push({
                label: `${cottages} Cottage(s) x ₹${COTTAGE_PRICE.toLocaleString()} x ${nights} night(s)`,
                value: baseCostPerNight * nights
            });

            if (extraPeople > 0) {
                details.push({
                    label: `Extra Guest Fee (${extraPeople} pax) x ₹${EXTRA_PERSON_FEE} x ${nights} night(s)`,
                    value: extraCostPerNight * nights
                });
            }

        } else {
            subtotal = stay.price * nights;
            details.push({
                label: `Standard Rate ₹${stay.price.toLocaleString()} x ${nights} night(s)`,
                value: subtotal
            });
        }
        return { nights, subtotal, total: subtotal, details, totalPersons: adults + children };
    };

    const bookingSummary = calculateTotal();

    const handleAction = (actionType) => {
        if (!user) {
            alert("Please log in to continue.");
            navigate('/login', { state: { from: locationState.pathname } });
            return;
        }

        if (!bookingSummary) {
            alert("Please select valid check-in and check-out dates.");
            return;
        }

        const { total, totalPersons } = bookingSummary;

        if (actionType === 'book') {
            const msg = isJPFarm
                ? `Booking Request: JP Farm\n${cottages} Cottages, ${totalPersons} Guests\nTotal: ₹${total.toLocaleString()}`
                : `Booking Request: ${stay.title}\nTotal: ₹${total.toLocaleString()}`;
            alert(`${msg}\n(Redirecting to Payment...)`);

        } else if (actionType === 'inquiry') {
            const message = isJPFarm
                ? `Hello! I'm interested in booking JP Farm.\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nPersons: ${totalPersons} (Adults: ${adults}, Children: ${children})\nCottages: ${cottages}\nTotal Price: ₹${total.toLocaleString()}\nPlease let me know availability.`
                : `Hello! I'm interested in booking ${stay.title}.\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nPersons: ${totalPersons}\nPrice: ₹${total.toLocaleString()}\nPlease let me know availability.`;

            const encodedMessage = encodeURIComponent(message);
            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            const whatsappUrl = isMobile
                ? `whatsapp://send?phone=916354909324&text=${encodedMessage}`
                : `https://web.whatsapp.com/send?phone=916354909324&text=${encodedMessage}`;
            window.open(whatsappUrl, "_blank");
        }
    };

    const getAmenityIcon = (key) => {
        // 1. Try to find exact match in global AMENITIES config
        const found = AMENITIES.find(a => a.key === key || a.label === key);
        if (found) {
            const Icon = found.icon;
            return <Icon size={18} />;
        }

        // 2. Fallback to keyword matching for legacy/unmapped keys
        const k = key.toLowerCase();
        if (k.includes('wifi') || k.includes('internet')) return <Wifi size={18} />;
        if (k.includes('park') || k.includes('parking')) return <Car size={18} />;
        if (k.includes('tv') || k.includes('television')) return <Tv size={18} />;
        if (k.includes('ac') || k.includes('air') || k.includes('cooling')) return <Wind size={18} />;
        if (k.includes('pool') || k.includes('swim')) return <Droplets size={18} />;
        if (k.includes('coffee') || k.includes('tea') || k.includes('kettle')) return <Coffee size={18} />;
        if (k.includes('power') || k.includes('backup') || k.includes('generator')) return <Zap size={18} />;
        if (k.includes('bonfire') || k.includes('fire')) return <Flame size={18} />;
        if (k.includes('bbq') || k.includes('barbeque') || k.includes('grill')) return <Utensils size={18} />;
        if (k.includes('gym') || k.includes('fitness') || k.includes('workout')) return <Dumbbell size={18} />;
        if (k.includes('game') || k.includes('play') || k.includes('sport')) return <Gamepad2 size={18} />;
        if (k.includes('tent') || k.includes('camp') || k.includes('gazebo')) return <Tent size={18} />;
        if (k.includes('music') || k.includes('sound') || k.includes('speaker') || k.includes('karaoke')) return <Music size={18} />;
        if (k.includes('kitchen') || k.includes('cook')) return <ChefHat size={18} />;
        if (k.includes('fridge') || k.includes('refrigerator')) return <Refrigerator size={18} />;
        if (k.includes('garden') || k.includes('lawn') || k.includes('green')) return <Trees size={18} />;
        if (k.includes('pet') || k.includes('dog') || k.includes('animal')) return <PawPrint size={18} />;
        if (k.includes('work') || k.includes('laptop') || k.includes('desk')) return <Laptop size={18} />;
        if (k.includes('mountain') || k.includes('hill')) return <Mountain size={18} />;
        if (k.includes('lake') || k.includes('river') || k.includes('water')) return <Waves size={18} />;
        if (k.includes('outdoor') || k.includes('patio') || k.includes('balcony')) return <Sun size={18} />;
        if (k.includes('security') || k.includes('cctv') || k.includes('safe')) return <ShieldCheck size={18} />;

        return <Check size={18} />;
    };

    if (loading) return (
        <MainLayout>
            <div className="h-screen flex items-center justify-center bg-primary text-white font-serif">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                    <span className="tracking-widest uppercase text-xs">Loading Experience...</span>
                </div>
            </div>
        </MainLayout>
    );

    if (error || !stay) return (
        <MainLayout>
            <div className="h-screen flex flex-col items-center justify-center bg-primary text-white gap-6">
                <h2 className="text-3xl font-serif text-red-500">{error || "Property Not Found"}</h2>
                <Link to="/villas" className="px-8 py-3 bg-white text-black hover:bg-secondary transition-colors uppercase tracking-widest text-sm font-bold">
                    Back to Collection
                </Link>
            </div>
        </MainLayout>
    );

    return (
        <MainLayout>
            <div className="bg-primary min-h-screen text-white selection:bg-secondary selection:text-black -mt-20">

                {/* --- HERO SECTION --- */}
                <div className="relative h-[85vh] w-full overflow-hidden">
                    <motion.div style={{ y: yRange, opacity: opacityRange }} className="absolute inset-0 z-0">
                        <img
                            src={stay.images?.[0] || "/placeholder.jpg"}
                            alt={stay.title}
                            className="w-full h-full object-cover scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-primary via-black/40 to-black/30" />
                    </motion.div>

                    {/* Adjusted Back Button Position */}
                    <div className="absolute top-28 left-0 right-0 z-40 container mx-auto px-6 pointer-events-none">
                        <button onClick={() => navigate(-1)} className="pointer-events-auto group flex items-center gap-2 text-white/80 hover:text-secondary transition-colors inline-block">
                            <div className="p-2 rounded-full bg-white/10 backdrop-blur-md group-hover:bg-secondary group-hover:text-black transition-all">
                                <ArrowLeft size={20} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-widest">Back</span>
                        </button>
                    </div>

                    <div className="absolute bottom-20 left-0 right-0 z-10 container mx-auto px-6 max-w-7xl">
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="max-w-4xl"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <span className="px-4 py-1.5 bg-secondary/90 text-black text-[10px] font-bold uppercase tracking-[0.2em] rounded-full">
                                    {stay.accommodationType || "Luxury Stay"}
                                </span>
                                <div className="flex items-center gap-1 text-yellow-500">
                                    <Star size={14} fill="currentColor" />
                                    <span className="text-white text-sm font-bold">4.96</span>
                                    <span className="text-white/60 text-xs ml-1">(128 Reviews)</span>
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-7xl lg:text-8xl font-serif text-white mb-6 leading-none">
                                {stay.title}
                            </h1>
                            <div className="flex items-center gap-6 text-gray-300">
                                <div className="flex items-center gap-2">
                                    <MapPin size={18} className="text-secondary" />
                                    <span className="text-sm tracking-wide">{stay.location}</span>
                                </div>
                                <div className="h-1 w-1 rounded-full bg-gray-500" />
                                <div className="flex items-center gap-2">
                                    <Maximize size={18} className="text-secondary" />
                                    <span className="text-sm tracking-wide">{stay.size || "3,500"} Sq Ft</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* --- CONTENT SECTION --- */}
                <div className="relative z-20 pb-20">
                    <div className="container mx-auto px-6 max-w-7xl">
                        <div className="flex flex-col lg:flex-row gap-16 -mt-10">

                            {/* LEFT COLUMN: Details & Gallery */}
                            <div className="w-full lg:w-[65%] space-y-20">

                                {/* Intro Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
                                    <div className="flex flex-col items-center justify-center p-4 text-center border-r border-white/5 last:border-0 md:border-r">
                                        <Users className="text-secondary mb-2" size={24} />
                                        <span className="text-white font-bold text-lg">{stay.guest}</span>
                                        <span className="text-gray-500 text-xs uppercase tracking-widest">Guests</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-4 text-center border-r-0 md:border-r border-white/5">
                                        <Bed className="text-secondary mb-2" size={24} />
                                        <span className="text-white font-bold text-lg">{stay.bedrooms || 2}</span>
                                        <span className="text-gray-500 text-xs uppercase tracking-widest">Bedrooms</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-4 text-center border-r border-white/5 md:border-r">
                                        <Bath className="text-secondary mb-2" size={24} />
                                        <span className="text-white font-bold text-lg">{stay.bathrooms || 2}</span>
                                        <span className="text-gray-500 text-xs uppercase tracking-widest">Baths</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-4 text-center">
                                        <Sparkles className="text-secondary mb-2" size={24} />
                                        <span className="text-white font-bold text-lg">Luxury</span>
                                        <span className="text-gray-500 text-xs uppercase tracking-widest">Rating</span>
                                    </div>
                                </div>

                                {/* About */}
                                <div>
                                    <h3 className="text-2xl font-serif text-white mb-6 flex items-center gap-3">
                                        <span className="w-8 h-[1px] bg-secondary" /> About The Space
                                    </h3>
                                    <p className="text-gray-400 leading-8 text-lg font-light whitespace-pre-line">
                                        {stay.description}
                                    </p>
                                </div>

                                {/* Modern Masonry Gallery */}
                                <div>
                                    <h3 className="text-2xl font-serif text-white mb-8 flex items-center gap-3">
                                        <span className="w-8 h-[1px] bg-secondary" /> Gallery
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[600px] md:h-[500px]">
                                        {/* Main Large Image */}
                                        <div
                                            className="md:col-span-1 h-full rounded-2xl overflow-hidden relative group cursor-pointer"
                                            onClick={() => setLightboxIndex(0)}
                                        >
                                            <img src={stay.images?.[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Main" />
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                                        </div>

                                        {/* Smaller Grid */}
                                        <div className="md:col-span-1 grid grid-cols-2 gap-4 h-full">
                                            {[1, 2, 3, 4].map(idx => (stay.images?.[idx] && (
                                                <div
                                                    key={idx}
                                                    className="relative rounded-2xl overflow-hidden group cursor-pointer h-full"
                                                    onClick={() => setLightboxIndex(idx)}
                                                >
                                                    <img src={stay.images[idx]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={`Gallery ${idx}`} />
                                                    {idx === 4 && (
                                                        <div className="absolute inset-0 bg-primary/60 flex items-center justify-center">
                                                            <span className="text-white font-bold text-sm uppercase tracking-widest border-b border-secondary pb-1">View All</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )))}
                                        </div>
                                    </div>
                                </div>

                                {/* Amenities */}
                                <div>
                                    <h3 className="text-2xl font-serif text-white mb-8 flex items-center gap-3">
                                        <span className="w-8 h-[1px] bg-secondary" /> Amenities
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
                                        {stay.amenities && Object.entries(stay.amenities).filter(([_, v]) => v).map(([key]) => (
                                            <div key={key} className="flex items-center gap-3 text-gray-300 group">
                                                <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover:border-secondary transition-colors">
                                                    {getAmenityIcon(key)}
                                                </div>
                                                <span className="capitalize font-light tracking-wide">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            {/* RIGHT COLUMN: STICKY GLASS WIDGET */}
                            <div className="w-full lg:w-[35%] relative">
                                <div className="sticky top-28">
                                    <div className="bg-[#111] border border-white/10 p-8 rounded-[2rem] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)] relative overflow-hidden">
                                        {/* Decor */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 blur-[50px] rounded-full pointer-events-none" />

                                        <div className="flex justify-between items-end mb-8 relative z-10">
                                            <div>
                                                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Booking Price</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-3xl font-serif text-white">
                                                        ₹{isJPFarm ? "7,000" : stay.price?.toLocaleString()}
                                                    </span>
                                                    <span className="text-gray-500 text-xs">/ 24 hrs ({isJPFarm ? '1 Cottage' : 'Standard'})</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4 relative z-10">
                                            {/* Date Pickers */}
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider ml-1">Check In</label>
                                                    <CustomDatePicker selected={checkIn} onChange={setCheckIn} minDate={new Date().toISOString().split('T')[0]} placeholder="Select" />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider ml-1">Check Out</label>
                                                    <CustomDatePicker selected={checkOut} onChange={setCheckOut} minDate={checkIn} placeholder="Select" />
                                                </div>
                                            </div>

                                            {/* Guests & Options */}
                                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <span className="block text-sm text-white font-bold">Adults</span>
                                                        <span className="text-[10px] text-gray-500">Ages 13+</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 bg-primary/40 rounded-lg p-1 border border-white/5">
                                                        <button onClick={() => changeAdults(-1)} className="p-1 hover:text-white text-gray-400"><Minus size={14} /></button>
                                                        <span className="w-4 text-center text-sm font-bold text-white">{adults}</span>
                                                        <button onClick={() => changeAdults(1)} className="p-1 hover:text-white text-gray-400"><Plus size={14} /></button>
                                                    </div>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <span className="block text-sm text-white font-bold">Children</span>
                                                        <span className="text-[10px] text-gray-500">Ages 5-12</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 bg-black/40 rounded-lg p-1 border border-white/5">
                                                        <button onClick={() => changeChildren(-1)} className="p-1 hover:text-white text-gray-400"><Minus size={14} /></button>
                                                        <span className="w-4 text-center text-sm font-bold text-white">{children}</span>
                                                        <button onClick={() => changeChildren(1)} className="p-1 hover:text-white text-gray-400"><Plus size={14} /></button>
                                                    </div>
                                                </div>

                                                {/* Smart Booking Options for JP Farm */}
                                                {isJPFarm && bookingSummary && (
                                                    <div className="space-y-3 pt-2 border-t border-white/5">
                                                        <div className="flex justify-between items-center">
                                                            <label className="text-[10px] uppercase font-bold text-secondary tracking-widest">Select Your Experience</label>
                                                        </div>

                                                        {/* Option 1: Current Selection */}
                                                        <div
                                                            className={`relative p-3 rounded-xl border transition-all cursor-pointer ${(cottages * COTTAGE_BASE_CAPACITY) < (adults + children)
                                                                ? 'bg-secondary/10 border-secondary'
                                                                : 'bg-white/5 border-white/10 hover:border-white/30'
                                                                }`}
                                                            onClick={() => { }}
                                                        >
                                                            <div className="flex justify-between items-start mb-1">
                                                                <div>
                                                                    <span className="block text-white font-bold text-sm">
                                                                        {cottages} Cottage{(cottages > 1) && 's'} & Guests
                                                                    </span>
                                                                    <span className="text-xs text-gray-400">
                                                                        Fits {cottages * COTTAGE_BASE_CAPACITY} comfortably + {Math.max(0, (adults + children) - (cottages * COTTAGE_BASE_CAPACITY))} extra
                                                                    </span>
                                                                </div>
                                                                <div className="text-right">
                                                                    <span className="block text-secondary font-bold">₹{bookingSummary.total.toLocaleString()}</span>
                                                                    <span className="text-[10px] text-gray-500">Total</span>
                                                                </div>
                                                            </div>
                                                            {/* Extra Fee Indicator */}
                                                            {Math.max(0, (adults + children) - (cottages * COTTAGE_BASE_CAPACITY)) > 0 && (
                                                                <div className="mt-2 flex items-center gap-2 text-[10px] text-yellow-500/80 bg-yellow-500/10 px-2 py-1 rounded-md">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                                                                    Includes extra guest fees
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Option 2: Suggest Upgrade (More Space) */}
                                                        {(() => {
                                                            const totalPax = adults + children;
                                                            const currentCap = cottages * COTTAGE_BASE_CAPACITY;
                                                            // Only show upgrade option if we have extra people AND we are not hitting max cottages
                                                            if (totalPax > currentCap && cottages < MAX_COTTAGES) {
                                                                const neededCottages = Math.ceil(totalPax / COTTAGE_BASE_CAPACITY);
                                                                // Avoid suggesting same cottage count
                                                                if (neededCottages > cottages) {
                                                                    const upgradePricePerNight = neededCottages * 7000;
                                                                    const upgradeTotal = upgradePricePerNight * bookingSummary.nights;

                                                                    return (
                                                                        <div
                                                                            className="relative p-3 rounded-xl border border-white/10 bg-primary/40 hover:bg-white/5 transition-all cursor-pointer group"
                                                                            onClick={() => setCottages(neededCottages)}
                                                                        >
                                                                            <div className="absolute top-0 right-0 px-2 py-1 bg-white/10 rounded-bl-lg text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-md border-b border-l border-white/5">
                                                                                Recommended for Comfort
                                                                            </div>
                                                                            <div className="flex justify-between items-start mb-1">
                                                                                <div>
                                                                                    <span className="block text-gray-300 group-hover:text-white font-bold text-sm transition-colors">
                                                                                        Upgrade to {neededCottages} Cottages
                                                                                    </span>
                                                                                    <span className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                                                                                        No extra guest fees • More space
                                                                                    </span>
                                                                                </div>
                                                                                <div className="text-right">
                                                                                    <span className="block text-white font-bold">₹{upgradeTotal.toLocaleString()}</span>
                                                                                    <span className="text-[10px] text-gray-500">Total</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                }
                                                            }
                                                            return null;
                                                        })()}

                                                        {/* Manual Counter Toggle */}
                                                        <div className="flex justify-between items-center py-2 border-t border-white/5 mt-2">
                                                            <span className="text-[10px] text-gray-500">Manual Cottage Adjustment</span>
                                                            <div className="flex items-center gap-3 bg-black/40 rounded-lg p-1 border border-white/5">
                                                                <button onClick={() => changeCottages(-1)} className="p-1 hover:text-white text-gray-400"><Minus size={12} /></button>
                                                                <span className="w-4 text-center text-xs font-bold text-gray-300">{cottages}</span>
                                                                <button onClick={() => changeCottages(1)} className="p-1 hover:text-white text-gray-400"><Plus size={12} /></button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Summary for Standard Stays (Non-JP or Fallback) */}
                                                {(!isJPFarm) && bookingSummary && (
                                                    <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-4 mt-4 space-y-2">
                                                        {bookingSummary.details.map((d, i) => (
                                                            <div key={i} className="flex justify-between text-xs text-gray-400">
                                                                <span>{d.label}</span>
                                                                <span className="text-white">₹{d.value.toLocaleString()}</span>
                                                            </div>
                                                        ))}
                                                        <div className="flex justify-between text-lg font-serif text-secondary font-bold pt-2 border-t border-secondary/20 mt-2">
                                                            <span>Total</span>
                                                            <span>₹{bookingSummary.total.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                )}

                                                <button
                                                    onClick={() => handleAction('book')}
                                                    className="w-full py-4 bg-secondary text-black font-bold uppercase tracking-widest text-sm rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)] mt-4"
                                                >
                                                    Reserve Now
                                                </button>

                                                <button
                                                    onClick={() => handleAction('inquiry')}
                                                    className="w-full py-3 bg-transparent border border-white/10 text-gray-400 font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white/5 hover:text-white transition-all flex items-center justify-center gap-2"
                                                >
                                                    <MessageCircle size={16} /> WhatsApp Inquiry
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- REVIEWS SECTION (Unified) --- */}
                    <div className="container mx-auto px-6 max-w-7xl mt-20 mb-20">
                        <div className="bg-primary overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-2">
                                {/* Carousel Column */}
                                <div className="p-8 md:p-12 flex flex-col justify-center relative">
                                    <ReviewCarousel accommodationId={stay._id} embedded refreshTrigger={refreshReviews} />
                                </div>

                                {/* Form Column */}
                                <div className="p-8 md:p-12">
                                    <ReviewForm accommodationId={stay._id} embedded onReviewSubmitted={() => setRefreshReviews(p => p + 1)} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {relatedStays.length > 0 && (
                        <div className="container mx-auto px-6 max-w-7xl mt-20 mb-10">
                            <h3 className="text-3xl font-serif text-white mb-10 flex items-center gap-4">
                                <span className="w-12 h-[1px] bg-secondary" /> You May Also Like
                            </h3>

                            {/* Horizontal Scroll Container */}
                            <div className="flex gap-6 overflow-x-visible snap-x snap-mandatory scrollbar-hide">
                                {relatedStays.map((item) => (
                                    <Link
                                        to={`/villas/${item.slug || item._id}`}
                                        key={item._id}
                                        className="min-w-[85%] md:min-w-[calc(50%-12px)] lg:min-w-[calc(33.333%-16px)] snap-center group block"
                                    >
                                        <div className="relative h-[450px] bg-[#0A0A0A] rounded-3xl overflow-hidden shadow-2xl border border-white/10 transition-all duration-500 hover:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.7)] hover:-translate-y-2">

                                            {/* Image */}
                                            <div className="absolute inset-0">
                                                <img
                                                    src={item.images?.[0] || "/placeholder.jpg"}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20" />
                                            </div>

                                            {/* Badge */}
                                            <div className="absolute top-6 left-6 z-20">
                                                <div className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">{item.accommodationType}</span>
                                                </div>
                                            </div>

                                            {/* Glass Info Panel */}
                                            <div className="absolute bottom-0 left-0 right-0 bg-primary/60 backdrop-blur-xl border-t border-white/10 p-6">
                                                <div className="mb-4">
                                                    <h3 className="text-xl font-serif text-white mb-1 leading-tight truncate">{item.title}</h3>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-1 text-gray-400 text-xs">
                                                            <MapPin className="h-3 w-3 text-secondary" />
                                                            <span className="tracking-wide">{item.location}</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="block text-secondary font-bold font-serif">₹{item.price?.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Stats */}
                                                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
                                                    <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-1.5 rounded-lg bg-white/5">
                                                        <Users size={14} className="text-secondary" />
                                                        <span className="text-[9px] uppercase font-bold">{item.guest || 4} Guests</span>
                                                    </div>
                                                    <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-1.5 rounded-lg bg-white/5">
                                                        <Bed size={14} className="text-secondary" />
                                                        <span className="text-[9px] uppercase font-bold">{item.bedrooms || 2} Beds</span>
                                                    </div>
                                                    <div className="flex flex-col items-center justify-center gap-1 text-gray-300 p-1.5 rounded-lg bg-white/5">
                                                        <Maximize size={14} className="text-secondary" />
                                                        <span className="text-[9px] uppercase font-bold">{item.size || '3000'} Sqft</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    <AnimatePresence>
                        {lightboxIndex !== null && (
                            <Lightbox
                                images={stay.images}
                                index={lightboxIndex}
                                onClose={() => setLightboxIndex(null)}
                            />
                        )}
                    </AnimatePresence>

                </div>
            </div>
        </MainLayout>
    );
};

export default AccommodationDetails;
