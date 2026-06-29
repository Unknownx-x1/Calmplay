import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout, RotateCcw } from "lucide-react";

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

type BreathPhase = "idle" | "inhale" | "hold" | "exhale-prompt" | "exhale" | "success";

export function InteractiveDemo() {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [phase, setPhase] = useState<BreathPhase>("idle");
  const [completed, setCompleted] = useState(false);
  const [showSprout, setShowSprout] = useState(false);

  const progressIntervalRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sparklesCanvasRef = useRef<HTMLCanvasElement>(null);
  const sparkleParticles = useRef<SparkleParticle[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  // Timings: Inhale = 4s, Hold = 2s, Exhale = 4s. Total = 10s.
  // Increment calculations per 16ms frame (approx 60fps):
  // 16ms / 4000ms = 0.004 of the phase. 
  // For Inhale (progress 0 -> 40): step = (16 / 4000) * 40 = 0.16%
  // For Hold (progress 40 -> 60): step = (16 / 2000) * 20 = 0.16%
  // For Exhale (progress 60 -> 100): step = (16 / 4000) * 40 = 0.16%

  // Handle Sparkles Canvas
  useEffect(() => {
    const canvas = sparklesCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 400;
      canvas.height = canvas.parentElement?.clientHeight || 400;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const animateSparkles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      sparkleParticles.current.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // gravity
        p.alpha -= 0.015;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        
        // Draw soft glow circle instead of shadowBlur for 60fps performance
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        
        ctx.restore();

        if (p.alpha <= 0) {
          sparkleParticles.current.splice(index, 1);
        }
      });

      animationFrameRef.current = requestAnimationFrame(animateSparkles);
    };

    animateSparkles();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const triggerExplosion = () => {
    const canvas = sparklesCanvasRef.current;
    if (!canvas) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const colors = ["#cbc3ff", "#98d9b1", "#ebb09d", "#fff", "#e9d8fd"];

    for (let i = 0; i < 90; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 1.5;
      sparkleParticles.current.push({
        id: Math.random(),
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 2.5 + 1.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
      });
    }
  };

  // Main tick loop
  useEffect(() => {
    if (completed) return;

    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    
    progressIntervalRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (isHolding) {
          // If holding:
          if (prev < 40) {
            setPhase("inhale");
            return Math.min(40, prev + 0.16);
          } else if (prev < 60) {
            setPhase("hold");
            return Math.min(60, prev + 0.16);
          } else {
            // Reached 60%, holding must release to exhale
            setPhase("exhale-prompt");
            return 60;
          }
        } else {
          // If not holding:
          if (prev >= 60) {
            // Active exhalation
            setPhase("exhale");
            const next = prev + 0.16;
            if (next >= 100) {
              handleSuccess();
              return 100;
            }
            return next;
          } else {
            // Released early during Inhale or Hold, drain progress back to 0
            setPhase("idle");
            return Math.max(0, prev - 1.2);
          }
        }
      });
    }, 16);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isHolding, completed]);

  const startHolding = () => {
    if (completed) return;
    setIsHolding(true);
  };

  const stopHolding = () => {
    if (completed) return;
    setIsHolding(false);
  };

  const handleSuccess = () => {
    setCompleted(true);
    setPhase("success");
    triggerExplosion();

    setTimeout(() => {
      setShowSprout(true);
    }, 300);
  };

  const resetDemo = () => {
    setProgress(0);
    setCompleted(false);
    setShowSprout(false);
    setIsHolding(false);
    setPhase("idle");
    sparkleParticles.current = [];
  };

  // Keyboard Spacebar hooks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (!isHolding && !completed) {
          startHolding();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        stopHolding();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isHolding, completed]);

  // Leaf stream during active inhale / hold
  const [leaves, setLeaves] = useState<{ id: number; left: number }[]>([]);
  useEffect(() => {
    if (isHolding && progress < 60) {
      const interval = setInterval(() => {
        setLeaves((prev) => [
          ...prev.slice(-12),
          { id: Math.random(), left: Math.random() * 80 + 10 }
        ]);
      }, 250);
      return () => clearInterval(interval);
    } else {
      setLeaves([]);
    }
  }, [isHolding, progress]);

  // Compute breathing orb scale and instructions dynamically
  let orbScale = 1;
  let instruction = "Click & Hold to Inhale";

  if (completed) {
    orbScale = 1;
    instruction = "Completed!";
  } else {
    if (progress < 40) {
      // Inhaling: scale grows 1.0 -> 1.5
      orbScale = 1 + (progress / 40) * 0.55;
      instruction = isHolding ? "Inhale... (Keep holding)" : "Click & Hold to Inhale";
    } else if (progress < 60) {
      // Holding: scale remains constant at 1.55
      orbScale = 1.55;
      instruction = "Hold breath... (Keep holding)";
    } else {
      // Exhaling: scale shrinks 1.55 -> 1.0
      orbScale = 1.55 - ((progress - 60) / 40) * 0.55;
      instruction = phase === "exhale-prompt" ? "Release to Exhale" : "Exhale... (Let go active)";
    }
  }

  return (
    <section id="try-demo" className="py-32 relative overflow-hidden flex items-center justify-center">
      
      {/* Background breathing glow syncing with holding progress */}
      <div 
        className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent pointer-events-none transition-opacity duration-700"
        style={{ opacity: isHolding ? 0.6 : 0.2 }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none transition-all duration-1000"
        style={{
          transform: `translate(-50%, -50%) scale(${1 + (progress / 100) * 0.4})`,
          opacity: isHolding ? 0.65 : 0.15
        }}
      />

      <div className="max-w-4xl mx-auto px-6 w-full flex flex-col items-center text-center relative z-10">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 text-xs font-semibold text-accent mb-4 shadow-[0_0_15px_rgba(152,217,177,0.05)]">
            <Sprout className="h-3 w-3" />
            Try it in 10 seconds
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Breathe with the world
          </h2>
          <p className="text-muted-foreground mt-4 max-w-md mx-auto font-light text-sm md:text-base">
            Inhale (hold 4s) → Hold (keep holding 2s) → Exhale (release 4s). Watch your digital sprout grow.
          </p>
        </motion.div>

        {/* Interactive Breath Circle */}
        <div 
          ref={containerRef}
          className="relative w-[340px] h-[340px] md:w-[400px] md:h-[400px] glass-premium rounded-[2.5rem] flex items-center justify-center overflow-hidden cursor-pointer touch-none shadow-2xl"
          onMouseDown={startHolding}
          onMouseUp={stopHolding}
          onMouseLeave={stopHolding}
          onTouchStart={(e) => { e.preventDefault(); startHolding(); }}
          onTouchEnd={stopHolding}
        >
          <canvas 
            ref={sparklesCanvasRef} 
            className="absolute inset-0 w-full h-full pointer-events-none" 
          />

          {/* Floating leaves during inhale/hold */}
          <AnimatePresence>
            {leaves.map((leaf) => (
              <motion.div
                key={leaf.id}
                initial={{ y: 220, opacity: 0, scale: 0.5, rotate: 0 }}
                animate={{ y: -220, opacity: [0, 0.7, 0.7, 0], scale: 1, rotate: 360 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.5, ease: "easeOut" }}
                className="absolute w-2.5 h-4.5 bg-accent/35 rounded-full pointer-events-none"
                style={{ left: `${leaf.left}%` }}
              />
            ))}
          </AnimatePresence>

          {/* Glowing ring showing progress */}
          {!completed && (
            <svg className="absolute w-80 h-80 pointer-events-none rotate-[-90deg] scale-110">
              <circle
                cx="160"
                cy="160"
                r="110"
                className="stroke-white/5 fill-none"
                strokeWidth="1.5"
              />
              <motion.circle
                cx="160"
                cy="160"
                r="110"
                className="stroke-primary fill-none"
                strokeWidth="2.5"
                strokeDasharray={2 * Math.PI * 110}
                strokeDashoffset={2 * Math.PI * 110 * (1 - progress / 100)}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 3px rgba(203, 195, 255, 0.35))" }}
              />
            </svg>
          )}

          {/* Breathing Orb */}
          <AnimatePresence mode="wait">
            {!completed ? (
              <motion.div
                key="interactive-orb"
                animate={{
                  scale: orbScale,
                  boxShadow: isHolding
                    ? `0 0 50px 10px rgba(203, 195, 255, ${0.1 + (progress / 100) * 0.2}), inset 0 0 20px rgba(255,255,255,0.15)`
                    : "0 0 20px 0px rgba(203, 195, 255, 0.05), inset 0 0 10px rgba(255,255,255,0.05)",
                }}
                transition={{ type: "spring", stiffness: 90, damping: 20 }}
                className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary/10 via-accent/20 to-secondary/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center select-none"
              >
                <span className={`text-white/60 text-[10px] font-medium tracking-widest uppercase text-center max-w-[100px] select-none pointer-events-none ${phase === "exhale-prompt" ? "animate-pulse text-accent font-bold" : ""}`}>
                  {instruction}
                </span>
                <span className="text-[10px] text-white/30 tracking-widest uppercase mt-2 select-none pointer-events-none">
                  {Math.round(progress)}%
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="success-container"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center select-none"
              >
                {/* SVG Sprouting Plant */}
                {showSprout && (
                  <div className="w-24 h-24 mb-4 relative">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {/* Stem */}
                      <motion.path
                        d="M 50 90 Q 45 60 50 30"
                        fill="none"
                        stroke="#98d9b1"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: 80, strokeDashoffset: 80 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                      />

                      {/* Left Leaf */}
                      <motion.path
                        d="M 48 60 Q 25 50 35 40 Q 45 42 48 56"
                        fill="#98d9b1"
                        opacity="0.85"
                        initial={{ scale: 0, originX: "48px", originY: "60px" }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.6, duration: 0.6, type: "spring" }}
                      />

                      {/* Right Leaf */}
                      <motion.path
                        d="M 50 48 Q 72 40 64 30 Q 54 32 50 44"
                        fill="#98d9b1"
                        opacity="0.85"
                        initial={{ scale: 0, originX: "50px", originY: "48px" }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.8, duration: 0.6, type: "spring" }}
                      />

                      {/* Flower Bud / Bloom */}
                      <motion.circle
                        cx="50"
                        cy="30"
                        r="8"
                        fill="#ebb09d"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1.1, duration: 0.5, type: "spring" }}
                      />
                      <motion.path
                        d="M 50 30 Q 42 16 50 10 Q 58 16 50 30"
                        fill="#cbc3ff"
                        initial={{ scale: 0, originX: "50px", originY: "30px" }}
                        animate={{ scale: 1, rotate: [0, 15, -15, 0] }}
                        transition={{ delay: 1.3, duration: 0.8, type: "spring" }}
                      />
                    </svg>
                  </div>
                )}

                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 0.9, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="text-[#98d9b1] text-lg font-semibold tracking-wide"
                >
                  Completed!
                </motion.h3>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 0.8, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="text-xs text-muted-foreground/80 mt-2 max-w-[240px] leading-relaxed"
                >
                  You just completed your first calming exercise. Your digital garden has taken root.
                </motion.p>

                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2 }}
                  onClick={(e) => { e.stopPropagation(); resetDemo(); }}
                  className="mt-6 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all flex items-center justify-center text-xs text-foreground/70 gap-2 px-4 py-2"
                >
                  <RotateCcw className="h-3 w-3" /> Retry Demo
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Spacebar guide caption */}
        {!completed && (
          <motion.div
            animate={{ opacity: isHolding ? 0.2 : 0.6 }}
            className="mt-6 flex items-center gap-2 text-xs text-muted-foreground/60 font-light"
          >
            <span>Keyboard shortcut:</span>
            <kbd className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-mono">SPACEBAR</kbd>
          </motion.div>
        )}

      </div>
    </section>
  );
}
