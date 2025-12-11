import React from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowRight, Leaf, ShieldCheck, HeartHandshake, Mountain, Users, Star,
    MapPin, Camera, Sparkles
} from "lucide-react";
import ReviewForm from "../components/ui/ReviewForm";

const About = () => {
    const features = [
        { Icon: Leaf, title: "Nature-first Design", desc: "Stays that blend into landscapes with minimal footprint and maximum calm." },
        { Icon: ShieldCheck, title: "Comfort & Care", desc: "Thoughtful amenities, attentive service, and spaces that feel like home." },
        { Icon: HeartHandshake, title: "Human Hospitality", desc: "Warm, genuine interactions that turn guests into friends." },
        { Icon: Mountain, title: "Authentic Escapes", desc: "Rustic charm with modern comfort—crafted for families and explorers." },
        { Icon: Users, title: "Gather & Celebrate", desc: "From intimate getaways to big moments—spaces shaped for togetherness." },
        { Icon: Star, title: "Curated Experiences", desc: "Bonfires, outdoor cinema, star-gazing, farm-to-table dining and more." },
    ];

    const stats = [
        { value: "30+", label: "Acres of Green" },
        { value: "15+", label: "Experiences" },
        { value: "2500+", label: "Happy Guests" },
        { value: "4.9", label: "Average Rating" },
    ];

    return (
        <MainLayout>
            <div className="bg-primary min-h-screen text-accent overflow-hidden">
                {/* Hero Section */}
                <section className="relative pt-32 pb-20 px-4">
                    <div className="absolute top-0 left-0 w-1/3 h-full bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />

                    <div className="max-w-7xl mx-auto text-center">
                        <motion.p
                            className="uppercase tracking-widest text-secondary text-xs font-bold mb-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            About Us
                        </motion.p>
                        <motion.h1
                            className="text-4xl md:text-7xl font-serif font-bold text-white mb-8 leading-tight"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            Nature-led stays. <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-white italic">Designed for slow moments.</span>
                        </motion.h1>
                        <motion.p
                            className="text-gray-400 text-lg md:text-2xl max-w-3xl mx-auto mb-12"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            At JP Farmstays & Villas, we craft soulful escapes rooted in warmth, comfort, and the quiet rhythm of nature.
                            Every detail—from architecture to experiences—is designed to help you breathe deeper and connect closer.
                        </motion.p>

                        <motion.div
                            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto"
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            {stats.map((stat, i) => (
                                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                    <h3 className="text-4xl font-serif text-secondary mb-2">{stat.value}</h3>
                                    <p className="text-gray-400 text-sm">{stat.label}</p>
                                </div>
                            ))}
                        </motion.div>
                    </div>
                </section>

                {/* Who We Are */}
                <section className="py-24 px-4 bg-black/50">
                    <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl md:text-5xl font-serif text-white mb-6">Rooted in hospitality. <br /> Elevated by design.</h2>
                            <p className="text-gray-400 text-lg mb-8">
                                We blend rural charm with modern comfort to create meaningful, unhurried stays.
                                Our team obsesses over the details—so your moments stay effortless, beautiful, and memorable.
                            </p>

                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                                    <div className="p-3 bg-secondary/10 rounded-full text-secondary"><MapPin size={20} /></div>
                                    <div>
                                        <h4 className="text-white font-bold">Hidden-away locations</h4>
                                        <p className="text-gray-400 text-sm">Close to the city. Closer to nature.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                                    <div className="p-3 bg-secondary/10 rounded-full text-secondary"><Camera size={20} /></div>
                                    <div>
                                        <h4 className="text-white font-bold">Photogenic spaces</h4>
                                        <p className="text-gray-400 text-sm">Warm light, textures, and cozy corners.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="grid grid-cols-2 gap-4">
                                <img src="https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&q=80&w=1000" className="rounded-2xl mt-12 w-full object-cover h-64" alt="About 1" />
                                <img src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=1000" className="rounded-2xl w-full object-cover h-64" alt="About 2" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Values Grid */}
                <section className="py-24 px-4">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-16">
                            <p className="text-secondary uppercase tracking-widest text-xs font-bold mb-2">Our Values</p>
                            <h2 className="text-4xl font-serif text-white">What shapes every stay</h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {features.map((f, i) => (
                                <motion.div
                                    key={i}
                                    className="p-8 rounded-3xl bg-neutral-900 border border-white/5 hover:border-secondary/50 transition-colors group"
                                    whileHover={{ y: -5 }}
                                >
                                    <f.Icon className="text-gray-500 group-hover:text-secondary mb-6 transition-colors" size={32} />
                                    <h3 className="text-xl font-serif text-white mb-3">{f.title}</h3>
                                    <p className="text-gray-400 leading-relaxed text-sm">{f.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="py-24 px-4">
                    <div className="max-w-5xl mx-auto text-center rounded-3xl bg-gradient-to-br from-secondary/20 to-secondary/5 border border-white/10 p-12 relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-5xl font-serif text-white mb-6">Ready for your next nature-led escape?</h2>
                            <p className="text-gray-300 text-lg mb-8">Whether it’s a weekend getaway, a family celebration, or a team retreat—we’d love to host you.</p>
                            <div className="flex justify-center gap-4">
                                <Link to="/villas" className="btn-primary flex items-center gap-2 bg-secondary text-black px-6 py-3 rounded-lg font-bold hover:bg-white transition-colors">
                                    Explore Stays <ArrowRight size={18} />
                                </Link>
                                <Link to="/contact" className="btn-secondary flex items-center gap-2 border border-white/20 text-white px-6 py-3 rounded-lg font-bold hover:bg-white hover:text-black transition-colors">
                                    Talk to us
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Review Submission Form */}
                <ReviewForm />

            </div>
        </MainLayout>
    );
};

export default About;
