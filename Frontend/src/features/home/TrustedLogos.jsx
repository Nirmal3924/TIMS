'use client';
import { motion } from 'framer-motion';

const LOGOS = [
  "Infosys", "TCS", "Wipro", "Accenture", "Cognizant", 
  "HCL", "Tech Mahindra", "Capgemini", "IBM", "Deloitte"
];

export default function TrustedLogos() {
  return (
    <section className="relative z-20 -mt-20 w-full max-w-[95%] mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white/80 backdrop-blur-2xl rounded-[40px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-white/40 p-10 md:p-14 overflow-hidden"
      >
        <div className="text-center mb-10">
          <h2 className="text-lg md:text-xl font-bold text-gray-800 tracking-tight">
            Trusted By Modern Training Organizations
          </h2>
        </div>

        {/* Infinite Marquee Slider */}
        <div className="relative flex overflow-hidden group">
          {/* Fading Edges */}
          <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-white/80 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-white/80 to-transparent z-10 pointer-events-none" />
          
          <motion.div
            animate={{ x: [0, -1035] }} // Adjust based on content width to create seamless loop
            transition={{ 
              repeat: Infinity, 
              ease: "linear", 
              duration: 25 
            }}
            className="flex whitespace-nowrap gap-6 group-hover:[animation-play-state:paused]"
          >
            {/* Double the array to make the infinite loop seamless */}
            {[...LOGOS, ...LOGOS, ...LOGOS].map((logo, index) => (
              <div 
                key={index} 
                className="flex-shrink-0 flex items-center justify-center px-8 py-4 bg-gray-50/80 backdrop-blur-md rounded-full border border-gray-100/50 shadow-sm transition-all hover:bg-white hover:shadow-md hover:-translate-y-1 cursor-default"
              >
                <span className="text-xl font-black tracking-tighter text-gray-400 mix-blend-luminosity uppercase">
                  {logo}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

      </motion.div>
    </section>
  );
}
