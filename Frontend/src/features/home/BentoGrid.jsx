'use client';
import { motion } from 'framer-motion';
import { Users, BookOpen, Clock, TrendingUp, Award, LayoutDashboard } from 'lucide-react';

const BentoCard = ({ title, description, icon: Icon, className, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.5, delay }}
    className={`p-8 rounded-3xl bg-gray-900/50 backdrop-blur-xl border border-gray-800 hover:border-gray-700 transition-colors group relative overflow-hidden ${className}`}
  >
    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
      <Icon size={120} className="text-blue-500" />
    </div>
    <div className="relative z-10">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center mb-6 border border-white/10">
        <Icon className="text-blue-400" size={24} />
      </div>
      <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed max-w-sm">{description}</p>
    </div>
  </motion.div>
);

export default function BentoGrid() {
  return (
    <section className="py-24 bg-[#0A0A0A] relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Everything you need.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Nothing you don't.</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            TIMS provides a modular approach to managing your entire training ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
          <BentoCard
            title="Student Management"
            description="End-to-end lifecycle tracking from enrollment to placement. Keep all student records organized."
            icon={Users}
            className="md:col-span-2"
            delay={0.1}
          />
          <BentoCard
            title="Course Builder"
            description="Create, structure, and deploy curriculums instantly."
            icon={BookOpen}
            className="md:col-span-1"
            delay={0.2}
          />
          <BentoCard
            title="Smart Attendance"
            description="Geofenced and QR-based attendance tracking in real-time."
            icon={Clock}
            className="md:col-span-1"
            delay={0.3}
          />
          <BentoCard
            title="Revenue Analytics"
            description="Track fee collections, pending dues, and revenue projections."
            icon={TrendingUp}
            className="md:col-span-2"
            delay={0.4}
          />
          <BentoCard
            title="Certification"
            description="Automated blockchain-verified certificates upon completion."
            icon={Award}
            className="md:col-span-2"
            delay={0.5}
          />
          <BentoCard
            title="Unified Dashboard"
            description="A single pane of glass for all your operations."
            icon={LayoutDashboard}
            className="md:col-span-1"
            delay={0.6}
          />
        </div>
      </div>
    </section>
  );
}
