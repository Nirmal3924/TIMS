"use client";

import React from "react";
import { motion } from "framer-motion";

export default function PremiumBackground({ children }) {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#F2F2F2] text-[#0f172a] relative overflow-hidden font-sans">
      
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

      {/* Main Content Area with Glowing Aura */}
      <div className="relative z-10 w-full max-w-[420px] px-4 flex justify-center items-center h-full">
        {/* Soft colorful aura behind the card */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[110%] bg-gradient-to-tr from-[#FF6B9E]/30 via-[#118AB2]/20 to-[#06D6A0]/30 rounded-[32px] blur-2xl animate-pulse" style={{ animationDuration: '4s' }} />
        </div>
        {children}
      </div>

    </div>
  );
}
