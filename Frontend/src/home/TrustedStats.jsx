'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

function Counter({ from, to, label, suffix = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="flex flex-col items-center justify-center p-6 bg-gray-900/40 backdrop-blur-sm border border-gray-800 rounded-2xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.5 }}
        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="text-4xl md:text-5xl font-bold text-white mb-2"
      >
        {to}{suffix}
      </motion.div>
      <div className="text-gray-400 font-medium tracking-wide">{label}</div>
    </div>
  );
}

export default function TrustedStats() {
  return (
    <section className="py-20 bg-[#0A0A0A] border-t border-b border-gray-900 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold tracking-widest text-gray-500 uppercase">Trusted by industry leaders worldwide</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Counter to="500" suffix="+" label="Institutes" />
          <Counter to="10K" suffix="+" label="Active Students" />
          <Counter to="99.9" suffix="%" label="Uptime SLA" />
          <Counter to="50" suffix="M+" label="Data Points Processed" />
        </div>
        
        {/* Logos Placeholder */}
        <div className="mt-16 flex flex-wrap justify-center gap-10 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
          <div className="text-2xl font-bold text-gray-400">Microsoft</div>
          <div className="text-2xl font-bold text-gray-400">Google</div>
          <div className="text-2xl font-bold text-gray-400">Amazon</div>
          <div className="text-2xl font-bold text-gray-400">Meta</div>
          <div className="text-2xl font-bold text-gray-400">Stripe</div>
        </div>
      </div>
    </section>
  );
}
