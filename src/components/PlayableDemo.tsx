import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star } from "lucide-react";

interface PlayableDemoProps {
  gameId: string;
}

export function PlayableDemo({ gameId }: PlayableDemoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize synthesized sound effects
  const playSound = (type: "pop" | "ripple" | "chime" | "sparkle") => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === "pop") {
        // High pitch bubble pop
        osc.type = "sine";
        osc.frequency.setValueAtTime(900 + Math.random() * 200, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);

      } else if (type === "ripple") {
        // Soft water drop ripple
        osc.type = "sine";
        osc.frequency.setValueAtTime(150 + Math.random() * 100, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.2);

        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);

      } else if (type === "chime") {
        // Clear flower bloom chime
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now); // C5
        
        const osc2 = ctx.createOscillator();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(659.25, now); // E5

        const gain2 = ctx.createGain();

        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        gain2.gain.setValueAtTime(0.02, now);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

        osc.connect(gain);
        osc2.connect(gain2);
        gain.connect(ctx.destination);
        gain2.connect(ctx.destination);

        osc.start(now);
        osc2.start(now);
        osc.stop(now + 0.85);
        osc2.stop(now + 0.85);

      } else if (type === "sparkle") {
        // High crystal sparkle
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200 + Math.random() * 400, now);
        
        gain.gain.setValueAtTime(0.015, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      }
    } catch (e) {
      console.warn("Audio context not allowed yet", e);
    }
  };

  // 1. BUBBLE POP DEMO STATE
  const [inhaling, setInhaling] = useState(true);
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number; size: number }[]>([]);

  useEffect(() => {
    if (gameId !== "bubble") return;
    const interval = setInterval(() => {
      setInhaling(prev => !prev);
    }, 4000); // 4s box breathing cycle

    return () => clearInterval(interval);
  }, [gameId]);

  const handleBubbleBoxClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Spawn a bubble
    const newBubble = {
      id: Date.now() + Math.random(),
      x,
      y,
      size: Math.random() * 15 + 10
    };
    
    setBubbles(prev => [...prev, newBubble]);
    playSound("pop");

    // Float and pop automatically after 2s
    setTimeout(() => {
      setBubbles(prev => prev.filter(b => b.id !== newBubble.id));
    }, 2000);
  };

  const popBubble = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setBubbles(prev => prev.filter(b => b.id !== id));
    playSound("pop");
  };


  // 2. ZEN KOI POND STATE
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; r: number }[]>([]);
  const [koiList, setKoiList] = useState<{ id: number; x: number; y: number; angle: number }[]>([
    { id: 1, x: 50, y: 50, angle: 0 },
    { id: 2, x: 150, y: 120, angle: Math.PI / 3 },
    { id: 3, x: 80, y: 160, angle: -Math.PI / 4 }
  ]);
  const mousePos = useRef({ x: 100, y: 100 });

  useEffect(() => {
    if (gameId !== "koipond") return;
    
    // Swim loop
    const interval = setInterval(() => {
      setKoiList(prev => 
        prev.map(koi => {
          // Swim towards mouse or wander
          const dx = mousePos.current.x - koi.x;
          const dy = mousePos.current.y - koi.y;
          const targetAngle = Math.atan2(dy, dx);
          
          // Interpolate angle
          let diff = targetAngle - koi.angle;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          const nextAngle = koi.angle + diff * 0.05;

          // Move
          const speed = 1.2;
          const nextX = Math.max(10, Math.min(270, koi.x + Math.cos(nextAngle) * speed));
          const nextY = Math.max(10, Math.min(190, koi.y + Math.sin(nextAngle) * speed));

          return {
            ...koi,
            x: nextX,
            y: nextY,
            angle: nextAngle
          };
        })
      );
    }, 30);

    return () => clearInterval(interval);
  }, [gameId]);

  const handleKoiBoxClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newRipple = { id: Date.now(), x, y, r: 0 };
    setRipples(prev => [...prev, newRipple]);
    playSound("ripple");

    // Animate ripple out
    const ripInterval = setInterval(() => {
      setRipples(prev => 
        prev.map(r => r.id === newRipple.id ? { ...r, r: r.r + 3 } : r)
      );
    }, 16);

    setTimeout(() => {
      clearInterval(ripInterval);
      setRipples(prev => prev.filter(r => r.id !== newRipple.id));
    }, 1000);
  };

  const handleKoiMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mousePos.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };


  // 3. BLOOM MAZE STATE
  const [marble, setMarble] = useState({ x: 40, y: 100 });
  const [flowerSeeds, setFlowerSeeds] = useState([
    { id: 1, x: 100, y: 70, bloomed: false },
    { id: 2, x: 180, y: 130, bloomed: false },
    { id: 3, x: 240, y: 60, bloomed: false }
  ]);

  const handleMazeMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const targetX = e.clientX - rect.left;
    const targetY = e.clientY - rect.top;

    // Dampened movement towards mouse
    setMarble(prev => {
      const nextX = prev.x + (targetX - prev.x) * 0.15;
      const nextY = prev.y + (targetY - prev.y) * 0.15;

      // Check collision with seeds
      setFlowerSeeds(seeds => 
        seeds.map(seed => {
          if (!seed.bloomed) {
            const dist = Math.sqrt((nextX - seed.x) ** 2 + (nextY - seed.y) ** 2);
            if (dist < 18) {
              playSound("chime");
              return { ...seed, bloomed: true };
            }
          }
          return seed;
        })
      );

      return { x: nextX, y: nextY };
    });
  };

  const resetMaze = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFlowerSeeds(seeds => seeds.map(s => ({ ...s, bloomed: false })));
    setMarble({ x: 40, y: 100 });
  };


  // 4. CONSTELLATIONS STATE
  const [stars, setStars] = useState<{ id: number; x: number; y: number }[]>([
    { id: 1, x: 50, y: 80 },
    { id: 2, x: 110, y: 40 },
    { id: 3, x: 180, y: 60 },
    { id: 4, x: 230, y: 120 },
    { id: 5, x: 160, y: 160 },
    { id: 6, x: 90, y: 140 }
  ]);
  const [connectedIds, setConnectedIds] = useState<number[]>([]);
  const [completedConstellation, setCompletedConstellation] = useState(false);

  const handleStarClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (completedConstellation) return;

    if (connectedIds.includes(id)) {
      // Don't duplicate unless it's closing the loop at the end
      if (connectedIds.length === stars.length && id === connectedIds[0]) {
        setConnectedIds(prev => [...prev, id]);
        setCompletedConstellation(true);
        playSound("chime");
      }
      return;
    }

    setConnectedIds(prev => {
      const next = [...prev, id];
      playSound("sparkle");
      if (next.length === stars.length) {
        // Complete the loop soon
      }
      return next;
    });
  };

  const handleConstBoxClick = () => {
    if (completedConstellation) {
      setConnectedIds([]);
      setCompletedConstellation(false);
      playSound("pop");
    }
  };


  // RENDER SECTIONS
  return (
    <div 
      ref={containerRef}
      className="w-full h-full relative select-none cursor-pointer overflow-hidden rounded-2xl border border-white/5 bg-[#070815]/80 backdrop-blur-md"
    >
      {/* 1. BUBBLE POP PREVIEW */}
      {gameId === "bubble" && (
        <div 
          onClick={handleBubbleBoxClick}
          className="w-full h-full flex flex-col items-center justify-center relative"
        >
          {/* Box Breathing Guide Label */}
          <div className="absolute top-3 text-[9px] uppercase tracking-widest text-primary/70 font-semibold">
            {inhaling ? "Inhale..." : "Exhale..."}
          </div>
          
          {/* Main Breathing Core */}
          <motion.div
            animate={{
              scale: inhaling ? 1.35 : 0.95,
              opacity: inhaling ? 0.9 : 0.6
            }}
            transition={{
              duration: 4,
              ease: "easeInOut"
            }}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 border border-white/20 shadow-[0_0_25px_rgba(203,195,255,0.25)] flex items-center justify-center relative"
          >
            <div className="w-2 h-2 bg-white/40 rounded-full absolute top-4 left-4" />
          </motion.div>

          {/* Floating interactive bubbles */}
          {bubbles.map(b => (
            <motion.div
              key={b.id}
              onClick={(e) => popBubble(b.id, e)}
              initial={{ y: b.y, opacity: 0.8, scale: 0.5 }}
              animate={{ y: b.y - 60, opacity: [0.8, 0.9, 0], scale: 1 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
              className="absolute w-5 h-5 rounded-full border border-white/30 bg-primary/10 shadow-sm flex items-center justify-center"
              style={{ left: b.x - 10, top: b.y - 10 }}
            >
              <div className="w-1.5 h-1.5 bg-white/40 rounded-full absolute top-1 left-1" />
            </motion.div>
          ))}

          <div className="absolute bottom-2.5 text-[8px] text-muted-foreground/60">
            Tap to spawn & pop bubbles
          </div>
        </div>
      )}

      {/* 2. ZEN KOI POND PREVIEW */}
      {gameId === "koipond" && (
        <div 
          onClick={handleKoiBoxClick}
          onMouseMove={handleKoiMouseMove}
          className="w-full h-full relative"
        >
          {/* Renders water background */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c0d23] to-[#060714]" />
          
          {/* Draw water ripples */}
          {ripples.map(r => (
            <div
              key={r.id}
              className="absolute rounded-full border border-cyan-400/40 pointer-events-none"
              style={{
                left: r.x - r.r,
                top: r.y - r.r,
                width: r.r * 2,
                height: r.r * 2,
                opacity: Math.max(0, 1 - r.r / 60),
                transition: 'opacity 0.05s'
              }}
            />
          ))}

          {/* Draw mini SVG koi fish */}
          {koiList.map(koi => (
            <div
              key={koi.id}
              className="absolute pointer-events-none transition-transform duration-300"
              style={{
                left: koi.x,
                top: koi.y,
                transform: `rotate(${koi.angle * (180 / Math.PI)}deg)`,
                marginLeft: '-12px',
                marginTop: '-6px'
              }}
            >
              <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
                {/* Body */}
                <path d="M 0 6 C 6 2, 14 2, 20 6 C 14 10, 6 10, 0 6" fill={koi.id === 1 ? "#ebb09d" : koi.id === 2 ? "#cbc3ff" : "#fff"} opacity="0.8" />
                {/* Tail */}
                <path d="M 20 6 L 24 4 L 23 6 L 24 8 Z" fill={koi.id === 1 ? "#ebb09d" : koi.id === 2 ? "#cbc3ff" : "#fff"} opacity="0.9" />
                {/* Fins */}
                <circle cx="8" cy="1" r="2.5" fill="#fff" opacity="0.4" />
                <circle cx="8" cy="11" r="2.5" fill="#fff" opacity="0.4" />
              </svg>
            </div>
          ))}

          <div className="absolute bottom-2.5 w-full text-center text-[8px] text-muted-foreground/60 pointer-events-none">
            Move cursor to guide fish • Click for ripples
          </div>
        </div>
      )}

      {/* 3. BLOOM MAZE PREVIEW */}
      {gameId === "bloommaze" && (
        <div 
          onMouseMove={handleMazeMouseMove}
          className="w-full h-full relative"
        >
          {/* Pathway Line indicator */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" opacity="0.1">
            <path d="M 40 100 Q 100 70 180 130 T 240 60" stroke="#fff" strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* Seed/Flower nodes */}
          {flowerSeeds.map(seed => (
            <div 
              key={seed.id}
              className="absolute flex items-center justify-center"
              style={{ left: seed.x - 12, top: seed.y - 12 }}
            >
              {seed.bloomed ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-sm"
                >
                  🌸
                </motion.div>
              ) : (
                <div className="w-5 h-5 rounded-full border border-white/20 bg-white/5 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-accent/60 rounded-full" />
                </div>
              )}
            </div>
          ))}

          {/* Marble */}
          <div 
            className="absolute w-3.5 h-3.5 rounded-full bg-white border border-accent shadow-[0_0_10px_rgba(255,255,255,0.8)] pointer-events-none"
            style={{ left: marble.x - 7, top: marble.y - 7 }}
          />

          {/* Reset button */}
          <button
            onClick={resetMaze}
            className="absolute top-2 right-2 text-[8px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
          >
            Reset
          </button>

          <div className="absolute bottom-2.5 w-full text-center text-[8px] text-muted-foreground/60 pointer-events-none">
            Guide the marble to sprout flowers
          </div>
        </div>
      )}

      {/* 4. CONSTELLATIONS PREVIEW */}
      {gameId === "constellation" && (
        <div 
          onClick={handleConstBoxClick}
          className="w-full h-full relative"
        >
          {/* Star SVG Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {connectedIds.map((starId, index) => {
              if (index === 0) return null;
              const fromStar = stars.find(s => s.id === connectedIds[index - 1]);
              const toStar = stars.find(s => s.id === starId);
              if (!fromStar || !toStar) return null;
              return (
                <line
                  key={index}
                  x1={fromStar.x}
                  y1={fromStar.y}
                  x2={toStar.x}
                  y2={toStar.y}
                  stroke="#cbc3ff"
                  strokeWidth="1.2"
                  className="stroke-primary/80 drop-shadow-[0_0_5px_rgba(203,195,255,0.8)]"
                />
              );
            })}
          </svg>

          {/* Stars */}
          {stars.map(star => {
            const isConnected = connectedIds.includes(star.id);
            return (
              <button
                key={star.id}
                onClick={(e) => handleStarClick(star.id, e)}
                className={`absolute w-3.5 h-3.5 flex items-center justify-center focus:outline-none transition-all`}
                style={{ left: star.x - 7, top: star.y - 7 }}
              >
                <motion.div
                  animate={{
                    scale: isConnected ? [1, 1.3, 1] : [1, 1.15, 1],
                    opacity: isConnected ? 1 : 0.4
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={`rounded-full ${isConnected ? "w-2 h-2 bg-primary shadow-[0_0_8px_#cbc3ff]" : "w-1.5 h-1.5 bg-white/60"}`}
                />
              </button>
            );
          })}

          <AnimatePresence>
            {completedConstellation && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xs pointer-events-none"
              >
                <Sparkles className="w-5 h-5 text-accent animate-pulse mb-1" />
                <span className="text-[10px] text-accent font-bold uppercase tracking-wider">Ursa Minor Connected</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-2.5 w-full text-center text-[8px] text-muted-foreground/60 pointer-events-none">
            {completedConstellation ? "Tap sky to reset constellation" : "Click stars sequentially to connect"}
          </div>
        </div>
      )}
    </div>
  );
}
