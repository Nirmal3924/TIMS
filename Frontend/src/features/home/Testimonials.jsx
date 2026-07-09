'use client';
import { motion } from 'framer-motion';

const TESTIMONIALS = [
  {
    name: "Praveen Sharma",
    role: "MCA Student",
    text: "TIMS helped me manage internships, projects and training records in one place. The experience was seamless.",
    avatar: "bg-blue-100 text-blue-600",
    rotation: "-rotate-2"
  },
  {
    name: "Rohit Kumar",
    role: "Full Stack Developer",
    text: "The attendance tracking and progress monitoring features saved a lot of administrative effort.",
    avatar: "bg-green-100 text-green-600",
    rotation: "rotate-1"
  },
  {
    name: "Anjali Singh",
    role: "Cybersecurity Student",
    text: "The platform gave me complete visibility of my internship journey and certification progress.",
    avatar: "bg-purple-100 text-purple-600",
    rotation: "-rotate-1"
  },
  {
    name: "Vikas Sharma",
    role: "Backend Developer",
    text: "The trainer management and reporting modules are incredibly useful.",
    avatar: "bg-orange-100 text-orange-600",
    rotation: "rotate-2"
  },
  {
    name: "Neha Verma",
    role: "Cloud Computing Student",
    text: "The dashboard helped me stay on track with assessments and project submissions.",
    avatar: "bg-pink-100 text-pink-600",
    rotation: "-rotate-2"
  }
];

// Duplicate for seamless infinite loop
const DUPLICATED_TESTIMONIALS = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

export default function Testimonials() {
  return (
    <section className="relative w-full pb-16 bg-transparent overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-16 md:mt-20">
        
        {/* Inner Rounded Yellow Container */}
        <div className="bg-[#FFD800] rounded-[40px] pt-12 pb-14 overflow-hidden shadow-sm">
          
          {/* Header */}
          <div className="px-8 md:px-[60px] mb-10 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-[40px] md:text-[56px] lg:text-[64px] font-black text-[#111111] tracking-tighter leading-[1.1]"
            >
              What Our Students Say
            </motion.h2>
          </div>

          {/* Infinite Marquee Slider (Left to Right) */}
          <div className="relative flex overflow-hidden group py-6">
            {/* Fading Edges */}
            <div className="absolute left-0 top-0 w-20 md:w-32 h-full bg-gradient-to-r from-[#FFD800] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 w-20 md:w-32 h-full bg-gradient-to-l from-[#FFD800] to-transparent z-10 pointer-events-none" />
            
            <motion.div
              // Animating from -50% to 0% to move Left to Right seamlessly
              animate={{ x: ["-33.33%", "0%"] }} 
              transition={{ 
                repeat: Infinity, 
                ease: "linear", 
                duration: 50 
              }}
              className="flex whitespace-nowrap gap-6 w-max group-hover:[animation-play-state:paused] px-4"
            >
              {DUPLICATED_TESTIMONIALS.map((t, idx) => (
                <div 
                  key={idx} 
                  className={`
                    flex flex-col flex-shrink-0 
                    w-[300px] sm:w-[320px] lg:w-[340px] h-[320px] sm:h-[340px] 
                    bg-white rounded-[32px] p-8
                    shadow-[0_15px_30px_rgba(0,0,0,0.04)]
                    hover:shadow-[0_25px_50px_rgba(0,0,0,0.08)]
                    transition-all duration-300 hover:-translate-y-2 cursor-pointer
                    ${t.rotation} hover:rotate-0
                    whitespace-normal
                  `}
                >
                  {/* Top: Avatar, Name, Role */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${t.avatar}`}>
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-[18px] md:text-[20px] font-bold text-[#111111] leading-tight mb-1">{t.name}</h4>
                      <p className="text-[14px] md:text-[15px] font-semibold text-gray-500">{t.role}</p>
                    </div>
                  </div>

                  {/* Middle: Testimonial */}
                  <div className="flex-grow">
                    <p className="text-[18px] sm:text-[19px] text-gray-800 font-medium leading-[1.5] tracking-tight">
                      "{t.text}"
                    </p>
                  </div>

                  {/* Bottom: Icons */}
                  <div className="flex items-center gap-4 pt-4 mt-auto border-t border-gray-100 text-gray-400">
                    <button className="hover:text-pink-500 transition-colors flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                      <span className="text-[13px] font-semibold">Like</span>
                    </button>
                    <button className="hover:text-blue-500 transition-colors flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                      <span className="text-[13px] font-semibold">Reply</span>
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
