'use client';
import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function FinalCTA() {
  const router = useRouter();
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000, radius: 120 });

  useEffect(() => {
    router.prefetch('/courses');
    router.prefetch('/auth/signup');
    router.prefetch('/auth/login');
  }, [router]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    let particles = [];

    const handleResize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.offsetWidth;
      canvas.height = parent.offsetHeight;
      initParticles();
    };

    function hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 0, g: 0, b: 0 };
    }

    function interpolateColor(color1, color2, factor) {
      const c1 = hexToRgb(color1);
      const c2 = hexToRgb(color2);
      const r = Math.round(c1.r + factor * (c2.r - c1.r));
      const g = Math.round(c1.g + factor * (c2.g - c1.g));
      const b = Math.round(c1.b + factor * (c2.b - c1.b));
      return `rgb(${r}, ${g}, ${b})`;
    }

    class Particle {
      constructor() {
        this.originalX = Math.random() * canvas.width;
        this.originalY = Math.random() * canvas.height;
        this.currentX = this.originalX;
        this.currentY = this.originalY;
        this.velocityX = 0;
        this.velocityY = 0;
        this.width = Math.random() * 4 + 8;
        this.height = Math.random() * 1 + 2;
        this.rotation = Math.random() * Math.PI * 2;
        this.baseOpacity = Math.random() * 0.4 + 0.1;
        this.opacity = this.baseOpacity;
        this.color = this.getColor(this.originalY);
        this.time = Math.random() * 100;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
      }

      getColor(y) {
        const ratio = y / canvas.height;
        if (ratio < 0.5) {
          const r = ratio * 2;
          return interpolateColor('#4F8CFF', '#8B5CF6', r);
        } else {
          const r = (ratio - 0.5) * 2;
          return interpolateColor('#8B5CF6', '#FF5A7A', r);
        }
      }

      update(mouse) {
        const dx = mouse.x - this.currentX;
        const dy = mouse.y - this.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (mouse.radius - distance) / mouse.radius;
          const repulsionStrength = 5;
          
          this.velocityX -= forceDirectionX * force * repulsionStrength;
          this.velocityY -= forceDirectionY * force * repulsionStrength;
          
          this.opacity = Math.min(1, this.baseOpacity + force);
        } else {
          this.opacity = this.baseOpacity;
        }

        const springStrength = 0.05;
        const dxOriginal = this.originalX - this.currentX;
        const dyOriginal = this.originalY - this.currentY;
        
        this.velocityX += dxOriginal * springStrength;
        this.velocityY += dyOriginal * springStrength;

        this.velocityX *= 0.88;
        this.velocityY *= 0.88;

        this.time += 0.02;
        const floatX = Math.sin(this.time) * 0.5;
        const floatY = Math.cos(this.time) * 0.5;

        this.currentX += this.velocityX + floatX;
        this.currentY += this.velocityY + floatY;
        
        this.rotation += this.rotationSpeed;
      }

      draw() {
        ctx.save();
        ctx.translate(this.currentX, this.currentY);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < 180; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const currentMouse = mouseRef.current;
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(currentMouse);
        particles[i].draw();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
  };

  const handleMouseLeave = () => {
    mouseRef.current.x = -1000;
    mouseRef.current.y = -1000;
  };

  const handleTouchMove = (e) => {
    if (e.touches.length > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseRef.current.x = e.touches[0].clientX - rect.left;
      mouseRef.current.y = e.touches[0].clientY - rect.top;
    }
  };

  return (
    <section 
      className="relative w-full py-24 bg-white overflow-hidden z-0"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseLeave}
    >
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 z-[-2] pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#87CEEB] rounded-full mix-blend-multiply filter blur-[150px] opacity-60 animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#98FF98] rounded-full mix-blend-multiply filter blur-[150px] opacity-60 animate-pulse" style={{ animationDuration: '10s' }}></div>
        <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] bg-[#FFD700] rounded-full mix-blend-multiply filter blur-[200px] opacity-40 animate-pulse" style={{ animationDuration: '12s' }}></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FFB6C1] rounded-full mix-blend-multiply filter blur-[150px] opacity-60 animate-pulse" style={{ animationDuration: '9s' }}></div>
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#E6E6FA] rounded-full mix-blend-multiply filter blur-[150px] opacity-60 animate-pulse" style={{ animationDuration: '11s' }}></div>
      </div>

      {/* Particle Canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 z-[-1] pointer-events-none"
      ></canvas>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Centered Section */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-[48px] md:text-[60px] lg:text-[72px] font-light text-[#111111] tracking-tight leading-[1.1] mb-10 max-w-[800px]"
          >
            Ready To Start Your Learning Journey?
          </motion.h2>

          {/* Action Pills */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="flex flex-wrap justify-center gap-4"
          >
            <button 
              onClick={() => router.push('/courses')}
              className="flex items-center gap-3 px-6 py-3 bg-white rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
              <span className="font-semibold text-gray-800">Explore Programs</span>
            </button>
            <button 
              onClick={() => router.push('mailto:support@tims.com')}
              className="flex items-center gap-3 px-6 py-3 bg-white rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span className="font-semibold text-gray-800">Contact Trainers</span>
            </button>
            <button 
              onClick={() => router.push('/auth/register')}
              className="flex items-center gap-3 px-6 py-3 bg-white rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span className="font-semibold text-gray-800">Start Learning</span>
            </button>
          </motion.div>
        </div>

        {/* Main CTA Card */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="w-full bg-white rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col md:flex-row"
        >
          
          {/* Left Side: Animated Geometric Visual */}
          <div className="w-full md:w-1/2 relative min-h-[300px] md:min-h-[450px] bg-gray-50 overflow-hidden border-b md:border-b-0 md:border-r border-gray-100 flex items-center justify-center">
            
            {/* Animated Circles/Shapes */}
            <motion.div 
              animate={{ 
                x: [0, 20, -20, 0], 
                y: [0, -30, 10, 0],
                scale: [1, 1.1, 0.9, 1]
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-[250px] h-[250px] bg-blue-400/40 rounded-full mix-blend-multiply filter blur-2xl top-[-10%] left-[-10%]"
            />

            <motion.div 
              animate={{ 
                x: [0, -30, 20, 0], 
                y: [0, 40, -20, 0],
                scale: [1, 0.9, 1.2, 1]
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-[300px] h-[300px] bg-pink-400/40 rounded-full mix-blend-multiply filter blur-2xl bottom-[-10%] right-[-10%]"
            />

            <motion.div 
              animate={{ 
                x: [0, 40, -10, 0], 
                y: [0, 20, -40, 0],
                scale: [1, 1.2, 1, 1]
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-[200px] h-[200px] bg-yellow-400/40 rounded-full mix-blend-multiply filter blur-2xl top-[20%] right-[10%]"
            />

            <motion.div 
              animate={{ 
                x: [0, -20, 30, 0], 
                y: [0, -20, 30, 0],
                scale: [1, 1.1, 0.9, 1],
                rotate: [0, 90, 180, 360]
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-[250px] h-[250px] bg-green-400/30 rounded-[60px] mix-blend-multiply filter blur-2xl bottom-[10%] left-[10%]"
            />

            <motion.div 
              animate={{ 
                x: [0, 10, -10, 0], 
                y: [0, 10, -10, 0],
                scale: [1, 0.8, 1.1, 1]
              }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-[150px] h-[150px] bg-red-400/40 rounded-full mix-blend-multiply filter blur-xl center"
            />
            
            {/* Overlay Glass effect */}
            <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
          </div>

          {/* Right Side: Newsletter Content */}
          <div className="w-full md:w-1/2 p-10 md:p-14 lg:p-16 flex flex-col justify-center">
            
            {/* Floating Emoji */}
            <motion.div 
              animate={{ y: [0, -10, 0], rotate: [0, 15, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="text-4xl mb-6 origin-bottom"
            >
              👋
            </motion.div>

            <h3 className="text-3xl md:text-4xl font-bold text-[#111111] tracking-tight mb-4">
              Stay Updated With TIMS
            </h3>
            
            <p className="text-[17px] text-gray-600 font-medium leading-[1.6] mb-10 max-w-[400px]">
              Get updates about training programs, internships, certifications, new courses and industry opportunities.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-grow px-6 py-4 rounded-full bg-gray-50 border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-medium text-gray-800 placeholder-gray-400"
              />
              <button className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:shadow-[0_15px_30px_rgba(37,99,235,0.3)] hover:-translate-y-1 active:translate-y-0 whitespace-nowrap">
                Subscribe →
              </button>
            </div>
            
          </div>

        </motion.div>
      </div>
    </section>
  );
}
