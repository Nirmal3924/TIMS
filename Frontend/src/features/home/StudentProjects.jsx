'use client';
import { motion } from 'framer-motion';

const PROJECTS = [
  {
    title: "AR E-Commerce Platform",
    category: "WebAR Project",
    student: "Sarah Jenkins",
    tech: "Next.js, Three.js, WebXR",
    image: "https://images.unsplash.com/photo-1617802690992-15d93263d3a9?q=80&w=800&auto=format&fit=crop",
    color: "from-purple-500/20 to-pink-500/20"
  },
  {
    title: "Training Management Dashboard",
    category: "Full Stack Project",
    student: "David Chen",
    tech: "React, Node.js, PostgreSQL",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
    color: "from-blue-500/20 to-cyan-500/20"
  },
  {
    title: "AI Resume Analyzer",
    category: "AI Project",
    student: "Priya Patel",
    tech: "Python, TensorFlow, React",
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?q=80&w=800&auto=format&fit=crop",
    color: "from-emerald-500/20 to-teal-500/20"
  },
  {
    title: "Internship Tracking System",
    category: "Enterprise Application",
    student: "Alex Rivera",
    tech: "Vue.js, Django, AWS",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop",
    color: "from-orange-500/20 to-amber-500/20"
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function StudentProjects() {
  return (
    <section className="relative w-full py-32 bg-[#F3F5F8] overflow-hidden">
      
      {/* Decorative Background Shapes */}
      {/* Top Left: Large red circle */}
      <motion.div 
        animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[10%] -left-[10%] w-[300px] h-[300px] lg:w-[450px] lg:h-[450px] bg-[#EF476F] rounded-full shadow-[0_30px_60px_rgba(239,71,111,0.3)] opacity-90 z-0 pointer-events-none will-change-transform"
      />

      {/* Top Right: Large pink abstract star */}
      <motion.div 
        animate={{ y: [0, 15, 0], x: [0, -10, 0], rotate: [0, 15, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[5%] -right-[15%] lg:-top-[15%] lg:-right-[5%] w-[350px] h-[350px] lg:w-[450px] lg:h-[450px] opacity-90 z-0 pointer-events-none will-change-transform"
      >
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_20px_40px_rgba(255,107,158,0.3)]">
          <path fill="#FF6B9E" d="M100 0L125 65L195 65L138 105L160 170L100 130L40 170L62 105L5 65L75 65Z" />
        </svg>
      </motion.div>

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-sm"
          >
            <span>✨</span>
            <span className="text-sm font-bold text-gray-800 tracking-wide uppercase">Student Achievements</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-black tracking-tight mb-6"
          >
            Featured Student Projects
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 max-w-2xl font-medium leading-relaxed"
          >
            Explore innovative projects, internships, websites, mobile apps and research work created by our students during their learning journey.
          </motion.p>
        </div>

        {/* Project Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="flex overflow-x-auto pb-10 lg:pb-0 lg:grid lg:grid-cols-4 gap-6 lg:gap-8 snap-x snap-mandatory hide-scrollbar"
        >
          {PROJECTS.map((project, idx) => (
            <motion.div 
              key={idx}
              variants={cardVariants}
              className="relative group min-w-[300px] md:min-w-[350px] lg:min-w-0 h-[450px] rounded-[24px] overflow-hidden bg-white shadow-sm hover:shadow-[0_40px_80px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out cursor-pointer hover:-translate-y-2 snap-center flex-shrink-0"
            >
              {/* Image Preview */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
                <div className={`absolute inset-0 bg-gradient-to-tr ${project.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              </div>

              {/* Default Content (Bottom) */}
              <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col justify-end h-full transform transition-transform duration-500 group-hover:translate-y-4 group-hover:opacity-0">
                <p className="text-white/80 font-semibold text-sm mb-2 uppercase tracking-wider">{project.category}</p>
                <h3 className="text-white text-2xl font-bold leading-tight">{project.title}</h3>
              </div>

              {/* Hover Content */}
              <div className="absolute inset-0 p-8 flex flex-col justify-center items-center text-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-black/40 backdrop-blur-sm">
                <p className="text-white/80 font-semibold text-sm mb-3 uppercase tracking-widest">{project.category}</p>
                <h3 className="text-white text-2xl font-bold mb-4">{project.title}</h3>
                
                <div className="w-12 h-1 bg-white/20 mb-4 rounded-full" />
                
                <p className="text-white font-medium mb-1">By {project.student}</p>
                <p className="text-white/70 text-sm mb-8">{project.tech}</p>
                
                <button className="px-6 py-2 bg-white text-black rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-transform">
                  View Case Study
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <button className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg transition-all hover:scale-105 active:scale-95 shadow-[0_15px_30px_-10px_rgba(37,99,235,0.4)]">
            View All Student Projects <span>→</span>
          </button>
        </motion.div>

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
