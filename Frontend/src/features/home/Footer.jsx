'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function Footer() {
  const sectionRef = useRef(null);
  const sceneRef = useRef(null);
  const cardRef = useRef(null); 
  const engineRef = useRef(null);
  
  const [hasStarted, setHasStarted] = useState(false);
  const [Matter, setMatter] = useState(null);

  // Dynamic import on scroll/trigger
  useEffect(() => {
    if (hasStarted && !Matter) {
      import('matter-js').then((module) => {
        setMatter(module.default);
      }).catch(err => {
        console.error("Failed to load matter-js dynamically:", err);
      });
    }
  }, [hasStarted, Matter]);

  // Intersection Observer to trigger physics when scrolled into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 } // Trigger when 20% visible
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted || !Matter) return; // Wait until visible and loaded

    // Setup Matter.js Engine
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          Composite = Matter.Composite,
          Events = Matter.Events,
          Mouse = Matter.Mouse,
          MouseConstraint = Matter.MouseConstraint;

    const engine = Engine.create({ enableSleeping: false });
    engineRef.current = engine;
    
    engine.gravity.y = 0.8;
    
    const width = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const height = 900; 

    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width: width,
        height: height,
        wireframes: false,
        background: '#EAF0F8', // Light blue-gray
        pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1
      }
    });

    // Static Boundaries
    const floor = Bodies.rectangle(width / 2, height + 100, width * 2, 200, { 
      isStatic: true, 
      render: { visible: false } 
    });
    const leftWall = Bodies.rectangle(-50, height / 2, 100, height * 2, { 
      isStatic: true, 
      render: { visible: false } 
    });
    const rightWall = Bodies.rectangle(width + 50, height / 2, 100, height * 2, { 
      isStatic: true, 
      render: { visible: false } 
    });

    // Card boundary (invisible shelf)
    let cardBody = null;
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const parentRect = sceneRef.current.getBoundingClientRect();
      
      const cardW = rect.width;
      const cardH = rect.height;
      const cardX = (rect.left - parentRect.left) + cardW / 2;
      const cardY = (rect.top - parentRect.top) + cardH / 2;

      cardBody = Bodies.rectangle(cardX, cardY, cardW, cardH, { 
        isStatic: true,
        chamfer: { radius: 40 },
        render: { visible: false }
      });
    }

    const pegs = [];
    for(let i = 0; i < 3; i++) {
      pegs.push(Bodies.rectangle(
        Math.random() * width,
        Math.random() * (height / 2) + 100,
        Math.random() * 150 + 100,
        20,
        {
          isStatic: true,
          angle: (Math.random() - 0.5) * 0.4,
          render: { visible: false }
        }
      ));
    }

    const statics = [floor, leftWall, rightWall, ...pegs];
    if (cardBody) statics.push(cardBody);
    Composite.add(engine.world, statics);

    // Colors & Spawning
    const colors = ['#4285F4', '#34A853', '#FF6B9E', '#EA4335', '#FFD166'];

    const addSmiley = () => {
      if (engine.world.bodies.filter(b => b.label === 'smiley').length > 50) return;

      const radius = Math.floor(Math.random() * (70 - 40 + 1) + 40); 
      const x = Math.random() * (width - radius * 2) + radius;
      // Spawn from ABOVE the screen (y = -100 to -800)
      const y = -radius - 100 - (Math.random() * 700);

      const color = colors[Math.floor(Math.random() * colors.length)];

      const ball = Bodies.circle(x, y, radius, {
        label: 'smiley',
        restitution: 0.85, // Bouncy
        friction: 0.01,
        frictionAir: 0.005,
        density: 0.002,
        render: {
          fillStyle: color,
          strokeStyle: 'rgba(0,0,0,0.15)',
          lineWidth: 2
        }
      });

      Matter.Body.setAngularVelocity(ball, (Math.random() - 0.5) * 0.3);
      Matter.Body.setVelocity(ball, { x: (Math.random() - 0.5) * 10, y: Math.random() * 5 });

      Composite.add(engine.world, ball);
    };

    // Staggered Spawning when triggered
    for(let i=0; i<40; i++) {
      setTimeout(addSmiley, i * 120 + Math.random() * 50);
    }

    // Interactive Mouse setup
    // We bind the mouse to the renderer's canvas
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2, // Snappy drag
        render: { visible: false }
      }
    });
    
    Composite.add(engine.world, mouseConstraint);
    render.mouse = mouse; // Sync

    // Fix scrolling over the canvas
    mouse.element.removeEventListener("mousewheel", mouse.mousewheel);
    mouse.element.removeEventListener("DOMMouseScroll", mouse.mousewheel);

    // Click to launch ball upward
    Events.on(mouseConstraint, 'mousedown', function(event) {
      const body = mouseConstraint.body;
      if (body && body.label === 'smiley') {
        // Apply random upward force + slight horizontal force
        const forceMagnitude = 0.15 * body.mass;
        Matter.Body.applyForce(body, body.position, {
          x: (Math.random() - 0.5) * forceMagnitude * 0.5,
          y: -forceMagnitude
        });
      }
    });

    // Custom cursor pointer on hover
    Events.on(mouseConstraint, 'mousemove', function(event) {
      const foundPhysics = Matter.Query.point(Composite.allBodies(engine.world), event.mouse.position);
      if (foundPhysics.length > 0 && foundPhysics.some(b => b.label === 'smiley')) {
        render.canvas.style.cursor = 'grab';
      } else {
        render.canvas.style.cursor = 'default';
      }
    });

    Events.on(mouseConstraint, 'startdrag', function(event) {
      render.canvas.style.cursor = 'grabbing';
    });
    Events.on(mouseConstraint, 'enddrag', function(event) {
      render.canvas.style.cursor = 'default';
    });

    // Custom Smiley rendering
    Events.on(render, 'afterRender', function() {
      const context = render.context;
      const bodies = Composite.allBodies(engine.world);

      for (let i = 0; i < bodies.length; i++) {
        const body = bodies[i];
        
        if (body.label === 'smiley') {
          const { x, y } = body.position;
          const radius = body.circleRadius;
          const angle = body.angle;

          context.save();
          context.translate(x, y);
          context.rotate(angle);

          context.shadowColor = 'rgba(0,0,0,0.2)';
          context.shadowBlur = 15;
          context.shadowOffsetX = 5;
          context.shadowOffsetY = 10;

          context.fillStyle = body.render.fillStyle;
          context.beginPath();
          context.arc(0, 0, radius, 0, 2 * Math.PI);
          context.fill();
          
          context.shadowColor = 'transparent';

          context.fillStyle = 'rgba(0, 0, 0, 0.75)';
          context.beginPath();
          context.arc(-radius * 0.35, -radius * 0.15, radius * 0.12, 0, 2 * Math.PI);
          context.fill();
          
          context.beginPath();
          context.arc(radius * 0.35, -radius * 0.15, radius * 0.12, 0, 2 * Math.PI);
          context.fill();

          context.beginPath();
          context.arc(0, 0, radius * 0.5, 0.1 * Math.PI, 0.9 * Math.PI);
          context.lineWidth = radius * 0.08;
          context.strokeStyle = 'rgba(0, 0, 0, 0.75)';
          context.lineCap = 'round';
          context.stroke();

          context.restore();
        }
      }
    });

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    const handleResize = () => {
      const newWidth = window.innerWidth;
      render.canvas.width = newWidth;
      render.options.width = newWidth;
      
      Matter.Body.setPosition(floor, { x: newWidth / 2, y: height + 100 });
      Matter.Body.setPosition(rightWall, { x: newWidth + 50, y: height / 2 });

      if (cardBody && cardRef.current && sceneRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const parentRect = sceneRef.current.getBoundingClientRect();
        Matter.Body.setPosition(cardBody, { 
          x: (rect.left - parentRect.left) + rect.width / 2, 
          y: (rect.top - parentRect.top) + rect.height / 2 
        });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      Render.stop(render);
      Runner.stop(runner);
      if (engineRef.current) {
        Engine.clear(engineRef.current);
      }
      if (render.canvas) {
        render.canvas.remove();
      }
    };
  }, [hasStarted, Matter]);

  return (
    <section ref={sectionRef} className="relative w-full h-[900px] bg-[#EAF0F8] overflow-hidden">
      
      {/* Physics Canvas Background (Interactive) */}
      <div 
        ref={sceneRef} 
        className="absolute inset-0 z-0 pointer-events-auto" 
        style={{ touchAction: 'none' }} // Prevent scrolling while dragging
      />

      {/* Footer Content Container (Glassmorphism overlapping the playground) */}
      <div className="absolute bottom-8 left-0 w-full z-10 px-4 sm:px-6 lg:px-8 pointer-events-none flex justify-center">
        
        {/* We use pointer-events-auto here so Links work, 
            but pointer-events-none on the wrapper ensures clicking outside the card hits the canvas */}
        <div 
          ref={cardRef} 
          className="w-full max-w-[1400px] bg-white/70 backdrop-blur-2xl rounded-[40px] p-10 md:p-16 shadow-[0_30px_60px_rgba(0,0,0,0.08)] border border-white/60 pointer-events-auto"
        >
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            
            <div className="lg:col-span-1">
              <Link href="/" className="text-4xl font-black text-black tracking-tighter mb-6 block">TIMS.</Link>
              <p className="text-gray-800 font-medium leading-relaxed mb-8 pr-4">
                Training & Internship Management System helping students, trainers and organizations manage learning journeys efficiently.
              </p>
              
              <div className="flex items-center gap-4">
                {['LinkedIn', 'GitHub', 'Twitter', 'Instagram'].map((social, i) => (
                  <div key={i} className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-900 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer">
                    <span className="text-xs font-bold">{social[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold text-black mb-6">Platform</h4>
              <ul className="space-y-4">
                {['Features', 'Training Programs', 'Internships', 'Certifications', 'Projects'].map(item => (
                  <li key={item}>
                    <Link href="#" className="text-gray-700 font-semibold hover:text-blue-600 transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold text-black mb-6">Resources</h4>
              <ul className="space-y-4">
                {['Documentation', 'Student Projects', 'Testimonials', 'Support'].map(item => (
                  <li key={item}>
                    <Link href="#" className="text-gray-700 font-semibold hover:text-blue-600 transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold text-black mb-6">Company</h4>
              <ul className="space-y-4">
                {['About', 'Contact', 'Careers', 'Privacy Policy', 'Terms'].map(item => (
                  <li key={item}>
                    <Link href="#" className="text-gray-700 font-semibold hover:text-blue-600 transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-gray-300/50 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 font-bold">
              © 2026 TIMS. All Rights Reserved.
            </p>
            <div className="flex items-center gap-6">
              <span className="text-sm font-black text-gray-500 tracking-wider">MADE WITH ❤️ FOR STUDENTS</span>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
}
