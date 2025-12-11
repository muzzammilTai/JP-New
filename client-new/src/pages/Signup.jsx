import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { CLOUDINARY_ASSETS } from '../utils/cloudinary-assets';

const Signup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth(); // Assuming register function exists in AuthContext
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register({ name, email, password });
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainLayout>
            <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-primary -mt-20 pt-20">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-primary/60 z-10" />
                    <img
                        src={CLOUDINARY_ASSETS['IMG_20250605_125342330_HDR_AE']}
                        alt="Background"
                        className="w-full h-full object-cover opacity-50 block"
                    />
                </div>

                <div className="relative z-20 w-full max-w-md p-8 bg-primary/80 backdrop-blur-lg border border-white/10 shadow-2xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-serif text-white mb-2">Create Account</h2>
                        <p className="text-gray-400 text-sm">Join our exclusive community</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-100 p-3 mb-6 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-secondary text-xs uppercase tracking-widest mb-2 font-bold">Full Name</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-secondary transition-colors"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-secondary text-xs uppercase tracking-widest mb-2 font-bold">Email Address</label>
                            <input
                                type="email"
                                required
                                className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-secondary transition-colors"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-secondary text-xs uppercase tracking-widest mb-2 font-bold">Password</label>
                            <input
                                type="password"
                                required
                                className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-secondary transition-colors"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-secondary text-primary font-bold uppercase tracking-widest py-3 hover:bg-white hover:text-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Registering...' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-gray-500 text-sm">
                            Already have an account?{' '}
                            <Link to="/login" className="text-white hover:text-secondary font-bold transition-colors">Sign In</Link>
                        </p>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default Signup;
