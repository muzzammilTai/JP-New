import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const Marquee = () => {
    const items = [
        "Weddings", "Receptions", "Engagements", "Sangeet", "Haldi", "Mehendi",
        "Corporate Events", "Retreats", "Birthdays", "Anniversaries",
        "Baby Showers", "Film Shoots", "Private Parties", "Getaways"
    ];

    return (
        <div className="relative mx-auto overflow-hidden py-0 border-y border-secondary/20 bg-primary mb-10">
            {/* Fade Gradients - Using primary for seamless blend */}
            <div className="absolute left-0 top-0 bottom-0 w-32 md:w-32 bg-gradient-to-r from-primary to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-32 md:w-32 bg-gradient-to-l from-primary to-transparent z-10 pointer-events-none" />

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

export default Marquee;
