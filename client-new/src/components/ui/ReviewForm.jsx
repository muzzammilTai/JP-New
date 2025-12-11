import { useState } from 'react';
import { Star, Send, Loader, CheckCircle } from 'lucide-react';
import { submitReview } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
const ReviewForm = ({ accommodationId = null, embedded = false, onReviewSubmitted }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        comment: ''
    });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [validationError, setValidationError] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setValidationError(true);
            return;
        }
        setValidationError(false);

        setStatus('loading');
        try {
            await submitReview({
                name: formData.name,
                rating,
                comment: formData.location ? `[${formData.location}] ${formData.comment}` : formData.comment,
                accommodation: accommodationId
            });
            setStatus('success');
            if (onReviewSubmitted) onReviewSubmitted();
            setFormData({ name: '', location: '', comment: '' });
            setRating(0);

            // Reset status after a few seconds
            setTimeout(() => setStatus('idle'), 5000);
        } catch (error) {
            console.error("Review submission error", error);
            setStatus('error');
        }
    };

    const Container = embedded ? 'div' : 'section';

    return (
        <Container className={embedded ? "w-full h-full" : "py-24 bg-transparent relative overflow-hidden"}>
            {/* Background decoration */}
            {!embedded && (
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-secondary/5 via-transparent to-transparent pointer-events-none" />
            )}

            <div className={`container mx-auto ${embedded ? 'px-0 max-w-full' : 'px-6 max-w-4xl'} relative z-10`}>
                <div className={`text-center ${embedded ? 'mb-8' : 'mb-16'}`}>
                    <h2 className={`${embedded ? 'text-2xl md:text-4xl' : 'text-3xl md:text-5xl'} font-serif text-white mb-6`}>Share Your <span className="text-secondary italic">Experience</span></h2>
                    {!embedded && (
                        <p className="text-gray-400 text-lg font-light max-w-2xl mx-auto">
                            Your stories help us craft better stays. Tell us about your favorite moments.
                        </p>
                    )}
                </div>

                <div className={`bg-neutral-900/80 backdrop-blur-md border border-white/10 ${embedded ? 'p-6 md:p-8 rounded-3xl bg-transparent border-none shadow-none backdrop-blur-none' : 'p-8 md:p-14 rounded-[2rem] shadow-2xl'} relative`}>
                    <AnimatePresence mode="wait">
                        {status === 'success' ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex flex-col items-center justify-center py-12 text-center"
                            >
                                <div className="w-24 h-24 rounded-full bg-secondary/20 flex items-center justify-center mb-8 border border-secondary/30">
                                    <CheckCircle size={48} className="text-secondary" />
                                </div>
                                <h3 className="text-3xl font-serif text-white mb-4">Thank You!</h3>
                                <p className="text-gray-400 text-lg font-light">Your review has been submitted and is pending approval.</p>
                                <button
                                    onClick={() => setStatus('idle')}
                                    className="mt-10 px-8 py-3 border border-white/20 rounded-full text-white text-sm font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                                >
                                    Write Another Review
                                </button>
                            </motion.div>
                        ) : (
                            <motion.form
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleSubmit}
                                className="space-y-8"
                            >
                                {/* Rating Stars */}
                                <div className="flex flex-col items-center gap-4">
                                    <label className="text-secondary text-xs uppercase tracking-[0.2em] font-bold">Rate Your Stay</label>
                                    <div className="flex gap-4">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                className="bg-transparent hover:bg-transparent focus:bg-transparent active:bg-transparent border-none outline-none focus:outline-none ring-0 focus:ring-0 transition-transform hover:scale-110 p-1"
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(0)}
                                                onClick={() => setRating(star)}
                                            >
                                                <Star
                                                    size={36}
                                                    className={`${(hoverRating || rating) >= star ? 'fill-secondary text-secondary drop-shadow-[0_0_15px_rgba(212,175,55,0.6)]' : 'text-white/20'} transition-all duration-300`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2 group">
                                        <label className="text-gray-400 text-xs uppercase tracking-widest font-bold ml-1 group-focus-within:text-white transition-colors">Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-secondary/50 transition-colors"
                                            placeholder="Eg. John Doe"
                                        />
                                    </div>
                                    <div className="space-y-2 group">
                                        <label className="text-gray-400 text-xs uppercase tracking-widest font-bold ml-1 group-focus-within:text-white transition-colors">Location</label>
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-secondary/50 transition-colors"
                                            placeholder="Eg. Mumbai"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 group">
                                    <label className="text-gray-400 text-xs uppercase tracking-widest font-bold ml-1 group-focus-within:text-white transition-colors">Review</label>
                                    <textarea
                                        required
                                        rows="4"
                                        value={formData.comment}
                                        onChange={e => setFormData({ ...formData, comment: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-secondary/50 transition-colors resize-none"
                                        placeholder="What did you love the most?"
                                    />
                                </div>

                                <div className="flex justify-center pt-6">
                                    <button
                                        type="submit"
                                        disabled={status === 'loading'}
                                        className="px-12 py-4 bg-secondary text-black font-serif font-bold text-lg rounded-full hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                                    >
                                        {status === 'loading' ? (
                                            <>Processing <Loader className="animate-spin" size={20} /></>
                                        ) : (
                                            <>Submit Review <Send size={20} /></>
                                        )}
                                    </button>
                                    {validationError && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="text-red-500 font-bold text-sm mt-3"
                                        >
                                            Please select a star rating to submit.
                                        </motion.p>
                                    )}
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </Container>
    );
};

export default ReviewForm;
