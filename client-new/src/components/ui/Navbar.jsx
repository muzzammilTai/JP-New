import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Instagram, User, LogOut, LayoutDashboard } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const navRef = useRef(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();



    useEffect(() => {
        // Fetch Settings for Logo & Name (Placeholder logic)
        const fetchSettings = async () => {
            try {
                // Future settings fetch logic here
            } catch (e) { console.error("Settings load failed", e); }
        };
        fetchSettings();

        let ctx = gsap.context(() => {
            ScrollTrigger.create({
                start: 10,
                end: 99999,
                toggleClass: { className: "scrolled", targets: navRef.current },
                onUpdate: (self) => setIsScrolled(self.direction === 1 || self.scroll() > 10)
            });
        }, navRef);

        return () => ctx.revert();
    }, []);

    const handleLogout = () => {
        logout();
        setProfileOpen(false);
        navigate('/');
    };

    const navLinks = [
        { name: 'Stays', path: '/villas' },
        { name: 'Weddings', path: '/weddings' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <>
            <style>{`
                .scrolled {
                    background-color: #0a0a0ae6 !important;
                    backdrop-filter: blur(12px) !important;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
                    box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
                }
            `}</style>
            <nav ref={navRef} className="fixed top-0 left-0 w-full z-50 transition-all duration-300 bg-transparent backdrop-blur-sm text-white border-b border-white/5">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20 md:h-24">
                        {/* Logo */}
                        <Link to="/" className="flex-shrink-0 relative z-20">
                            <img src="https://res.cloudinary.com/dxbgqvipy/image/upload/v1765279545/Pre-Navratri_Party_fhr3ld.png" alt="JP Farmstays" className="h-12 md:h-16 lg:h-20 w-auto object-contain" />
                        </Link>

                        {/* Desktop Menu */}
                        <div className="hidden lg:block">
                            <div className="ml-10 flex items-baseline space-x-8">
                                {navLinks.map((link) => {
                                    const isActive = location.pathname === link.path;
                                    return (
                                        <Link
                                            key={link.name}
                                            to={link.path}
                                            className={`px-3 py-2 rounded-md text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 ${isActive
                                                ? "text-gradient-gold scale-110 relative before:content-[''] before:absolute before:-bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-1 before:h-1 before:bg-secondary before:rounded-full before:shadow-[0_0_10px_#D4AF37]"
                                                : "text-gray-300 hover:text-white hover:scale-105"
                                                }`}
                                        >
                                            {link.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="hidden lg:flex items-center space-x-6">
                            {user ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setProfileOpen(!profileOpen)}
                                        className="flex items-center gap-2 hover:text-secondary transition-colors focus:outline-none"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center border border-secondary">
                                            <User size={16} className="text-secondary" />
                                        </div>
                                        <span className="text-sm font-medium tracking-wide">{user.name || 'User'}</span>
                                    </button>

                                    {profileOpen && (
                                        <div className="absolute right-0 mt-3 w-48 bg-primary/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 animate-in fade-in slide-in-from-top-2">
                                            <div className="px-4 py-2 border-b border-white/10 mb-2">
                                                <p className="text-xs text-secondary-500 uppercase tracking-wider">Account</p>
                                            </div>
                                            <Link
                                                to="/dashboard"
                                                className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2"
                                                onClick={() => setProfileOpen(false)}
                                            >
                                                <LayoutDashboard size={14} /> Dashboard
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left block px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 flex items-center gap-2"
                                            >
                                                <LogOut size={14} /> Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link to="/login" className="text-sm hover:text-secondary uppercase tracking-wider font-medium">Login</Link>
                            )}

                            <Link to="/book" className="bg-secondary text-black px-6 py-2 rounded-xl hover:bg-white hover:text-black transition-all duration-300 uppercase text-xs font-bold tracking-widest shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:shadow-[0_0_25px_rgba(212,175,55,0.5)]">
                                Book Now
                            </Link>
                        </div>

                        {/* Mobile menu button */}
                        <div className="lg:hidden flex items-center gap-4">
                            {user && (
                                <Link to="/dashboard" className="p-2 text-secondary">
                                    <User size={20} />
                                </Link>
                            )}
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="text-gray-300 hover:text-white focus:outline-none"
                            >
                                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isOpen && (
                    <div className={`lg:hidden absolute w-full border-b border-white/10 shadow-2xl max-h-[calc(100vh-6rem)] overflow-y-auto ${isScrolled ? ' backdrop-blur-md bg-[#0a0a0ae6]' : 'bg-primary/20 backdrop-blur-md'}`}>
                        <div className="px-4 pt-4 pb-6 space-y-2">
                            {user && (
                                <div className="mb-6 pb-6 border-b border-white/10">
                                    <p className="text-secondary text-sm font-medium mb-1">Welcome back,</p>
                                    <p className="text-xl font-serif text-white">{user.name}</p>
                                </div>
                            )}

                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    className="text-gray-400 hover:text-white hover:pl-2 block px-3 py-3 rounded-md text-base font-medium transition-all duration-300"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}

                            {user ? (
                                <>
                                    <Link
                                        to="/dashboard"
                                        className="text-gray-400 hover:text-white hover:pl-2 block px-3 py-3 rounded-md text-base font-medium transition-all duration-300"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        Dashboard
                                    </Link>
                                    <button
                                        onClick={() => { handleLogout(); setIsOpen(false); }}
                                        className="w-full text-left text-red-400 hover:text-red-300 hover:pl-2 block px-3 py-3 rounded-md text-base font-medium transition-all duration-300"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <Link
                                    to="/login"
                                    className="text-gray-400 hover:text-white hover:pl-2 block px-3 py-3 rounded-md text-base font-medium transition-all duration-300"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Login
                                </Link>
                            )}

                            <Link to="/book" className="w-full text-center block bg-secondary text-black px-6 py-4 mt-6 font-bold uppercase tracking-widest text-sm" onClick={() => setIsOpen(false)}>
                                Book Your Stay
                            </Link>
                        </div>
                    </div>
                )}
            </nav>
        </>
    );
};

export default Navbar;
