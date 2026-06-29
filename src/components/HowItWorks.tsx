import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Smile, Zap, Sprout, Bot } from "lucide-react";

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Track scroll position of the section to draw the SVG line
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  // Map scroll progress to SVG path length
  const pathLength = useTransform(scrollYProgress, [0, 0.85], [0, 1]);
  // Map scroll progress to glowing pulse position
  const pulseOffset = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="how-it-works" ref={containerRef} className="py-32 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-6 w-full relative">
        
        {/* Section Title */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-2xl mx-auto mb-28"
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            A seamless path back to center
          </h2>
          <p className="text-muted-foreground mt-4 font-light text-lg">
            No steep learning curves or cognitive overload. Just three simple, organic stages.
          </p>
        </motion.div>

        {/* Steps Layout */}
        <div className="relative grid gap-24 lg:gap-36 max-w-5xl mx-auto">
          
          {/* CURVED BACKGROUND SVG PATH (Desktop only) */}
          <div className="hidden lg:block absolute inset-0 left-1/2 -translate-x-1/2 w-64 -z-10 pointer-events-none">
            <svg viewBox="0 0 256 900" className="w-full h-full stroke-none fill-none">
              <defs>
                <linearGradient id="line-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#cbc3ff" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#98d9b1" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ebb09d" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="pulse-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#98d9b1" stopOpacity="0" />
                  <stop offset="50%" stopColor="#98d9b1" stopOpacity="1" />
                  <stop offset="100%" stopColor="#98d9b1" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Silent guide line */}
              <path
                d="M 128 0 C 40 180, 216 180, 128 360 C 40 540, 216 540, 128 720 C 40 850, 128 900, 128 900"
                stroke="rgba(255, 255, 255, 0.04)"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Active animated scroll line */}
              <motion.path
                d="M 128 0 C 40 180, 216 180, 128 360 C 40 540, 216 540, 128 720 C 40 850, 128 900, 128 900"
                stroke="url(#line-grad)"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                style={{ pathLength }}
              />
            </svg>
          </div>

          {/* STEP 1 */}
          <div className="grid lg:grid-cols-2 items-center gap-8 lg:gap-24 relative">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-4 text-left order-2 lg:order-1"
            >
              <span className="text-xs uppercase tracking-widest text-primary font-bold">Stage 01</span>
              <h3 className="text-3xl font-bold text-foreground">Choose your mood</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                Take a quick check-in by tapping the emotion that matches your current state. No forms or diaries required.
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex items-center justify-center order-1 lg:order-2 lg:justify-start"
            >
              <div className="w-56 h-56 rounded-[2rem] glass-premium flex flex-col items-center justify-center gap-6 relative shadow-lg">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                  <Smile className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-2 w-full px-8">
                  {[
                    { label: "Calm", color: "text-accent border-accent/20 bg-accent/5 hover:bg-accent/15" },
                    { label: "Tense", color: "text-primary border-primary/20 bg-primary/5 hover:bg-primary/15" },
                    { label: "Heavy", color: "text-muted-foreground border-white/10 bg-white/5 hover:bg-white/10" },
                    { label: "Tired", color: "text-[#ebb09d] border-[#ebb09d]/20 bg-[#ebb09d]/5 hover:bg-[#ebb09d]/15" },
                  ].map((mood, index) => (
                    <motion.div
                      key={index}
                      animate={{ y: [0, -2, 0] }}
                      transition={{ duration: 4, repeat: Infinity, delay: index * 0.4, ease: "easeInOut" }}
                      className={`px-3 py-1 rounded-xl border text-[10px] font-semibold tracking-wider text-center transition-all cursor-pointer ${mood.color}`}
                    >
                      {mood.label}
                    </motion.div>
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest">Select Emotion</span>
              </div>
            </motion.div>
          </div>

          {/* STEP 2 */}
          <div className="grid lg:grid-cols-2 items-center gap-8 lg:gap-24 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex items-center justify-center lg:justify-end"
            >
              <div className="w-56 h-56 rounded-[2rem] glass-premium flex flex-col items-center justify-center gap-4 relative shadow-lg">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent">
                  <Bot className="w-5 h-5" />
                </div>
                {/* Recommendation Pulse Simulation */}
                <div className="w-24 h-24 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center relative">
                  <div className="absolute inset-0 rounded-full bg-accent/5 animate-ping" />
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <Sprout className="w-6 h-6" />
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-accent font-semibold uppercase tracking-wider">AI Recommendation</span>
                  <span className="text-[9px] text-muted-foreground/50 mt-0.5">Custom game selected</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-4 text-left"
            >
              <span className="text-xs uppercase tracking-widest text-accent font-bold">Stage 02</span>
              <h3 className="text-3xl font-bold text-foreground">AI recommends the best activity</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                Our lightweight algorithms identify changes in your pattern to instantly surface the breathing, bubble pop, or garden task that will center you fastest.
              </p>
            </motion.div>
          </div>

          {/* STEP 3 */}
          <div className="grid lg:grid-cols-2 items-center gap-8 lg:gap-24 relative">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-4 text-left order-2 lg:order-1"
            >
              <span className="text-xs uppercase tracking-widest text-[#ebb09d] font-bold">Stage 03</span>
              <h3 className="text-3xl font-bold text-foreground">Your digital garden grows</h3>
              <p className="text-muted-foreground font-light leading-relaxed">
                As you successfully complete exercises, branches grow, buds swell, and new flowers bloom. Your garden becomes a peaceful visual index of your resilience.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex items-center justify-center order-1 lg:order-2 lg:justify-start"
            >
              <div className="w-56 h-56 rounded-[2rem] glass-premium flex flex-col items-center justify-center gap-4 relative shadow-lg">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#ebb09d]/20 border border-[#ebb09d]/30 flex items-center justify-center text-[#ebb09d]">
                  <Sprout className="w-5 h-5" />
                </div>
                {/* SVG Sprout Simulation */}
                <div className="w-20 h-24 flex items-end justify-center">
                  <svg viewBox="0 0 60 80" className="w-full h-full">
                    <path d="M 30 75 L 30 40 Q 25 25, 30 15" stroke="#98d9b1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M 30 55 Q 15 48, 22 40" fill="#98d9b1" />
                    <path d="M 30 45 Q 45 38, 38 30" fill="#98d9b1" />
                    <circle cx="30" cy="15" r="4.5" fill="#ebb09d" />
                  </svg>
                </div>
                <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">Garden Status: Flourishing</span>
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}