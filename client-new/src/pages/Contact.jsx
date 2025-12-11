import React from 'react';
import MainLayout from '../layouts/MainLayout';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube, Send } from 'lucide-react';

const Contact = () => {
    return (
        <MainLayout>
            <div className="bg-primary min-h-screen text-accent">
                {/* Header */}
                <div className="pt-32 pb-12 text-center px-4">
                    <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-6">Get in Touch</h1>
                    <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                        Whether you're planning a serene getaway, organizing an event, or just have a question, we’d love to hear from you.
                    </p>
                </div>

                <div className="max-w-7xl mx-auto px-4 pb-24 grid lg:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        className="space-y-8"
                    >
                        <div className="bg-neutral-900 border border-white/5 rounded-3xl p-8 space-y-8">
                            <div className="flex items-start gap-4">
                                <div className="p-4 rounded-full bg-secondary/10 text-secondary">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-2xl text-white mb-2">Visit Us</h3>
                                    <p className="text-gray-400">JP Farm, Ichhapore, Navsari, Gujarat 396445</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-4 rounded-full bg-secondary/10 text-secondary">
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-2xl text-white mb-2">Call Us</h3>
                                    <p className="text-gray-400 space-y-1">
                                        <span className="block">+91 98256 90929</span>
                                        <span className="block">+91 63543 95541</span>
                                        <span className="block">+91 92655 05894</span>
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-4 rounded-full bg-secondary/10 text-secondary">
                                    <Mail size={24} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-2xl text-white mb-2">Mail Us</h3>
                                    <p className="text-gray-400">officialjpdevelopers@gmail.com</p>
                                </div>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex gap-4 justify-center md:justify-start">
                            {[
                                { icon: Instagram, href: "#" },
                                { icon: Facebook, href: "#" },
                                { icon: Youtube, href: "#" }
                            ].map((s, i) => (
                                <a key={i} href={s.href} className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:bg-secondary hover:text-black hover:border-secondary transition-all">
                                    <s.icon size={20} />
                                </a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="bg-white rounded-3xl p-8 md:p-12 text-black"
                    >
                        <h3 className="text-3xl font-serif font-bold mb-2">Send us a Message</h3>
                        <p className="text-gray-500 mb-8">We usually respond within 24 hours.</p>

                        <form className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Full Name</label>
                                <input className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black transition-colors bg-transparent" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Email Address</label>
                                <input className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black transition-colors bg-transparent" placeholder="john@example.com" type="email" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Subject</label>
                                <input className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black transition-colors bg-transparent" placeholder="Inquiry about..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Message</label>
                                <textarea className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black transition-colors bg-transparent resize-none h-32" placeholder="Tell us more..." />
                            </div>

                            <button className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors">
                                <Send size={18} /> Send Message
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </MainLayout>
    );
};

export default Contact;
