"use client";

import React, { useEffect, useRef } from "react";

const BALLS_CONFIG = [
  { id: 1, color: "pink", size: 140, mass: 1.2 },
  { id: 2, color: "blue", size: 180, mass: 1.5 },
  { id: 3, color: "green", size: 120, mass: 1 },
  { id: 4, color: "yellow", size: 160, mass: 1.3 },
  { id: 5, color: "pink", size: 90, mass: 0.8 },
];

const COLORS = {
  pink: {
    bg: "radial-gradient(circle at 30% 30%, #ffb6c1, #f43f5e)",
    shadow: "rgba(244, 63, 94, 0.4)",
  },
  blue: {
    bg: "radial-gradient(circle at 30% 30%, #a2c2e8, #3b82f6)",
    shadow: "rgba(59, 130, 246, 0.4)",
  },
  green: {
    bg: "radial-gradient(circle at 30% 30%, #a7f3d0, #10b981)",
    shadow: "rgba(16, 185, 129, 0.4)",
  },
  yellow: {
    bg: "radial-gradient(circle at 30% 30%, #fde047, #eab308)",
    shadow: "rgba(234, 179, 8, 0.4)",
  },
};

const SmileyFace = ({ size }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="absolute inset-0 z-10 opacity-80 mix-blend-overlay">
      {/* Eyes */}
      <circle cx="35" cy="40" r="6" fill="#000" opacity="0.6" />
      <circle cx="65" cy="40" r="6" fill="#000" opacity="0.6" />
      {/* Smile */}
      <path
        d="M 30 60 Q 50 80 70 60"
        stroke="#000"
        strokeWidth="5"
        strokeLinecap="round"
        fill="transparent"
        opacity="0.6"
      />
      {/* Glossy highlight top right */}
      <ellipse cx="70" cy="25" rx="12" ry="6" fill="white" opacity="0.4" transform="rotate(-30 70 25)" />
    </svg>
  );
};

export default function SmileyPlayground() {
  const containerRef = useRef(null);
  const ballsRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const reqRef = useRef(null);
  
  // Physics State
  const stateRef = useRef(
    BALLS_CONFIG.map((b) => ({
      ...b,
      x: Math.random() * 500,
      y: Math.random() * 500,
      vx: (Math.random() - 0.5) * 1.5, // Slow movement
      vy: (Math.random() - 0.5) * 1.5,
      radius: b.size / 2,
    }))
  );

  useEffect(() => {
    // Initialize random positions within container
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      stateRef.current.forEach((ball) => {
        ball.x = ball.radius + Math.random() * (width - ball.radius * 2);
        ball.y = ball.radius + Math.random() * (height - ball.radius * 2);
      });
    }

    const updatePhysics = () => {
      if (!containerRef.current) return;
      
      const { width, height } = containerRef.current.getBoundingClientRect();
      const mouse = mouseRef.current;
      const balls = stateRef.current;

      const damping = 0.999; // Very little air resistance
      const maxSpeed = 3;

      for (let i = 0; i < balls.length; i++) {
        let b = balls[i];

        // Mouse Repulsion
        const dxMouse = b.x - mouse.x;
        const dyMouse = b.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        const repelRadius = 250;
        
        if (distMouse < repelRadius) {
          const force = (repelRadius - distMouse) / repelRadius;
          b.vx += (dxMouse / distMouse) * force * 0.5;
          b.vy += (dyMouse / distMouse) * force * 0.5;
        }

        // Apply Velocity
        b.x += b.vx;
        b.y += b.vy;
        
        // Damping
        b.vx *= damping;
        b.vy *= damping;

        // Cap Speed
        const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (speed > maxSpeed) {
          b.vx = (b.vx / speed) * maxSpeed;
          b.vy = (b.vy / speed) * maxSpeed;
        }

        // Boundary Collision
        if (b.x - b.radius < 0) {
          b.x = b.radius;
          b.vx *= -0.8;
        } else if (b.x + b.radius > width) {
          b.x = width - b.radius;
          b.vx *= -0.8;
        }

        if (b.y - b.radius < 0) {
          b.y = b.radius;
          b.vy *= -0.8;
        } else if (b.y + b.radius > height) {
          b.y = height - b.radius;
          b.vy *= -0.8;
        }

        // Ball-to-ball Collision
        for (let j = i + 1; j < balls.length; j++) {
          let b2 = balls[j];
          const dx = b2.x - b.x;
          const dy = b2.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = b.radius + b2.radius;

          if (dist < minDist) {
            // Overlap resolution
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;
            
            const totalMass = b.mass + b2.mass;
            const m1Ratio = b2.mass / totalMass;
            const m2Ratio = b.mass / totalMass;

            b.x -= nx * overlap * m1Ratio;
            b.y -= ny * overlap * m1Ratio;
            b2.x += nx * overlap * m2Ratio;
            b2.y += ny * overlap * m2Ratio;

            // Velocity resolution (elastic collision)
            const kx = b.vx - b2.vx;
            const ky = b.vy - b2.vy;
            
            // Dot product
            const p = 2 * (nx * kx + ny * ky) / (b.mass + b2.mass);
            
            b.vx -= p * b2.mass * nx;
            b.vy -= p * b2.mass * ny;
            b2.vx += p * b.mass * nx;
            b2.vy += p * b.mass * ny;
          }
        }

        // Ensure minimum speed so they don't stop completely
        const minSpeed = 0.3;
        const currentSpeed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (currentSpeed < minSpeed && currentSpeed > 0) {
          b.vx = (b.vx / currentSpeed) * minSpeed;
          b.vy = (b.vy / currentSpeed) * minSpeed;
        } else if (currentSpeed === 0) {
          b.vx = minSpeed;
          b.vy = minSpeed;
        }

        // Update DOM
        if (ballsRef.current[i]) {
          ballsRef.current[i].style.transform = `translate3d(${b.x - b.radius}px, ${b.y - b.radius}px, 0)`;
        }
      }

      reqRef.current = requestAnimationFrame(updatePhysics);
    };

    reqRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const handleMouseLeave = () => {
    mouseRef.current = { x: -1000, y: -1000 };
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden bg-[#fdfdfd]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Soft overlay gradient to give a premium feel */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/80 z-20 pointer-events-none" />

      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-pink-200/30 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-200/30 rounded-full blur-[120px] pointer-events-none" />

      {BALLS_CONFIG.map((b, i) => {
        const style = COLORS[b.color];
        return (
          <div
            key={b.id}
            ref={(el) => (ballsRef.current[i] = el)}
            className="absolute top-0 left-0 rounded-full will-change-transform z-10"
            style={{
              width: b.size,
              height: b.size,
              background: style.bg,
              boxShadow: `0 20px 40px ${style.shadow}, inset 0 -15px 30px rgba(0,0,0,0.1), inset 0 15px 30px rgba(255,255,255,0.7)`,
            }}
          >
            <SmileyFace size={b.size} />
          </div>
        );
      })}
    </div>
  );
}
