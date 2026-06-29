import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from "framer-motion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export function ScienceSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Track scroll position of the section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"]
  });

  const [activeStep, setActiveStep] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Map scroll progress to the four concepts
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.28) {
      setActiveStep(0);
    } else if (latest < 0.55) {
      setActiveStep(1);
    } else if (latest < 0.82) {
      setActiveStep(2);
    } else {
      setActiveStep(3);
    }
  });

  // Lighting overlay and color maps on scroll
  const illustrationBg = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7, 1],
    [
      "radial-gradient(circle, rgba(239,68,68,0.06) 0%, transparent 70%)",
      "radial-gradient(circle, rgba(203,195,255,0.08) 0%, transparent 70%)",
      "radial-gradient(circle, rgba(152,217,177,0.1) 0%, transparent 70%)",
      "radial-gradient(circle, rgba(254,240,138,0.12) 0%, transparent 70%)"
    ]
  );

  // Easing speed ref
  const targetSpeedMultiplier = useRef(1.0);
  const currentSpeedMultiplier = useRef(1.0);

  // Easing particle color ref
  const targetColor = useRef({ r: 239, g: 68, b: 68 });
  const currentColor = useRef({ r: 239, g: 68, b: 68 });

  // Sync targets on state change
  useEffect(() => {
    let speed = 1.0;
    let color = { r: 239, g: 68, b: 68 }; // Red

    if (activeStep === 0) {
      speed = 2.4;
      color = { r: 168, g: 85, b: 247 }; // Purple
    } else if (activeStep === 1) {
      speed = 1.2;
      color = { r: 147, g: 197, b: 253 }; // Light Blue
    } else if (activeStep === 2) {
      speed = 0.5;
      color = { r: 152, g: 217, b: 177 }; // Mint Green
    } else {
      speed = 0.15;
      color = { r: 254, g: 240, b: 138 }; // Warm Yellow
    }

    // Slow to near-stillness if user drags the bubble
    if (isDragging) {
      speed *= 0.15;
    }

    targetSpeedMultiplier.current = speed;
    targetColor.current = color;
  }, [activeStep, isDragging]);

  // High Performance Canvas Particle Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const particles: Particle[] = [];
    const particleCount = 65;

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        radius: 1 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.6
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ease speed multiplier
      currentSpeedMultiplier.current += (targetSpeedMultiplier.current - currentSpeedMultiplier.current) * 0.06;

      // Ease color rgb channels
      currentColor.current.r += (targetColor.current.r - currentColor.current.r) * 0.05;
      currentColor.current.g += (targetColor.current.g - currentColor.current.g) * 0.05;
      currentColor.current.b += (targetColor.current.b - currentColor.current.b) * 0.05;

      const r = Math.round(currentColor.current.r);
      const g = Math.round(currentColor.current.g);
      const b = Math.round(currentColor.current.b);

      // Update and draw particles
      particles.forEach((p, idx) => {
        // Apply velocity scaled by custom speed multiplier
        p.x += p.vx * currentSpeedMultiplier.current;
        p.y += p.vy * currentSpeedMultiplier.current;

        // Bounce boundaries
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // In chaotic overwhelmed phase, draw connecting lines to simulate clutter
        if (activeStep === 0 && idx < particles.length - 1) {
          const next = particles[idx + 1];
          const dist = Math.hypot(p.x - next.x, p.y - next.y);
          if (dist < 40) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(next.x, next.y);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.08 * (1 - dist / 40)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Draw particle node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeStep]);

  const steps = [
    {
      title: "Mind Overwhelmed",
      subtitle: "Fast-moving clutter & noise",
      description: "High stress triggers rapid cognitive load, locking the nervous system into a rigid fight-or-flight feedback loop. Thought patterns become chaotic.",
      badge: "Stage 01"
    },
    {
      title: "Start of Calming Play",
      subtitle: "Focus starts to coordinate",
      description: "Engaging in simple, tactile tasks—like guiding a rolling marble—forces a single point of concentration, slowing down chaotic brainwave frequencies.",
      badge: "Stage 02"
    },
    {
      title: "The Environment Responds",
      subtitle: "Rhythm down-regulation",
      description: "As visual pacing slows and warm color tones emerge, sympathetic adrenaline activity drops. The vagus nerve stimulates parasympathetic cooling.",
      badge: "Stage 03"
    },
    {
      title: "Focus Restored",
      subtitle: "Integration & quiet baseline",
      description: "Visual milestones reward completing steps rather than streaks. The mind completes its decompression cycle, settling back into a quiet rhythm.",
      badge: "Stage 04"
    }
  ];

  return (
    <section 
      ref={sectionRef} 
      id="science" 
      className="relative h-[220vh] w-full bg-background"
    >
      {/* Sticky Scroll Container */}
      <div className="sticky top-0 h-screen w-full flex flex-col md:flex-row items-center justify-between px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
        
        {/* LEFT COLUMN: The Interactive Demonstration World (60% width) */}
        <div className="w-full md:w-[58%] h-[45vh] md:h-[75vh] flex items-center justify-center relative select-none">
          
          <motion.div 
            style={{ backgroundImage: illustrationBg }}
            className="w-full max-w-[420px] aspect-[1.5/1] md:max-w-none md:h-full relative flex items-center justify-center rounded-[3rem] border border-white/5 overflow-hidden bg-black/40 shadow-2xl backdrop-blur-sm"
          >
            {/* HTML5 Canvas Background Physics */}
            <canvas 
              ref={canvasRef} 
              width="450" 
              height="300"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-85" 
            />

            {/* Overlapping Interactive SVG Layer */}
            <svg 
              viewBox="0 0 320 200" 
              className="absolute inset-0 w-full h-full z-10 pointer-events-none"
            >
              {/* Step 2: Calibration Guide circle track */}
              <AnimatePresence>
                {activeStep >= 1 && (
                  <motion.circle
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 0.15, scale: 1 }}
                    exit={{ opacity: 0 }}
                    cx="160"
                    cy="100"
                    r="55"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeDasharray="4,6"
                  />
                )}
              </AnimatePresence>

              {/* Step 3: Responding Sprout elements */}
              <AnimatePresence>
                {activeStep >= 2 && (
                  <motion.g 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 0.8, y: 0 }}
                    exit={{ opacity: 0 }}
                    transform="translate(100, 155)"
                  >
                    <path d="M0,0 Q-3,-12 0,-20 Q3,-12 0,0" fill="#98d9b1" />
                    <circle cx="0" cy="-20" r="3" fill="#fff" opacity="0.6" />
                  </motion.g>
                )}
              </AnimatePresence>

              {/* Step 4: Fully Alive Sanctuary elements */}
              <AnimatePresence>
                {activeStep >= 3 && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.95 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Flower sprout 2 */}
                    <g transform="translate(220, 155)">
                      <path d="M0,0 Q3,-10 0,-18 Q-3,-10 0,0" fill="#ebb09d" />
                      <circle cx="0" cy="-18" r="2.5" fill="#fff" opacity="0.6" />
                    </g>
                    {/* Little flying butterfly */}
                    <motion.path
                      d="M0,0 L2,-2 L1,-3 L0,-1 L-1,-3 L-2,-2 Z"
                      fill="#fef08a"
                      animate={{
                        x: [240, 255, 245, 240],
                        y: [70, 55, 65, 70]
                      }}
                      transition={{ duration: 5, repeat: Infinity }}
                    />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>

            {/* Draggable Interactive Glass Bubble */}
            <AnimatePresence>
              {activeStep >= 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  drag
                  dragMomentum={false}
                  dragConstraints={{ left: -100, right: 100, top: -60, bottom: 60 }}
                  onDragStart={() => setIsDragging(true)}
                  onDragEnd={() => {
                    setIsDragging(false);
                    setDragOffset({ x: 0, y: 0 });
                  }}
                  onDrag={(e, info) => {
                    setDragOffset(prev => ({
                      x: prev.x + info.delta.x,
                      y: prev.y + info.delta.y
                    }));
                  }}
                  className="absolute z-20 w-12 h-12 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center border border-white/20 shadow-lg backdrop-blur-md"
                  style={{
                    backgroundColor: isDragging ? "rgba(152, 217, 177, 0.25)" : "rgba(255,255,255,0.06)",
                    boxShadow: isDragging 
                      ? "0 0 20px rgba(152, 217, 177, 0.45), inset 0 0 10px rgba(255,255,255,0.2)" 
                      : "0 10px 25px rgba(0,0,0,0.3), inset 0 0 8px rgba(255,255,255,0.1)"
                  }}
                >
                  <motion.div 
                    animate={isDragging ? { scale: 1.15 } : { scale: 1 }}
                    className="text-[9px] font-extrabold uppercase tracking-widest text-white/60 pointer-events-none"
                  >
                    {isDragging ? "Calm" : "Drag"}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: Immersive Science Storytelling (40% width) */}
        <div className="w-full md:w-[40%] h-full flex flex-col justify-between relative pl-0 md:pl-10 text-left z-20 py-20 md:py-24">
          
          {/* Header */}
          <div>
            <span className="text-xs uppercase tracking-widest text-primary font-bold">Why CalmPlay Works</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1">
              The Science of Focus
            </h2>
            <p className="text-xs text-muted-foreground/75 font-light mt-1 max-w-sm leading-relaxed">
              Tactile, slow-paced interactions gently disrupt repetitive stress loops and down-regulate sympathetic arousal.
            </p>
          </div>

          {/* Scrolling Steps */}
          <div className="flex flex-col gap-6 max-w-sm my-6">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <motion.div
                  key={idx}
                  animate={{
                    opacity: isActive ? 1 : 0.12,
                    scale: isActive ? 1.02 : 0.96,
                    x: isActive ? 6 : 0
                  }}
                  transition={{ duration: 0.4 }}
                  className="pl-3 border-l border-transparent relative select-none"
                  style={{
                    borderColor: isActive ? "hsl(var(--accent))" : "transparent"
                  }}
                >
                  <span className="text-[9px] uppercase tracking-wider text-accent font-bold">{step.badge}</span>
                  <h3 className="text-md font-bold text-foreground tracking-tight mt-0.5">
                    {step.title}
                  </h3>
                  {isActive && (
                    <p className="text-[11px] font-light text-muted-foreground mt-1 leading-relaxed">
                      {step.description}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Emotional Statement */}
          <div className="border-t border-white/5 pt-5 max-w-sm">
            <p className="text-[11px] font-medium text-muted-foreground/80 italic leading-relaxed">
              "We don't ask you to fight stress. We simply help your mind find a quieter rhythm."
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
