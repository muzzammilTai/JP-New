import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, MapPin, X, ArrowUpRight } from 'lucide-react';
import { getReviews } from '../../services/api';
import { format } from 'date-fns';

const MOCK_REVIEWS = [
    {
        _id: 1,
        name: "Aarav Patel",
        createdAt: "2024-10-15",
        rating: 5,
        comment: "The JP Farm experience was absolutely surreal. The villa was pristine, and the private pool was the highlight of our stay.",
        location: "Mumbai"
    },
    {
        _id: 2,
        name: "Sarah Jenkins",
        createdAt: "2024-09-20",
        rating: 5,
        comment: "Hosted our wedding here and it was magical. The grounds are impeccably maintained and the staff went above and beyond.",
        location: "London"
    },
    {
        _id: 3,
        name: "Rajesh Kumar",
        createdAt: "2024-11-05",
        rating: 5,
        comment: "Perfect weekend getaway from the city chaos. Quiet, luxurious, and completely private. Will definitely return.",
        location: "Surat"
    },
    {
        _id: 4,
        name: "Emily Chen",
        createdAt: "2024-08-10",
        rating: 5,
        comment: "The attention to detail in the amenities is unmatched. From the high-end sound system to the comfortable bedding - 10/10.",
        location: "Singapore"
    },
    {
        _id: 5,
        name: "Vikram Singh",
        createdAt: "2024-12-01",
        rating: 5,
        comment: "Exceptional hospitality. It felt like our own private resort. The 'Golden Hour' at the farm is something else entirely.",
        location: "Delhi"
    }
];

const ReviewCard = ({ review, embedded, onReadMore, layoutId }) => {
    const dateStr = review.createdAt ? format(new Date(review.createdAt), 'MMM yyyy') : 'Recent';

    // Parse location from comment if present: "[Location] Comment text"
    let location = review.location;
    let comment = review.comment;
    if (comment) {
        const locationMatch = comment.match(/^\[(.*?)\]\s*/);
        if (locationMatch) {
            location = locationMatch[1];
            comment = comment.replace(/^\[.*?\]\s*/, '');
        }
    }

    const isLongReview = comment && comment.length > 180;

    return (
        <motion.div
            layoutId={layoutId}
            className={`${embedded ? 'w-[280px] md:w-[320px] p-6' : 'w-[350px] md:w-[450px] p-8'} flex flex-col h-full flex-shrink-0 bg-neutral-900/50 backdrop-blur-md border border-white/5 rounded-3xl mx-4 relative group hover:border-secondary/30 transition-colors`}
        >
            <Quote className={`absolute top-8 right-8 text-secondary/20 h-10 w-10 group-hover:text-secondary/40 transition-colors ${embedded ? 'scale-75 origin-top-right' : ''}`} />

            <div className="flex gap-1 mb-6">
                {[...Array(review.rating || 5)].map((_, i) => (
                    <Star key={i} size={embedded ? 14 : 16} className="fill-secondary text-secondary" />
                ))}
            </div>
            <p className={`text-gray-300 leading-relaxed mb-12 font-light line-clamp-4 ${embedded ? 'text-sm' : 'text-lg'}`}>"{comment}"</p>

            {isLongReview && (
                <button
                    onClick={() => onReadMore(review, layoutId)}
                    className="absolute bottom-6 right-6 flex items-center gap-1.5 text-secondary text-xs uppercase tracking-wider font-bold hover:text-white transition-colors z-20 cursor-pointer"
                    title="Read full review"
                >
                    Read More <ArrowUpRight size={14} />
                </button>
            )}

            <div className="flex items-center gap-4 mt-auto">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-yellow-700 flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
                    {review.name ? review.name.charAt(0).toUpperCase() : 'G'}
                </div>
                <div>
                    <h4 className="text-white font-bold text-sm">{review.name || "Guest"}</h4>
                    <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                        {location && (
                            <>
                                <MapPin size={10} className="text-secondary" />
                                <span className="uppercase tracking-wider font-medium text-gray-400 mr-2">{location}</span>
                            </>
                        )}
                        <span className="uppercase tracking-wider opacity-60 text-[10px]">{dateStr}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const ReviewCarousel = ({ accommodationId = null, embedded = false, refreshTrigger = 0 }) => {
    const [reviews, setReviews] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null); // { review, layoutId }

    useEffect(() => {
        const loadReviews = async () => {
            const data = await getReviews(accommodationId);
            if (data && data.length > 0) {
                setReviews(data);
            } else if (!accommodationId) {
                setReviews(MOCK_REVIEWS); // Fallback to mock only if main home page (no ID)
            } else {
                setReviews([]); // No reviews for this property yet
            }
        };
        loadReviews();
    }, [accommodationId, refreshTrigger]);

    const displayReviews = reviews.length > 0 ? reviews : MOCK_REVIEWS;
    const Container = embedded ? 'div' : 'section';

    // Helper to parse location for modal
    const getReviewContent = (review) => {
        let location = review.location;
        let comment = review.comment;
        if (comment) {
            const locationMatch = comment.match(/^\[(.*?)\]\s*/);
            if (locationMatch) {
                location = locationMatch[1];
                comment = comment.replace(/^\[.*?\]\s*/, '');
            }
        }
        return { location, comment };
    };

    const handleReadMore = (review, layoutId) => {
        setSelectedItem({ review, layoutId });
    };

    return (
        <Container className={embedded ? "w-full overflow-hidden py-10" : "py-24 bg-primary border-t border-white/5 overflow-hidden"}>
            <style>{`
                @keyframes scroll-left {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-scroll {
                    animation: scroll-left ${Math.max(40, displayReviews.length * 8)}s linear infinite;
                }
                .animate-scroll.paused {
                    animation-play-state: paused;
                }
            `}</style>

            <div className={`container mx-auto px-6 ${embedded ? 'mb-8' : 'mb-12'} text-center`}>
                <h2 className={`${embedded ? 'text-2xl md:text-4xl' : 'text-3xl md:text-5xl'} font-serif text-white mb-4`}>Guest <span className="text-secondary italic">Stories</span></h2>
                <div className="w-20 h-1 bg-secondary mx-auto" />
            </div>

            <div className="relative flex w-full">
                <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-primary to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-primary to-transparent z-10 pointer-events-none" />

                <div
                    className={`flex ${selectedItem ? 'paused' : ''} animate-scroll`}
                    style={{ width: "max-content" }}
                >
                    {[...displayReviews, ...displayReviews].map((review, index) => (
                        <ReviewCard
                            key={`${review._id || index}-${index}`}
                            layoutId={`review-card-${index}`}
                            review={review}
                            embedded={embedded}
                            onReadMore={handleReadMore}
                        />
                    ))}
                </div>
            </div>

            {/* Read More Modal with Layout Animation */}
            <AnimatePresence>
                {selectedItem && (() => {
                    const { review, layoutId } = selectedItem;
                    const { location, comment } = getReviewContent(review);
                    const dateStr = review.createdAt ? format(new Date(review.createdAt), 'MMM yyyy') : 'Recent';
                    return (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSelectedItem(null)}
                                className="absolute inset-0 bg-primary/80 backdrop-blur-sm"
                            />
                            <motion.div
                                layoutId={layoutId} // Shared element transition
                                className="bg-[#111] border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto relative z-10 shadow-2xl custom-scrollbar"
                            >
                                <button
                                    onClick={() => setSelectedItem(null)}
                                    className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white/50 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
                                >
                                    <X size={20} />
                                </button>

                                <div className="flex gap-1 mb-6">
                                    {[...Array(review.rating || 5)].map((_, i) => (
                                        <Star key={i} size={20} className="fill-secondary text-secondary" />
                                    ))}
                                </div>

                                <div className="prose prose-invert max-w-none mb-8">
                                    <p className="text-lg md:text-xl text-gray-200 leading-relaxed whitespace-pre-line font-light">
                                        "{comment}"
                                    </p>
                                </div>

                                <div className="flex items-center gap-4 pt-6 border-t border-white/10 mt-auto">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-secondary to-yellow-700 flex items-center justify-center text-black font-bold text-lg flex-shrink-0">
                                        {review.name ? review.name.charAt(0).toUpperCase() : 'G'}
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold text-lg">{review.name || "Guest"}</h4>
                                        <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                                            {location && (
                                                <>
                                                    <MapPin size={12} className="text-secondary" />
                                                    <span className="uppercase tracking-wider font-medium text-gray-400">{location}</span>
                                                    <span className="opacity-50">•</span>
                                                </>
                                            )}
                                            <span className="uppercase tracking-wider opacity-75">{dateStr}</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    );
                })()}
            </AnimatePresence>
        </Container>
    );
};

export default ReviewCarousel;
