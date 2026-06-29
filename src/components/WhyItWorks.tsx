import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";


export function WhyItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  // Track scroll progress of the entire section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"]
  });

  const [activeStep, setActiveStep] = useState(0);

  // Map scroll progress to active storytelling steps
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.35) {
      setActiveStep(0);
    } else if (latest < 0.70) {
      setActiveStep(1);
    } else {
      setActiveStep(2);
    }
  });

  // Scroll mapping for interactive illustration elements
  // 1. Exact Quadratic Bezier Curve Path calculation (Matches M 50 130 Q 100 80, 160 95 T 270 110)
  const getBezierPoint = (progress: number) => {
    const p = Math.max(0, Math.min(1, progress));
    if (p < 0.5) {
      const t = p * 2;
      const x = (1 - t) * (1 - t) * 50 + 2 * (1 - t) * t * 100 + t * t * 160;
      const y = (1 - t) * (1 - t) * 130 + 2 * (1 - t) * t * 80 + t * t * 95;
      return { x, y };
    } else {
      const t = (p - 0.5) * 2;
      const x = (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 220 + t * t * 270;
      const y = (1 - t) * (1 - t) * 95 + 2 * (1 - t) * t * 110 + t * t * 110;
      return { x, y };
    }
  };

  const marbleX = useTransform(scrollYProgress, (progress) => getBezierPoint(progress).x);
  const marbleY = useTransform(scrollYProgress, (progress) => getBezierPoint(progress).y);
  const pathLength = useTransform(scrollYProgress, [0, 0.45], [0, 1]);

  // 2. AI Ripple pulse scale & opacity (Step 2 progress: 0.35 to 0.7)
  const aiGlowScale = useTransform(scrollYProgress, [0.3, 0.5, 0.7], [0.8, 1.25, 0.9]);
  const aiGlowOpacity = useTransform(scrollYProgress, [0.3, 0.5, 0.7], [0.15, 0.4, 0.15]);
  const rippleRadius = useTransform(scrollYProgress, [0.35, 0.65], [0, 90]);
  const rippleOpacity = useTransform(scrollYProgress, [0.35, 0.55, 0.65], [0.9, 0.4, 0]);

  // 3. Sanctuary growth: flower blooming & butterflies (Step 3 progress: 0.7 to 1.0)
  const flowerScale = useTransform(scrollYProgress, [0.65, 0.85], [0, 1]);
  const leafOpacity = useTransform(scrollYProgress, [0.6, 0.8], [0.2, 0.95]);
  const butterflyOpacity = useTransform(scrollYProgress, [0.75, 0.9], [0, 0.9]);
  const fallingPetalY = useTransform(scrollYProgress, [0.75, 1], [65, 175]);
  const fallingPetalX = useTransform(scrollYProgress, [0.75, 1], [135, 95]);
  const fallingPetalRot = useTransform(scrollYProgress, [0.75, 1], [0, 240]);

  // Interactive Mouse coordinates inside SVG container
  const [mousePos, setMousePos] = useState({ x: 160, y: 100 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const stories = [
    {
      title: "Therapy disguised as play",
      description: "Evidence-based clinical mindfulness techniques are layered into peaceful interactions. Connect glowing stars, guide water ripples, or pop chimes to naturally reset your nervous state."
    },
    {
      title: "AI understands your current state",
      description: "No static templates. CalmPlay continuously learns your emotional baseline and adaptively delivers the ideal breath pacing or focus challenge for this exact moment."
    },
    {
      title: "Your personal sanctuary grows over time",
      description: "Say goodbye to stressful streak metrics. Celebrate your steps by watching cherry trees bloom, butterflies arrive, and rare species return to a garden that grows at your own natural pace."
    }
  ];

  return (
    <section 
      ref={sectionRef} 
      id="why-calmplay" 
      className="relative h-[180vh] w-full bg-background"
    >
      {/* Sticky Container for Scroll Experience */}
      <div className="sticky top-0 h-screen w-full flex flex-col md:flex-row items-center justify-between px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
        
        {/* LEFT SIDE: Animated, Interactive Digital World (65% width) */}
        <div 
          className="w-full md:w-[62%] h-[50vh] md:h-[75vh] relative flex items-center justify-center cursor-none group"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Main SVG Scene Container */}
          <div className="w-full max-w-[460px] aspect-[1.6/1] md:max-w-none md:h-full flex items-center justify-center relative">
            <svg 
              viewBox="0 0 320 200" 
              className="w-full h-full drop-shadow-2xl select-none"
            >
              <defs>
                <radialGradient id="illustrationBg" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(203, 195, 255, 0.08)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                </radialGradient>

                <radialGradient id="pondGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(169, 216, 255, 0.15)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                </radialGradient>

                <radialGradient id="cursorGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(152, 217, 177, 0.25)" />
                  <stop offset="50%" stopColor="rgba(152, 217, 177, 0.08)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                </radialGradient>

                <linearGradient id="marbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff" />
                  <stop offset="100%" stopColor="#cbc3ff" />
                </linearGradient>
              </defs>

              {/* Ambient Background Glow */}
              <circle cx="160" cy="100" r="140" fill="url(#illustrationBg)" />

              {/* Step 1: Playful Stone Pathway Maze Lines */}
              <motion.path 
                d="M 50 130 Q 100 80, 160 95 T 270 110" 
                stroke="rgba(255, 255, 255, 0.06)" 
                strokeWidth="16" 
                fill="none" 
                strokeLinecap="round" 
              />
              <motion.path 
                d="M 50 130 Q 100 80, 160 95 T 270 110" 
                stroke="#cbc3ff" 
                strokeWidth="2.5" 
                fill="none" 
                strokeLinecap="round"
                opacity="0.25"
                style={{ pathLength }}
              />

              {/* Step 2: AI Emotional Glow Center Spot */}
              <motion.circle
                cx="160"
                cy="95"
                style={{ scale: aiGlowScale, opacity: aiGlowOpacity }}
                r="35"
                fill="radial-gradient(circle, rgba(203, 195, 255, 0.4) 0%, transparent 80%)"
                className="pointer-events-none fill-primary/30"
              />

              {/* Expanding emotional ripples */}
              <motion.circle
                cx="160"
                cy="95"
                style={{ r: rippleRadius, opacity: rippleOpacity }}
                fill="none"
                stroke="rgba(203, 195, 255, 0.5)"
                strokeWidth="1.2"
                className="pointer-events-none"
              />

              {/* Step 3: Sanctuary Pond */}
              <ellipse cx="160" cy="175" rx="80" ry="18" fill="url(#pondGlow)" />
              
              {/* Koi fish swimming in pond (Swims faster if hovered) */}
              <motion.g
                animate={{
                  x: isHovered ? [-5, 15, -5] : [0, 8, 0],
                  y: isHovered ? [0, 2, -1, 0] : [0, 1, 0],
                  rotate: isHovered ? [0, 8, -4, 0] : [0, 3, 0]
                }}
                transition={{
                  duration: isHovered ? 4 : 7,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <path d="M 140 174 Q 148 171, 154 174 Q 149 178, 140 174" fill="#ebb09d" opacity="0.75" />
                <path d="M 154 174 L 158 172 L 156 174 L 158 176 Z" fill="#ebb09d" />
              </motion.g>

              {/* Cherry Blossom Tree Structure */}
              <g>
                {/* Trunk */}
                <path 
                  d="M 130 165 Q 135 130, 125 105 T 120 75" 
                  stroke="#121324" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  fill="none" 
                />
                {/* Branches */}
                <path d="M 125 105 Q 110 90, 100 85" stroke="#121324" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M 122 92 Q 138 82, 145 75" stroke="#121324" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Leaves & Blossoms (Sprouts and grows larger as step scrolls) */}
                <motion.g 
                  style={{ scale: flowerScale }}
                  className="origin-[125px_85px] drop-shadow-[0_0_6px_rgba(235,176,157,0.4)]"
                >
                  <circle cx="112" cy="72" r="14" fill="#ebb09d" opacity="0.85" />
                  <circle cx="132" cy="65" r="12" fill="#ebb09d" opacity="0.85" />
                  <circle cx="120" cy="55" r="11" fill="#ebb09d" opacity="0.85" />
                  <circle cx="100" cy="80" r="9" fill="#ebb09d" opacity="0.8" />
                  
                  {/* Highlights */}
                  <circle cx="114" cy="68" r="6" fill="#fff" opacity="0.25" />
                  <circle cx="128" cy="60" r="5" fill="#fff" opacity="0.25" />
                </motion.g>
              </g>

              {/* Falling Blossom Petals */}
              <motion.path
                d="M 0 0 Q 2 2, 1 4 Q -1 2, 0 0"
                fill="#ebb09d"
                opacity="0.8"
                style={{
                  x: fallingPetalX,
                  y: fallingPetalY,
                  rotate: fallingPetalRot
                }}
              />

              {/* butterflies appearing (Step 3) */}
              <motion.g style={{ opacity: butterflyOpacity }}>
                <motion.path
                  d="M 0 0 L 2.5 -2.5 L 1.5 -3.5 L 0 -1 L -1.5 -3.5 L -2.5 -2.5 Z"
                  fill="#cbc3ff"
                  className="drop-shadow-[0_0_3px_#cbc3ff]"
                  animate={{
                    x: isHovered ? [70, 95, 80, 70] : [65, 80, 72, 65],
                    y: isHovered ? [110, 90, 115, 110] : [115, 100, 110, 115],
                    scale: [0.7, 0.85, 0.75, 0.7]
                  }}
                  transition={{ duration: 6, repeat: Infinity }}
                />
              </motion.g>

              {/* Playful Rolling Marble (Step 1 indicator) */}
              <motion.circle
                style={{ x: marbleX, y: marbleY }}
                r="4.5"
                fill="url(#marbleGrad)"
                stroke="#fff"
                strokeWidth="0.8"
                className="drop-shadow-[0_0_6px_rgba(255,255,255,0.85)]"
              />

              {/* SVG Cursor Parallax Halo Spot */}
              {isHovered && (
                <circle
                  cx={mousePos.x}
                  cy={mousePos.y}
                  r="30"
                  fill="url(#cursorGlow)"
                  className="pointer-events-none"
                />
              )}
            </svg>

            {/* Micro floating leaves reacting to hover */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
                  animate={{ opacity: 0.7, scale: 1, rotate: [0, 45, -20, 0] }}
                  exit={{ opacity: 0 }}
                  className="absolute pointer-events-none text-accent"
                  style={{ left: mousePos.x * 2 - 12, top: mousePos.y * 2 - 12 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2 22C2 22 10 18 16 12C20 8 22 2 22 2C22 2 16 4 12 8C6 14 2 22 2 22Z" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT SIDE: Immersive Storytelling Text (35% width) */}
        <div className="w-full md:w-[35%] h-full flex flex-col justify-center relative pl-0 md:pl-8 text-left z-20">
          <div className="flex flex-col gap-8 max-w-sm">
            {stories.map((story, index) => {
              const isActive = activeStep === index;
              return (
                <motion.div
                  key={index}
                  animate={{
                    opacity: isActive ? 1 : 0.15,
                    scale: isActive ? 1.02 : 0.96,
                    x: isActive ? 8 : 0
                  }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="py-4 border-l border-transparent relative pl-4 select-none"
                  style={{
                    borderColor: isActive ? "hsl(var(--primary))" : "transparent"
                  }}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <h3 className="text-lg font-bold text-foreground tracking-tight pl-2">
                      {story.title}
                    </h3>
                  </div>
                  
                  <p className="text-xs font-light text-muted-foreground leading-relaxed pl-2">
                    {story.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}