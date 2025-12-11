import React from 'react';
import MainLayout from '../layouts/MainLayout';
import { motion } from 'framer-motion';
import { Sparkles, Wine, Music, PartyPopper, Camera, Users, Star } from 'lucide-react';

/* ---------------- GOLD MARQUEE ---------------- */
const GoldenEventMarquee = () => {
    const items = [
        "Weddings", "Receptions", "Engagements", "Sangeet", "Haldi", "Mehendi",
        "Corporate Events", "Retreats", "Birthdays", "Anniversaries",
        "Baby Showers", "Film Shoots", "Private Parties", "Getaways"
    ];

    return (
        <div className="relative mx-auto overflow-hidden py-0 border-y border-secondary/20">
            {/* Fade Gradients */}
            <div className="absolute left-0 top-0 bottom-0 w-32 md:w-32 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-32 md:w-32 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

            {/* Animated Gold Gradient Text */}
            <div className="relative py-1 sm:py-2 overflow-hidden flex">
                <motion.div
                    className="flex items-center whitespace-nowrap"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ duration: 60, ease: "linear", repeat: Infinity }}
                    style={{ width: "max-content" }}
                >
                    {[...items, ...items].map((t, i) => (
                        <span
                            key={i}
                            className="flex items-center text-lg md:text-3xl font-serif font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-secondary via-[#F9E29C] to-secondary mr-8"
                        >
                            <Sparkles size={18} className="text-secondary mr-4" />
                            {t}
                        </span>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

const Weddings = () => {
    // Media from legacy or placeholder
    const images = [
        "https://res.cloudinary.com/dxbgqvipy/image/upload/v1765343631/DOC-20251210-WA0017_ufpzbf.webp",
        "https://res.cloudinary.com/dxbgqvipy/image/upload/v1765343632/DOC-20251210-WA0042_vxecqv.webp",
        "https://res.cloudinary.com/dxbgqvipy/image/upload/v1765343627/DOC-20251210-WA0033_dhcbet.jpg"
    ];

    const features = [
        { icon: Wine, title: "Premium Catering", text: "Curated menus for every palate." },
        { icon: Music, title: "Entertainment", text: "Live bands, DJs, and sound systems." },
        { icon: Camera, title: "Scenic Spots", text: "Picture-perfect backdrops everywhere." },
        { icon: Users, title: "Guest Management", text: "Seamless hospitality for your loved ones." }
    ];

    return (
        <MainLayout>
            <div className="bg-primary min-h-screen text-accent overflow-hidden">

                {/* Hero Section */}
                <section className="relative pt-32 pb-20 px-4">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-secondary/5 blur-[100px] rounded-full pointer-events-none" />

                    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Text Content */}
                        <motion.div
                            className="lg:col-span-5 space-y-8"
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div>
                                <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-4">
                                    Weddings <br /><span className="text-secondary italic">& Events</span>
                                </h1>
                                <p className="text-secondary tracking-widest uppercase text-xs md:text-sm font-bold">at JP Farmstays, Navsari</p>
                            </div>

                            <p className="text-gray-400 text-lg leading-relaxed border-l-2 border-secondary/30 pl-6">
                                Whether it's a grand wedding, an intimate engagement, or a corporate retreat —
                                our open-air venue with lush greenery and luxury cottages offers the perfect setting
                                for unforgettable celebrations in nature's lap.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {features.map((f, i) => (
                                    <motion.div
                                        key={i}
                                        className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors"
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                    >
                                        <f.icon className="text-secondary mb-2" size={24} />
                                        <h3 className="font-serif text-lg text-white mb-1">{f.title}</h3>
                                        <p className="text-gray-400 text-sm">{f.text}</p>
                                    </motion.div>
                                ))}
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-secondary text-black px-8 py-4 font-bold uppercase tracking-widest rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                            >
                                Plan Your Event
                            </motion.button>
                        </motion.div>

                        {/* Gallery Grid */}
                        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4 relative">
                            {/* Main Large Image */}
                            <motion.div
                                className="md:col-span-8 md:row-span-2 h-[300px] md:h-[500px] rounded-3xl overflow-hidden relative group"
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8 }}
                            >
                                <img src={images[0]} alt="Wedding Venue" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-6 left-6">
                                    <p className="text-white font-serif text-2xl">Grand Lawns</p>
                                </div>
                            </motion.div>

                            {/* Smaller Images */}
                            <motion.div
                                className="md:col-span-4 h-[200px] md:h-[240px] rounded-3xl overflow-hidden relative group"
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <img src={images[1]} alt="Decor" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            </motion.div>
                            <motion.div
                                className="md:col-span-4 h-[200px] md:h-[240px] rounded-3xl overflow-hidden relative group md:mt-[260px] md:-ml-[100%]"
                                // Tailwind grid hack to position it under the second column if using simple grid
                                // Actually let's just use standard flow for mobile, and grid placement for desktop
                                style={{ gridColumn: window.innerWidth >= 768 ? "span 4" : "auto" }}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <img src={images[2]} alt="Celebration" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            </motion.div>
                        </div>
                    </div>
                </section>

                <GoldenEventMarquee />

                {/* Additional Info Section */}
                <section className="py-24 px-4 bg-[#0a0a0a]">
                    <div className="max-w-4xl mx-auto text-center space-y-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                        >
                            <Sparkles className="mx-auto text-secondary mb-6 h-12 w-12" />
                            <h2 className="text-3xl md:text-5xl font-serif text-white mb-6">"Where moments become memories."</h2>
                            <p className="text-gray-400 text-lg">
                                From the Sangeet night under the stars to the wedding pheras in our gazebo,
                                every corner of JP Farmstays is photogenic, vibrant, and welcoming.
                            </p>
                        </motion.div>
                    </div>
                </section>
            </div>
        </MainLayout>
    );
};

export default Weddings;
