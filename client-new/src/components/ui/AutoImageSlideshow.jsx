import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AutoImageSlideshow = ({ images, interval = 4000 }) => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!images || images.length <= 1) return;

        const timer = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % images.length);
        }, interval);

        return () => clearInterval(timer);
    }, [images, interval]);

    const validImages = images && images.length > 0 ? images : ["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=2070"];

    return (
        <div className="w-full h-full relative overflow-hidden">
            <AnimatePresence>
                <motion.img
                    key={index}
                    src={validImages[index]}
                    alt={`Slide ${index}`}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.0, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full object-cover"
                />
            </AnimatePresence>
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors z-10" />
        </div>
    );
};

export default AutoImageSlideshow;
