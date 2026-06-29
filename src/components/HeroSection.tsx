import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroSection() {
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Pause">("Inhale");
  const [seconds, setSeconds] = useState(0);

  // Sync breathing phase text and timings
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        const next = (prev + 1) % 10;
        if (next < 4) {
          setBreathPhase("Inhale");
        } else if (next === 4) {
          setBreathPhase("Hold");
        } else if (next < 9) {
          setBreathPhase("Exhale");
        } else {
          setBreathPhase("Pause");
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden z-10">
      <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-[1.1fr_0.9fr] gap-16 items-center py-12">
        
        {/* Left Side: Minimalist Premium Typography */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-8 max-w-xl text-left"
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-semibold text-primary shadow-[0_0_15px_rgba(203,195,255,0.05)]">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Experience Adaptive Emotional Wellness
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.08] text-foreground tracking-tight">
            Games that <br />
            <span className="text-gradient-lavender">quietly change</span> <br />
            how you feel.
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed font-light">
            Evidence-based calming experiences disguised as beautiful interactive games. Re-center in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 pt-4">
            <Button 
              size="lg" 
              className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_4px_20px_rgba(203,195,255,0.25)] hover:shadow-[0_6px_28px_rgba(203,195,255,0.4)] transition-all duration-300 transform hover:-translate-y-1 h-14 text-base group"
              asChild
            >
              <a href="#try-demo">
                Start Your Calm Journey 
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="rounded-full px-8 bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-foreground h-14 text-base transition-all duration-300 transform hover:-translate-y-0.5"
              asChild
            >
              <a href="#how-it-works">See How It Works</a>
            </Button>
          </div>
        </motion.div>

        {/* Right Side: The Centerpiece Breathing Orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col items-center justify-center min-h-[400px] lg:min-h-[500px]"
        >
          {/* Subtle page-breathe sync glow layer */}
          <motion.div 
            animate={{
              scale: breathPhase === "Inhale" || breathPhase === "Hold" ? 1.25 : 1.0,
              opacity: breathPhase === "Inhale" || breathPhase === "Hold" ? 0.3 : 0.15,
            }}
            transition={{
              duration: breathPhase === "Inhale" ? 4 : breathPhase === "Exhale" ? 4 : 1,
              ease: "easeInOut"
            }}
            className="absolute w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-primary via-accent to-secondary blur-[90px] -z-10"
          />

          {/* Glowing Breathing Orb Container */}
          <div className="relative w-80 h-80 flex items-center justify-center">
            {/* Pulsing floating particle rings */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border border-dashed border-white/5 rounded-full scale-125"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border border-dotted border-white/5 rounded-full scale-150"
            />

            {/* Giant Breathing Orb */}
            <motion.div
              animate={{
                scale: breathPhase === "Inhale" || breathPhase === "Hold" ? [1, 1.15] : [1.15, 1],
                boxShadow: breathPhase === "Inhale" || breathPhase === "Hold" 
                  ? "0 0 80px 20px rgba(203, 195, 255, 0.25), inset 0 0 40px rgba(255,255,255,0.2)"
                  : "0 0 40px 5px rgba(203, 195, 255, 0.12), inset 0 0 20px rgba(255,255,255,0.1)",
              }}
              transition={{
                duration: breathPhase === "Inhale" ? 4 : breathPhase === "Exhale" ? 4 : 1,
                ease: "easeInOut",
              }}
              className="relative w-64 h-64 rounded-full bg-gradient-to-tr from-primary/10 via-accent/20 to-secondary/10 border border-white/20 flex flex-col items-center justify-center backdrop-blur-md cursor-pointer"
            >
              {/* Highlight / Reflection */}
              <div className="absolute top-[10%] left-[15%] w-16 h-8 rounded-full bg-white/30 blur-md rotate-[-15deg] pointer-events-none" />
              <div className="absolute bottom-[8%] right-[12%] w-12 h-12 rounded-full bg-accent/20 blur-lg pointer-events-none" />

              {/* Core Light Source */}
              <motion.div 
                animate={{
                  opacity: breathPhase === "Inhale" || breathPhase === "Hold" ? 0.8 : 0.4,
                  scale: breathPhase === "Inhale" || breathPhase === "Hold" ? 1.1 : 0.9,
                }}
                transition={{
                  duration: breathPhase === "Inhale" ? 4 : breathPhase === "Exhale" ? 4 : 1,
                  ease: "easeInOut"
                }}
                className="w-40 h-40 rounded-full bg-gradient-to-tr from-primary/25 via-accent/35 to-secondary/20 blur-xl flex items-center justify-center"
              />

              {/* Floating Leaves (inside the orb's visual boundary) */}
              <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-2 h-4 bg-accent/30 rounded-full rotate-45 blur-[0.5px] animate-float" />
                <div className="absolute bottom-1/3 right-1/4 w-3 h-5 bg-primary/20 rounded-full -rotate-12 blur-[0.5px] animate-float-delayed" />
              </div>

              {/* Breathing Instruction overlay */}
              <div className="absolute flex flex-col items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={breathPhase}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 0.9, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.5 }}
                    className="text-foreground text-xl font-medium tracking-widest uppercase"
                  >
                    {breathPhase}
                  </motion.span>
                </AnimatePresence>
                <span className="text-[10px] text-muted-foreground/60 tracking-wider uppercase mt-1">
                  Breath Timer
                </span>
              </div>
            </motion.div>
          </div>

          {/* Simple caption describing what's happening */}
          <p className="text-sm font-light text-muted-foreground/50 mt-12 text-center max-w-xs">
            Sync your breath with the glowing core to experience CalmPlay's passive regulation.
          </p>
        </motion.div>

      </div>
    </section>
  );
}
