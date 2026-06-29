import { motion } from "framer-motion";

interface SanctuaryMiniatureProps {
  gardenSize: number;
  sessionsCompleted: number;
}

export function SanctuaryMiniature({ gardenSize, sessionsCompleted }: SanctuaryMiniatureProps) {
  // Milestones:
  const hasCherryBlossom = gardenSize >= 1;
  const hasButterflies = gardenSize >= 3;
  const hasMoonGarden = gardenSize >= 5;
  const hasRareKoi = gardenSize >= 8;

  return (
    <div className="w-full h-full relative overflow-hidden rounded-3xl bg-[#090b16] border border-white/5 shadow-inner">
      {/* Moving Mist / Fog */}
      <div 
        className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none mix-blend-screen opacity-60 blur-md"
        style={{
          animation: "subtle-gradient 20s linear infinite"
        }}
      />

      <svg viewBox="0 0 320 200" className="w-full h-full select-none">
        <defs>
          {/* Gradients */}
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0c0d23" />
            <stop offset="60%" stopColor="#0e0f2b" />
            <stop offset="100%" stopColor="#15173e" />
          </linearGradient>
          
          <linearGradient id="pondGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1b1c3c" />
            <stop offset="100%" stopColor="#090a19" />
          </linearGradient>

          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 255, 230, 0.4)" />
            <stop offset="40%" stopColor="rgba(255, 255, 230, 0.1)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>

          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 200, 100, 0.4)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
        </defs>

        {/* Sky */}
        <rect width="320" height="200" fill="url(#skyGrad)" />

        {/* Constellation lines / Stars */}
        <g opacity="0.3">
          <circle cx="50" cy="40" r="1" fill="#fff" />
          <circle cx="120" cy="30" r="1.2" fill="#fff" />
          <circle cx="200" cy="45" r="0.8" fill="#fff" />
          <circle cx="280" cy="35" r="1" fill="#fff" />
          <circle cx="160" cy="20" r="1.5" fill="#fff" className="animate-pulse" />
        </g>

        {/* MOON (Unlocked at gardenSize >= 5) */}
        {hasMoonGarden ? (
          <g>
            <circle cx="260" cy="50" r="24" fill="url(#moonGlow)" />
            <path 
              d="M 252 38 A 15 15 0 1 0 274 58 A 12 12 0 1 1 252 38" 
              fill="#ffebad" 
              className="drop-shadow-[0_0_10px_rgba(255,235,173,0.6)]"
            />
          </g>
        ) : (
          // Tiny default star
          <circle cx="260" cy="50" r="2" fill="#fff" opacity="0.5" />
        )}

        {/* Distant Hills */}
        <path d="M 0 160 Q 90 120, 180 150 T 320 130 L 320 200 L 0 200 Z" fill="#0c0d23" opacity="0.8" />
        <path d="M 0 175 Q 120 155, 240 170 T 320 165 L 320 200 L 0 200 Z" fill="#080918" />

        {/* Pond at the bottom (Unlocked/Expands at gardenSize >= 8) */}
        <path d="M 80 200 Q 150 175, 220 185 T 320 200 Z" fill="url(#pondGrad)" stroke="rgba(255,255,255,0.05)" />

        {/* KOI FISH (Unlocked at gardenSize >= 8) */}
        {hasRareKoi && (
          <motion.g
            animate={{
              x: [-10, 50, -10],
              y: [0, 5, 0],
              rotate: [0, 10, -5, 0]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {/* Orange glowing Koi swimming in the pond */}
            <path 
              d="M 180 190 Q 190 187, 198 190 Q 192 195, 180 190" 
              fill="#ebb09d" 
              className="drop-shadow-[0_0_4px_#ebb09d]"
            />
            {/* Tail */}
            <path d="M 198 190 L 203 188 L 201 190 L 203 192 Z" fill="#ebb09d" />
          </motion.g>
        )}

        {/* Sanctuary Lanterns */}
        <g>
          {/* Lantern Pole left */}
          <line x1="45" y1="180" x2="45" y2="150" stroke="#1c1833" strokeWidth="2.5" />
          <path d="M 42 150 L 48 150 L 45 146 Z" fill="#1c1833" />
          <circle cx="45" cy="153" r="8" fill="url(#lanternGlow)" />
          {/* Lantern Core */}
          <rect x="43.5" y="150" width="3" height="5" rx="1" fill="#ffc864" className="animate-pulse" />

          {/* Lantern Pole right */}
          <line x1="285" y1="175" x2="285" y2="140" stroke="#1c1833" strokeWidth="2" />
          <path d="M 283 140 L 287 140 L 285 136 Z" fill="#1c1833" />
          <circle cx="285" cy="143" r="6" fill="url(#lanternGlow)" />
          <rect x="284" y="141" width="2" height="4" rx="0.5" fill="#ffc864" className="animate-pulse" />
        </g>

        {/* CHERRY BLOSSOM TREE (Unlocked at gardenSize >= 1) */}
        {hasCherryBlossom && (
          <g>
            {/* Trunk */}
            <path 
              d="M 130 170 Q 135 140, 125 110 T 115 80" 
              stroke="#151329" 
              strokeWidth="4.5" 
              strokeLinecap="round"
              fill="none" 
            />
            {/* Branches */}
            <path d="M 125 110 Q 110 95, 95 90" stroke="#151329" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M 120 95 Q 140 85, 150 75" stroke="#151329" strokeWidth="2.5" strokeLinecap="round" fill="none" />

            {/* Glowing Crown (Requires gardenSize >= 3 to be fully in bloom, otherwise just leaves) */}
            {gardenSize >= 3 ? (
              <g className="drop-shadow-[0_0_8px_rgba(235,176,157,0.45)]">
                {/* Large crown blobs */}
                <circle cx="110" cy="75" r="18" fill="#ebb09d" opacity="0.85" />
                <circle cx="135" cy="70" r="16" fill="#ebb09d" opacity="0.85" />
                <circle cx="120" cy="60" r="15" fill="#ebb09d" opacity="0.85" />
                <circle cx="95" cy="85" r="12" fill="#ebb09d" opacity="0.85" />
                <circle cx="150" cy="72" r="10" fill="#ebb09d" opacity="0.85" />
                
                {/* White highlights */}
                <circle cx="112" cy="70" r="8" fill="#fff" opacity="0.25" />
                <circle cx="130" cy="62" r="6" fill="#fff" opacity="0.25" />
              </g>
            ) : (
              <g className="drop-shadow-[0_0_6px_rgba(152,217,177,0.45)]">
                {/* Early Sprout Leaves */}
                <circle cx="110" cy="75" r="12" fill="#98d9b1" opacity="0.85" />
                <circle cx="125" cy="70" r="10" fill="#98d9b1" opacity="0.85" />
                <circle cx="98" cy="85" r="8" fill="#98d9b1" opacity="0.8" />
              </g>
            )}
          </g>
        )}

        {/* BUTTERFLIES (Unlocked at gardenSize >= 3) */}
        {hasButterflies && (
          <g>
            {/* Butterfly 1 */}
            <motion.path
              d="M 0 0 L 3 -3 L 2 -4 L 0 -1 L -2 -4 L -3 -3 Z"
              fill="#cbc3ff"
              className="drop-shadow-[0_0_3px_#cbc3ff]"
              animate={{
                x: [60, 110, 80, 60],
                y: [120, 100, 130, 120],
                scale: [0.8, 1, 0.9, 0.8]
              }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            {/* Butterfly 2 */}
            <motion.path
              d="M 0 0 L 2.5 -2.5 L 1.5 -3.5 L 0 -1 L -1.5 -3.5 L -2.5 -2.5 Z"
              fill="#98d9b1"
              className="drop-shadow-[0_0_3px_#98d9b1]"
              animate={{
                x: [200, 160, 220, 200],
                y: [100, 70, 90, 100],
                scale: [0.7, 0.9, 0.8, 0.7]
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </g>
        )}

        {/* Falling Blossom Petals */}
        {gardenSize >= 3 && (
          <g>
            <motion.path
              d="M 0 0 Q 3 3, 2 6 Q -1 3, 0 0"
              fill="#ebb09d"
              opacity="0.8"
              animate={{
                x: [110, 80, 60],
                y: [75, 130, 180],
                rotate: [0, 180, 360]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            />
            <motion.path
              d="M 0 0 Q 3 3, 2 6 Q -1 3, 0 0"
              fill="#ebb09d"
              opacity="0.75"
              animate={{
                x: [140, 160, 180],
                y: [72, 120, 190],
                rotate: [45, 225, 405]
              }}
              transition={{ duration: 7.5, repeat: Infinity, ease: "linear", delay: 2 }}
            />
          </g>
        )}
      </svg>
      
      {/* Session Progress floating badge */}
      <div className="absolute top-3 left-3 bg-black/40 border border-white/10 px-2.5 py-1 rounded-full text-[9px] font-semibold text-muted-foreground backdrop-blur-md">
        Garden Size: <span className="text-accent font-bold">{gardenSize}</span>
      </div>
    </div>
  );
}
