'use client';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function HeroSection() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/auth/login');
    router.prefetch('/auth/signup');
    router.prefetch('/courses');
  }, [router]);

  return (
    <section className="relative w-full h-[100vh] min-h-[700px] bg-[#F2F2F2] overflow-hidden flex flex-col items-center justify-center">
      
      {/* Top Navbar */}
      <nav className="absolute top-0 w-full z-50 py-6 px-8 md:px-12 flex justify-between items-center bg-transparent">
        <div className="flex items-center gap-14">
          <Link href="/" className="text-2xl lg:text-3xl font-extrabold text-black tracking-tight">TIMS</Link>
          <div className="hidden lg:flex items-center gap-10">
            <Link href="#features" className="text-[15px] font-semibold text-gray-700 hover:text-black transition-colors">Features</Link>
            <Link href="#solutions" className="text-[15px] font-semibold text-gray-700 hover:text-black transition-colors">Solutions</Link>
            <Link href="#pricing" className="text-[15px] font-semibold text-gray-700 hover:text-black transition-colors">Pricing</Link>
            <Link href="#about" className="text-[15px] font-semibold text-gray-700 hover:text-black transition-colors">About</Link>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/auth/login" className="hidden sm:block text-[15px] font-semibold text-gray-700 hover:text-black transition-colors px-2">
            Login
          </Link>
          <Link href="/auth/register" className="bg-black text-white px-6 py-3 rounded-full text-[15px] font-semibold hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Floating Decorative Elements (Framing the edges) */}
      
      {/* Top Left: Pink abstract star */}
      <motion.div 
        animate={{ 
          y: [0, -15, 0], 
          x: [0, 10, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[10%] -left-[15%] lg:-top-[15%] lg:-left-[5%] w-[250px] h-[250px] lg:w-[360px] lg:h-[360px] opacity-[0.85] z-0 pointer-events-none will-change-transform rotate-12"
      >
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_20px_40px_rgba(255,107,158,0.3)]">
          <path fill="#FF6B9E" d="M100 0L125 65L195 65L138 105L160 170L100 130L40 170L62 105L5 65L75 65Z" />
        </svg>
      </motion.div>

      {/* Top Right: Yellow rounded rectangle */}
      <motion.div 
        animate={{ 
          y: [0, 15, 0],
          x: [0, -10, 0]
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[5%] -right-[15%] lg:top-[5%] lg:-right-[8%] w-[200px] h-[280px] lg:w-[260px] lg:h-[360px] bg-[#FFD166] rounded-[60px] shadow-[0_25px_50px_rgba(255,209,102,0.35)] opacity-[0.85] z-0 pointer-events-none will-change-transform rotate-[22deg]"
      />

      {/* Bottom Left: Blue circle */}
      <motion.div 
        animate={{ 
          y: [0, -12, 0], 
          x: [0, -12, 0] 
        }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-[15%] -left-[10%] lg:-bottom-[15%] lg:-left-[5%] w-[220px] h-[220px] lg:w-[320px] lg:h-[320px] bg-[#118AB2] rounded-full shadow-[0_35px_70px_rgba(17,138,178,0.45)] opacity-[0.85] z-0 pointer-events-none will-change-transform"
      />

      {/* Bottom Right: Green triangle */}
      <motion.div 
        animate={{ 
          y: [0, 15, 0],
          x: [0, -15, 0]
        }}
        transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-[10%] -right-[15%] lg:-bottom-[15%] lg:-right-[5%] w-[220px] h-[220px] lg:w-[320px] lg:h-[320px] opacity-[0.85] z-0 pointer-events-none will-change-transform -rotate-[15deg]"
      >
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_25px_50px_rgba(6,214,160,0.3)]">
          <path fill="#06D6A0" d="M100 0L200 173.2H0Z" />
        </svg>
      </motion.div>

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 text-center flex flex-col items-center">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8 w-full max-w-[950px]"
        >
          <h1 className="text-[clamp(4rem,8vw,7rem)] leading-[1.05] font-extrabold text-[#111111] tracking-[-0.03em]">
            Manage Every <br className="hidden sm:block" />
            Training Journey <br className="hidden sm:block" />
            In One Platform
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
          className="max-w-[650px] mb-12"
        >
          <p className="text-[18px] md:text-[22px] text-gray-600 font-medium leading-[1.6] tracking-tight">
            From enrollment to certification, streamline operations through a centralized ecosystem.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center gap-5"
        >
          <button 
            onClick={() => router.push('/auth/register')}
            className="w-full sm:w-auto px-10 py-4 rounded-full text-white bg-black hover:bg-gray-900 text-lg font-semibold transition-all hover:scale-105 active:scale-95 shadow-xl"
          >
            Start Free Trial
          </button>
          <button 
            onClick={() => router.push('/courses')}
            className="w-full sm:w-auto px-10 py-4 rounded-full text-black bg-transparent border-2 border-black/20 hover:border-black/100 hover:bg-black/5 text-lg font-semibold transition-all hover:scale-105 active:scale-95"
          >
            Explore Courses
          </button>
        </motion.div>
      </div>

    </section>
  );
}
