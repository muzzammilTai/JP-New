import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, Youtube } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-primary border-t border-white/5 pt-20 pb-10">
            <div className="container mx-auto px-6 md:px-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16 text-center md:text-left">
                    {/* Brand */}
                    <div className="md:col-span-4 space-y-6 flex flex-col items-center md:items-start">
                        <Link to="/" className="inline-block">
                            <img src="https://res.cloudinary.com/dxbgqvipy/image/upload/v1765279545/Pre-Navratri_Party_fhr3ld.png" alt="JP Farmstays" className="h-16 w-auto object-contain" />
                        </Link>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-sm mx-auto md:mx-0">
                            An exclusive collection of luxury farmhouses and villas.
                            Where modern elegance meets nature's tranquility.
                            The perfect backdrop for your life's most beautiful moments.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div className="md:col-span-2">
                        <h3 className="text-secondary font-bold text-xs uppercase tracking-widest mb-6">Explore</h3>
                        <ul className="space-y-4 text-sm text-gray-400 flex flex-col items-center md:items-start">
                            <li><Link to="/villas" className="hover:text-white transition-colors">Villas</Link></li>
                            <li><Link to="/farmhouses" className="hover:text-white transition-colors">Farmhouses</Link></li>
                            <li><Link to="/weddings" className="hover:text-white transition-colors">Weddings</Link></li>
                            <li><Link to="/experiences" className="hover:text-white transition-colors">Experiences</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-2">
                        <h3 className="text-secondary font-bold text-xs uppercase tracking-widest mb-6">Company</h3>
                        <ul className="space-y-4 text-sm text-gray-400 flex flex-col items-center md:items-start">
                            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                            <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                        </ul>
                    </div>

                    {/* Interaction */}
                    <div className="md:col-span-4">
                        <h3 className="text-secondary font-bold text-xs uppercase tracking-widest mb-6">Get in Touch</h3>
                        <ul className="space-y-4 text-sm text-gray-400 mb-8 flex flex-col items-center md:items-start">
                            <li className="flex items-start gap-4">
                                <MapPin className="h-5 w-5 text-secondary shrink-0" />
                                <span>JP Farm, Ichhapore, Navsari, Gujarat 396445</span>
                            </li>
                            <li className="flex items-start gap-4 text-left">
                                <Phone className="h-5 w-5 text-secondary shrink-0 mt-1" />
                                <div className="flex flex-col">
                                    <span>+91 98256 90929</span>
                                    <span>+91 63543 95541</span>
                                    <span>+91 92655 05894</span>
                                </div>
                            </li>
                            <li className="flex items-center gap-4">
                                <Mail className="h-5 w-5 text-secondary shrink-0" />
                                <span>officialjpdevelopers@gmail.com</span>
                            </li>
                        </ul>
                        <div className="flex gap-4 justify-center md:justify-start">
                            {[Instagram, Facebook, Youtube].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center text-white hover:bg-secondary hover:border-secondary hover:text-primary transition-all duration-300">
                                    <Icon className="h-5 w-5" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-600 text-center md:text-left">
                    <p>&copy; {new Date().getFullYear()} JP Farmstays & Villas. All rights reserved.</p>
                    <p>Designed with luxury in mind.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
