'use client';
import { motion } from 'framer-motion';
import { useRef } from 'react';

const PATHS = [
  {
    title: "MERN Stack Development",
    description: "Master React, Node.js, Express, MongoDB and build full-stack web applications from scratch.",
    cta: "Start Learning →",
    bgColor: "bg-[#D4E4F6]", // Pastel Blue
    rotation: "-rotate-2"
  },
  {
    title: "Backend Engineering",
    description: "Learn APIs, Databases, Authentication, PostgreSQL, System Design and scalable backend architecture.",
    cta: "Explore Backend →",
    bgColor: "bg-[#D4F6E1]", // Pastel/Vibrant Green
    rotation: "rotate-1"
  },
  {
    title: "Cybersecurity Fundamentals",
    description: "Understand network security, ethical hacking, threat detection and modern cybersecurity practices.",
    cta: "Explore Cybersecurity →",
    bgColor: "bg-[#F6E1D4]", // Bright/Pastel Orange
    rotation: "-rotate-1"
  }
];

export default function PopularPaths() {
  const containerRef = useRef(null);
  
  return (
    <section className="relative w-full py-20 bg-transparent overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Inner Rounded Pink Container */}
        <div className="bg-[#F4D7DF] rounded-[32px] md:rounded-[40px] p-8 md:p-12 lg:p-16 shadow-sm border border-pink-100/50">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <h2 className="text-4xl md:text-6xl font-black text-[#111111] tracking-tighter leading-[1.1] max-w-[500px]">
                Popular Learning Paths
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            >
              <button className="px-8 py-3.5 rounded-full bg-blue-600 text-white font-bold text-[16px] md:text-[18px] hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-1 active:translate-y-0">
                View All Programs →
              </button>
            </motion.div>
          </div>

          {/* Cards Horizontal Scroll Container */}
          <div 
            ref={containerRef}
            className="flex overflow-x-auto gap-6 pb-12 pt-6 px-2 -mx-2 snap-x snap-mandatory hide-scrollbar"
          >
            {PATHS.map((path, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, delay: idx * 0.1, ease: "easeOut" }}
                className={`
                  group relative min-w-[300px] sm:min-w-[350px] lg:min-w-[400px] w-[85vw] sm:w-[350px] lg:w-[400px] 
                  h-[450px] md:h-[500px] lg:h-[520px] 
                  ${path.bgColor} rounded-[28px] p-8 md:p-10 
                  flex flex-col justify-between
                  snap-center flex-shrink-0 cursor-pointer
                  shadow-sm hover:shadow-xl
                  transition-all duration-500 ease-out hover:-translate-y-3
                  ${path.rotation} hover:rotate-0
                `}
              >
                <div>
                  <h3 className="text-[36px] md:text-[42px] lg:text-[48px] font-black text-[#111111] leading-[1.05] tracking-tight mb-5">
                    {path.title}
                  </h3>
                  <p className="text-[17px] md:text-[19px] text-gray-800 font-medium leading-[1.5] max-w-[95%]">
                    {path.description}
                  </p>
                </div>

                <div className="mt-auto pt-6">
                  <div className="inline-flex items-center gap-2 text-[17px] md:text-[19px] font-bold text-[#111111] border-b-[3px] border-transparent group-hover:border-[#111111] pb-0.5 transition-all">
                    <span>{path.cta}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
        </div>
      </div>
      
      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}
