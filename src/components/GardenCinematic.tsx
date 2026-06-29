import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";

export function GardenCinematic() {
  const sectionRef = useRef<HTMLDivElement>(null);

  // Track scroll progress through this cinematic section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  // Scroll animations mapping
  const treeHeight = useTransform(scrollYProgress, [0.15, 0.45], [0, 1]);
  const branchGrow = useTransform(scrollYProgress, [0.35, 0.6], [0, 1]);
  
  // Flowers bloom at staggered scroll intervals
  const flower1Scale = useTransform(scrollYProgress, [0.45, 0.65], [0, 1]);
  const flower2Scale = useTransform(scrollYProgress, [0.55, 0.75], [0, 1]);
  const flower3Scale = useTransform(scrollYProgress, [0.6, 0.8], [0, 1]);
  const flower4Scale = useTransform(scrollYProgress, [0.65, 0.85], [0, 1]);

  // Butterflies flutter around as we scroll deep
  const butterfly1X = useTransform(scrollYProgress, [0.4, 0.85], [-50, 240]);
  const butterfly1Y = useTransform(scrollYProgress, [0.4, 0.85], [120, 60]);
  const butterfly2X = useTransform(scrollYProgress, [0.5, 0.9], [400, 100]);
  const butterfly2Y = useTransform(scrollYProgress, [0.5, 0.9], [180, 100]);

  // Birds fly past early in the scroll
  const birdX = useTransform(scrollYProgress, [0.1, 0.55], [-120, 1200]);
  const birdY = useTransform(scrollYProgress, [0.1, 0.55], [80, 180]);

  // Parallax background hills
  const hillFarY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const hillMidY = useTransform(scrollYProgress, [0, 1], [0, -20]);

  return (
    <section 
      id="garden" 
      ref={sectionRef} 
      className="relative min-h-[140vh] w-full flex flex-col justify-start pt-32 overflow-hidden bg-gradient-to-b from-background to-[#04040a] z-10"
    >
      
      {/* Dynamic Floating Spores / Pollen in the garden */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[15%] w-2 h-2 bg-accent/40 rounded-full blur-[1px] animate-float" />
        <div className="absolute top-[40%] right-[20%] w-3 h-3 bg-primary/20 rounded-full blur-[1px] animate-float-delayed" />
        <div className="absolute bottom-[30%] left-[25%] w-2 h-2 bg-[#ebb09d]/30 rounded-full blur-[1px] animate-float" />
      </div>

      <div className="max-w-7xl mx-auto px-6 w-full relative z-20 flex flex-col items-center">
        
        {/* Header content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-semibold text-primary mb-4 shadow-[0_0_15px_rgba(203,195,255,0.05)]">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Watch Your Quiet Landscape Grow
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            A garden that grows <br />
            <span className="text-gradient-mint">at your own pace.</span>
          </h2>
          <p className="text-muted-foreground mt-4 font-light text-lg max-w-xl mx-auto">
            Scroll down to nurture your digital landscape. Flowers bloom, trees expand, and life returns to center as you commit to your breathing.
          </p>
        </motion.div>

      </div>

      {/* THE GARDEN CANVAS/VIEWPORT */}
      <div className="absolute bottom-0 left-0 right-0 h-[600px] w-full pointer-events-none select-none">
        
        {/* PARALLAX HILLS */}
        {/* Far Hills */}
        <motion.div 
          className="absolute bottom-0 w-full h-[320px] bg-gradient-to-t from-[#0e0c1f] to-[#120f26]/30 opacity-40 -z-30"
          style={{
            y: hillFarY,
            clipPath: "polygon(0 100%, 0 55%, 15% 42%, 35% 58%, 55% 35%, 75% 50%, 90% 30%, 100% 45%, 100% 100%)"
          }}
        />

        {/* Mid Hills */}
        <motion.div 
          className="absolute bottom-0 w-full h-[240px] bg-gradient-to-t from-[#070612] to-[#0d0a21]/50 opacity-60 -z-25"
          style={{
            y: hillMidY,
            clipPath: "polygon(0 100%, 0 65%, 20% 50%, 45% 72%, 65% 48%, 85% 60%, 100% 40%, 100% 100%)"
          }}
        />

        {/* Foreground Soil/Mound */}
        <div className="absolute bottom-0 w-full h-24 bg-[#04040a] -z-20 border-t border-white/5" />

        {/* BIRDS FLYING PAST */}
        <motion.div 
          style={{ x: birdX, y: birdY }}
          className="absolute w-24 h-12 flex gap-6 z-0"
        >
          {/* Bird 1 */}
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-muted-foreground/30 stroke-[1.5]">
            <path d="M 2 12 Q 6 4, 12 12 Q 18 4, 22 12" />
          </svg>
          {/* Bird 2 */}
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-muted-foreground/20 stroke-[1.5] mt-3">
            <path d="M 2 12 Q 6 4, 12 12 Q 18 4, 22 12" />
          </svg>
        </motion.div>

        {/* CENTERPIECE: GROWING TREE SVG */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[450px] h-[450px] z-10 flex items-end justify-center">
          <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
            <defs>
              <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Tree Trunk Growth (Stroke Dash Offset) */}
            <motion.path
              d="M 100 200 L 100 130 C 95 100, 105 90, 100 70"
              stroke="#98d9b1"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              initial={{ strokeDasharray: 140, strokeDashoffset: 140 }}
              style={{ strokeDashoffset: useTransform(treeHeight, [0, 1], [140, 0]) }}
            />

            {/* Left Branch */}
            <motion.path
              d="M 98 120 C 80 110, 70 95, 62 80"
              stroke="#98d9b1"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              initial={{ strokeDasharray: 80, strokeDashoffset: 80 }}
              style={{ strokeDashoffset: useTransform(branchGrow, [0, 1], [80, 0]) }}
            />

            {/* Right Branch */}
            <motion.path
              d="M 101 105 C 120 98, 132 82, 140 70"
              stroke="#98d9b1"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              initial={{ strokeDasharray: 70, strokeDashoffset: 70 }}
              style={{ strokeDashoffset: useTransform(branchGrow, [0, 1], [70, 0]) }}
            />

            {/* Top Branchlet */}
            <motion.path
              d="M 100 70 Q 90 55 102 42"
              stroke="#98d9b1"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              initial={{ strokeDasharray: 40, strokeDashoffset: 40 }}
              style={{ strokeDashoffset: useTransform(branchGrow, [0.3, 1], [40, 0]) }}
            />

            {/* TREE LEAVES SWAYING (Slightly responsive to branch state) */}
            {/* Top Leaf cluster */}
            <motion.path
              d="M 102 42 C 90 35, 95 25, 102 20 C 109 25, 114 35, 102 42 Z"
              fill="#c6f6d5"
              opacity="0.8"
              initial={{ scale: 0 }}
              style={{ scale: branchGrow, originX: "102px", originY: "42px" }}
              className="animate-float"
            />
            {/* Left Leaf cluster */}
            <motion.path
              d="M 62 80 C 50 78, 48 68, 58 62 C 68 66, 70 76, 62 80 Z"
              fill="#cbc3ff"
              opacity="0.75"
              initial={{ scale: 0 }}
              style={{ scale: branchGrow, originX: "62px", originY: "80px" }}
              className="animate-float-delayed"
            />
            {/* Right Leaf cluster */}
            <motion.path
              d="M 140 70 C 145 58, 155 58, 150 70 C 145 82, 135 78, 140 70 Z"
              fill="#ebb09d"
              opacity="0.8"
              initial={{ scale: 0 }}
              style={{ scale: branchGrow, originX: "140px", originY: "70px" }}
              className="animate-float"
            />
          </svg>

          {/* STAGGERED BLOOMING FLOWERS (Base of the tree) */}
          {/* Flower 1 (Lavender - Bottom Left) */}
          <motion.div
            style={{ scale: flower1Scale }}
            className="absolute bottom-1 left-[32%] w-8 h-8 flex items-center justify-center filter drop-shadow-[0_0_8px_rgba(203,195,255,0.5)]"
          >
            <div className="w-5 h-5 rounded-full bg-[#cbc3ff] relative animate-pulse">
              <div className="absolute top-[-3px] left-[6px] w-2 h-2 rounded-full bg-white/70" />
            </div>
            <div className="absolute w-2 h-4 bg-[#98d9b1] rounded-full rotate-[45deg] origin-bottom -bottom-1" />
          </motion.div>

          {/* Flower 2 (Peach - Bottom Right) */}
          <motion.div
            style={{ scale: flower2Scale }}
            className="absolute bottom-0.5 right-[30%] w-9 h-9 flex items-center justify-center filter drop-shadow-[0_0_8px_rgba(235,176,157,0.5)]"
          >
            <div className="w-6 h-6 rounded-full bg-[#ebb09d] relative animate-pulse">
              <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-[#cbc3ff]" />
            </div>
            <div className="absolute w-2 h-3 bg-[#98d9b1] rounded-full rotate-[-30deg] origin-bottom -bottom-1" />
          </motion.div>

          {/* Flower 3 (Mint - Left Mound) */}
          <motion.div
            style={{ scale: flower3Scale }}
            className="absolute bottom-3 left-[15%] w-7 h-7 flex items-center justify-center filter drop-shadow-[0_0_6px_rgba(152,217,177,0.4)]"
          >
            <div className="w-4 h-4 rounded-[50%_0_50%_50%] rotate-45 bg-[#98d9b1]" />
          </motion.div>

          {/* Flower 4 (Lavender - Right Mound) */}
          <motion.div
            style={{ scale: flower4Scale }}
            className="absolute bottom-2.5 right-[18%] w-8 h-8 flex items-center justify-center filter drop-shadow-[0_0_6px_rgba(203,195,255,0.4)]"
          >
            <div className="w-5 h-5 rounded-[50%_0_50%_50%] rotate-[135deg] bg-[#cbc3ff]" />
          </motion.div>

          {/* FLUTTERING BUTTERFLIES */}
          {/* Butterfly 1 */}
          <motion.div 
            style={{ x: butterfly1X, y: butterfly1Y }}
            className="absolute w-6 h-6 flex items-center justify-center z-20"
          >
            <svg viewBox="0 0 20 20" className="w-full h-full fill-[#cbc3ff] filter drop-shadow-[0_0_4px_rgba(203,195,255,0.6)]">
              {/* Wing flap keyframes simulated by scaling */}
              <motion.path 
                d="M 10 10 L 5 4 C 4 3, 2 5, 5 10 L 10 10" 
                animate={{ rotateY: [0, 60, 0] }}
                transition={{ duration: 0.15, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "10px", originY: "10px" }}
              />
              <motion.path 
                d="M 10 10 L 15 4 C 16 3, 18 5, 15 10 L 10 10" 
                animate={{ rotateY: [0, -60, 0] }}
                transition={{ duration: 0.15, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "10px", originY: "10px" }}
              />
            </svg>
          </motion.div>

          {/* Butterfly 2 */}
          <motion.div 
            style={{ x: butterfly2X, y: butterfly2Y }}
            className="absolute w-5 h-5 flex items-center justify-center z-20"
          >
            <svg viewBox="0 0 20 20" className="w-full h-full fill-[#ebb09d] filter drop-shadow-[0_0_4px_rgba(235,176,157,0.6)]">
              <motion.path 
                d="M 10 10 L 5 4 C 4 3, 2 5, 5 10 L 10 10" 
                animate={{ rotateY: [0, -70, 0] }}
                transition={{ duration: 0.13, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "10px", originY: "10px" }}
              />
              <motion.path 
                d="M 10 10 L 15 4 C 16 3, 18 5, 15 10 L 10 10" 
                animate={{ rotateY: [0, 70, 0] }}
                transition={{ duration: 0.13, repeat: Infinity, ease: "easeInOut" }}
                style={{ originX: "10px", originY: "10px" }}
              />
            </svg>
          </motion.div>

        </div>

      </div>

    </section>
  );
}
