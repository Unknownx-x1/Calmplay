import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sun, 
  Moon, 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Sparkles,
  Info,
  Calendar,
  CloudLightning,
  Heart
} from "lucide-react";

interface DigitalGardenProps {
  sessionsCompleted: number;
}

type Season = "spring" | "summer" | "autumn" | "winter";
type TimeOfDay = "morning" | "afternoon" | "sunset" | "night";

export function DigitalGarden({ sessionsCompleted }: DigitalGardenProps) {
  // Default values based on calendar and current time
  const getInitialSeason = (): Season => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return "spring";
    if (month >= 5 && month <= 7) return "summer";
    if (month >= 8 && month <= 10) return "autumn";
    return "winter";
  };

  const getInitialTimeOfDay = (): TimeOfDay => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 11) return "morning";
    if (hour >= 11 && hour < 17) return "afternoon";
    if (hour >= 17 && hour < 20) return "sunset";
    return "night";
  };

  // State
  const [season, setSeason] = useState<Season>(getInitialSeason());
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(getInitialTimeOfDay());
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Interactions
  const [fishFood, setFishFood] = useState<{ id: number; x: number; y: number }[]>([]);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [lanternsGlow, setLanternsGlow] = useState(true);
  const [flowerWatered, setFlowerWatered] = useState(false);
  const [surpriseRainbow, setSurpriseRainbow] = useState(false);

  // References
  const nextIdRef = useRef(0);

  // Trigger rare rainbow surprise on sunset or morning mount
  useEffect(() => {
    if ((timeOfDay === "sunset" || timeOfDay === "morning") && Math.random() > 0.4) {
      setSurpriseRainbow(true);
    } else {
      setSurpriseRainbow(false);
    }
  }, [timeOfDay]);

  // Unlocks calculations
  const hasSprout = sessionsCompleted >= 1;
  const hasGrass = sessionsCompleted >= 3;
  const hasWildflowers = sessionsCompleted >= 5;
  const hasButterflies = sessionsCompleted >= 8;
  const hasPond = sessionsCompleted >= 12;
  const hasKoi = sessionsCompleted >= 18;
  const hasCherryBlossom = sessionsCompleted >= 25;
  const hasBridge = sessionsCompleted >= 35;
  const hasWaterfall = sessionsCompleted >= 50;
  const hasLanterns = sessionsCompleted >= 75;
  const hasFox = sessionsCompleted >= 100;
  const hasCabin = sessionsCompleted >= 150;
  const isMagicalForest = sessionsCompleted >= 200;

  // Render variables depending on season
  const getGroundColor = () => {
    if (season === "spring") return "#5ba878";
    if (season === "summer") return "#459362";
    if (season === "autumn") return "#a88e44";
    return "#dedede"; // Snow
  };

  const getGroundSideColor = () => {
    if (season === "spring") return "#4a8a62";
    if (season === "summer") return "#33734a";
    if (season === "autumn") return "#887034";
    return "#b8b8b8";
  };

  const getTreeCrownColor = () => {
    if (season === "spring") return "#ebb09d"; // Pink
    if (season === "summer") return "#459362"; // Green
    if (season === "autumn") return "#e07a5f"; // Orange-red
    return "#dedede"; // White snow caps
  };

  const getSeasonLabel = (s: Season) => {
    if (s === "spring") return "Spring 🌸";
    if (s === "summer") return "Summer ☀️";
    if (s === "autumn") return "Autumn 🍁";
    return "Winter ❄️";
  };

  const getTimeLabel = (t: TimeOfDay) => {
    if (t === "morning") return "Morning 🌅";
    if (t === "afternoon") return "Afternoon ☀️";
    if (t === "sunset") return "Sunset 🌇";
    return "Night 🌙";
  };

  // Interactions triggers
  const handlePondClick = (e: React.MouseEvent<SVGGElement>) => {
    if (!hasKoi) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newFood = { id: nextIdRef.current++, x: x / 2, y: y / 2 };
    setFishFood(prev => [...prev, newFood]);

    // Feed timeout
    setTimeout(() => {
      setFishFood(prev => prev.filter(f => f.id !== newFood.id));
    }, 4000);
  };

  const handleAnimalClick = (x: number, y: number) => {
    const newHeart = { id: nextIdRef.current++, x, y };
    setHearts(prev => [...prev, newHeart]);

    setTimeout(() => {
      setHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, 2000);
  };

  // Lighting overlay color
  const getLightingOverlay = () => {
    if (timeOfDay === "morning") return "rgba(253, 224, 71, 0.08)";
    if (timeOfDay === "afternoon") return "rgba(255, 255, 255, 0)";
    if (timeOfDay === "sunset") return "rgba(251, 146, 60, 0.16)";
    return "rgba(30, 27, 75, 0.45)"; // Deep night navy
  };

  // Milestones list
  const achievements = [
    { name: "First Sprout", req: 1, unlocked: hasSprout, icon: "🌱" },
    { name: "Lush Grass spread", req: 3, unlocked: hasGrass, icon: "🌿" },
    { name: "Meadow Wildflowers", req: 5, unlocked: hasWildflowers, icon: "🌸" },
    { name: "Blue Butterflies arrived", req: 8, unlocked: hasButterflies, icon: "🦋" },
    { name: "Winding Stream & Pond", req: 12, unlocked: hasPond, icon: "💧" },
    { name: "Golden Koi swimming", req: 18, unlocked: hasKoi, icon: "🐟" },
    { name: "Cherry Blossom canopy", req: 25, unlocked: hasCherryBlossom, icon: "🌳" },
    { name: "Wooden Crossing Bridge", req: 35, unlocked: hasBridge, icon: "🌉" },
    { name: "Waterfalls restored", req: 50, unlocked: hasWaterfall, icon: "🌊" },
    { name: "Lit Stone Lanterns", req: 75, unlocked: hasLanterns, icon: "🏮" },
    { name: "Friendly Fox family", req: 100, unlocked: hasFox, icon: "🦊" },
    { name: "Zen Forest Cabin", req: 150, unlocked: hasCabin, icon: "🏡" },
    { name: "Magical Forest density", req: 200, unlocked: isMagicalForest, icon: "✨" },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full">
      
      {/* LEFT COLUMN: The Interactive Sanctuary World (65% width) */}
      <div className="flex-1 flex flex-col gap-6 lg:w-[65%]">
        
        {/* Toolbar Controls */}
        <div className="flex flex-wrap gap-4 items-center justify-between bg-white/5 border border-white/10 rounded-3xl p-4 shadow-md backdrop-blur-md">
          
          {/* Season Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Season</span>
            <div className="flex gap-1.5 bg-black/30 p-1 rounded-2xl border border-white/5">
              {(["spring", "summer", "autumn", "winter"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSeason(s)}
                  className={`px-3 py-1 rounded-xl text-[10px] font-semibold cursor-pointer transition-all ${
                    season === s ? "bg-accent text-accent-foreground shadow" : "text-muted-foreground/80 hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  {s === "spring" ? "🌸" : s === "summer" ? "☀️" : s === "autumn" ? "🍁" : "❄️"}
                </button>
              ))}
            </div>
          </div>

          {/* Time Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Time</span>
            <div className="flex gap-1.5 bg-black/30 p-1 rounded-2xl border border-white/5">
              {(["morning", "afternoon", "sunset", "night"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTimeOfDay(t)}
                  className={`px-3 py-1 rounded-xl text-[10px] font-semibold cursor-pointer transition-all ${
                    timeOfDay === t ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground/80 hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  {t === "morning" ? "🌅" : t === "afternoon" ? "☀️" : t === "sunset" ? "🌇" : "🌙"}
                </button>
              ))}
            </div>
          </div>

          {/* Camera Controls */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Camera</span>
            <div className="flex bg-black/30 p-1 rounded-2xl border border-white/5">
              <button
                onClick={() => setZoom(z => Math.min(1.4, z + 0.1))}
                className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(z => Math.max(0.75, z - 0.1))}
                className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setRotation(r => r + 15)}
                className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                title="Rotate Clockwise"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setRotation(0);
                  setPan({ x: 0, y: 0 });
                }}
                className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                title="Reset View"
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Viewport Frame */}
        <div className="glass-premium rounded-[3rem] p-6 h-[460px] md:h-[520px] relative shadow-2xl overflow-hidden flex items-center justify-center border border-white/10 select-none bg-gradient-to-b from-[#0a0c16]/50 to-[#05060b]/90">
          
          {/* Dynamic Sky Overlay Grid */}
          {timeOfDay === "night" && (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(152,217,177,0.06)_0%,transparent_60%)] pointer-events-none z-10" />
          )}

          {/* Interactive instruction label */}
          <div className="absolute top-4 left-6 text-[10px] text-muted-foreground/60 flex items-center gap-1.5 z-20 font-medium">
            <Info className="w-3 h-3 text-accent" />
            <span>Drag the island to pan. Use top controls to zoom, rotate, and change seasons.</span>
          </div>

          {/* Magical forest atmosphere particle tags */}
          {timeOfDay === "night" && (
            <div className="absolute inset-0 pointer-events-none z-10">
              {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -15, 0],
                    x: [0, (i % 2 === 0 ? 10 : -10), 0],
                    opacity: [0.1, 0.8, 0.1]
                  }}
                  transition={{
                    duration: 4 + i,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeInOut"
                  }}
                  className="absolute w-1 h-1 rounded-full bg-accent/80 blur-[0.5px]"
                  style={{
                    left: `${15 + i * 10}%`,
                    top: `${30 + (i * 7) % 40}%`
                  }}
                />
              ))}
            </div>
          )}

          {/* The Draggable, Zoomable, Rotatable Zen Island */}
          <motion.div
            drag
            dragConstraints={{ left: -180, right: 180, top: -120, bottom: 120 }}
            style={{
              x: pan.x,
              y: pan.y,
              scale: zoom,
              rotate: `${rotation}deg`
            }}
            onDrag={(e, info) => setPan(prev => ({ x: prev.x + info.delta.x, y: prev.y + info.delta.y }))}
            className="w-full h-full max-w-[580px] flex items-center justify-center cursor-grab active:cursor-grabbing relative"
          >
            <svg 
              viewBox="0 0 320 220" 
              className="w-full h-full drop-shadow-[0_20px_45px_rgba(0,0,0,0.5)] select-none"
            >
              <defs>
                {/* Pond linear gradients */}
                <linearGradient id="pondGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4169e1" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00008b" stopOpacity="0.8" />
                </linearGradient>
                {/* Pond frozen glaze */}
                <linearGradient id="pondFrozen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.4" />
                </linearGradient>
                {/* Lantern glow */}
                <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* MOUNTAINS BACKGROUND (Drawn only if Waterfall / level increases) */}
              {hasWaterfall && (
                <g opacity="0.35">
                  <polygon points="10,80 50,40 90,80" fill="#1b203a" />
                  <polygon points="60,85 110,35 160,85" fill="#1b203a" />
                  <polygon points="210,85 260,40 310,85" fill="#1b203a" />
                </g>
              )}

              {/* 3D FLOATING ZEN ISLAND BASE */}
              {/* Left Soil Face */}
              <polygon 
                points="30,115 160,180 160,195 30,130" 
                fill={getGroundSideColor()} 
              />
              {/* Right Soil Face */}
              <polygon 
                points="160,180 290,115 290,130 160,195" 
                fill={getGroundSideColor()} 
              />
              
              {/* Grassy Top Lawn Face (Always active) */}
              <polygon 
                points="30,115 160,50 290,115 160,180" 
                fill={getGroundColor()} 
              />

              {/* STAGE 1: Sprout (Session >= 1) */}
              {hasSprout && (
                <g transform="translate(130, 75)">
                  <path d="M0,0 Q-4,-15 0,-25 Q4,-15 0,0" fill="#98d9b1" />
                  <path d="M0,-25 Q-10,-28 -8,-20 Q-2,-20 0,-25" fill="#98d9b1" />
                </g>
              )}

              {/* STAGE 2: Spread Grass Patches (Session >= 3) */}
              {hasGrass && (
                <g opacity="0.6">
                  {/* Grass blade 1 */}
                  <path d="M 60 110 Q 56 100 62 95 Q 68 100 60 110" fill="#33734a" />
                  {/* Grass blade 2 */}
                  <path d="M 230 100 Q 228 92 232 87 Q 236 92 230 100" fill="#33734a" />
                  {/* Grass blade 3 */}
                  <path d="M 120 150 Q 116 142 120 137 Q 124 142 120 150" fill="#33734a" />
                </g>
              )}

              {/* STAGE 5: Stream and Pond (Session >= 12) */}
              {hasPond && (
                <g>
                  {/* Winding river flowing from back to pond */}
                  <path 
                    d="M 152 54 Q 135 90 165 110 T 210 140" 
                    fill="none" 
                    stroke={season === "winter" ? "#b3e5fc" : "#3b82f6"} 
                    strokeWidth="8" 
                    strokeLinecap="round" 
                    opacity="0.8"
                  />
                  
                  {/* Pond Area */}
                  <ellipse 
                    cx="210" 
                    cy="140" 
                    rx="35" 
                    ry="15" 
                    fill={season === "winter" ? "url(#pondFrozen)" : "url(#pondGrad)"} 
                    className="cursor-pointer"
                    onClick={handlePondClick}
                  />
                </g>
              )}

              {/* STAGE 3: Wildflowers Meadow (Session >= 5) */}
              {hasWildflowers && (
                <g>
                  {/* Pink flower */}
                  <circle cx="90" cy="130" r="2.5" fill="#ebb09d" />
                  <line x1="90" y1="130" x2="90" y2="136" stroke="#4a8a62" strokeWidth="1" />
                  
                  {/* Violet flower */}
                  <circle cx="80" cy="120" r="2.5" fill="#cbc3ff" />
                  <line x1="80" y1="120" x2="80" y2="127" stroke="#4a8a62" strokeWidth="1" />

                  {/* Mint flower */}
                  <circle cx="250" cy="115" r="2" fill="#98d9b1" />
                  <line x1="250" y1="115" x2="250" y2="122" stroke="#4a8a62" strokeWidth="1" />
                </g>
              )}

              {/* STAGE 9: Waterfall Restored (Session >= 50) */}
              {hasWaterfall && (
                <g>
                  {/* Water coming down from mountain backdrop */}
                  <path d="M 60 35 L 60 85" stroke="#93c5fd" strokeWidth="3" opacity="0.8" />
                  <path d="M 58 35 L 58 85" stroke="#fff" strokeWidth="1" opacity="0.6" />
                  {/* Splash ripple circles */}
                  <ellipse cx="60" cy="85" rx="5" ry="2" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.6" />
                </g>
              )}

              {/* STAGE 8: Wooden bridge built over the river (Session >= 35) */}
              {hasBridge && hasPond && (
                <g>
                  {/* Bridge deck */}
                  <polygon points="144,98 168,110 162,114 138,102" fill="#854d0e" />
                  {/* Rails */}
                  <line x1="144" y1="98" x2="144" y2="92" stroke="#a16207" strokeWidth="1.5" />
                  <line x1="168" y1="110" x2="168" y2="104" stroke="#a16207" strokeWidth="1.5" />
                  <line x1="144" y1="94" x2="168" y2="106" stroke="#a16207" strokeWidth="1" />
                </g>
              )}

              {/* STAGE 6: Koi fish (Session >= 18) */}
              {hasKoi && hasPond && (
                <g>
                  {/* Swimming Koi path 1 */}
                  <motion.g
                    animate={{
                      x: [0, 8, -6, 0],
                      y: [0, -3, 3, 0],
                      rotate: [0, 45, -45, 0]
                    }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                    className="origin-[200px_140px]"
                  >
                    <path d="M 194 138 Q 200 136, 206 139" stroke="#ebb09d" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <polygon points="206,139 210,137 208,141" fill="#ebb09d" />
                  </motion.g>
                  {/* Swimming Koi path 2 */}
                  <motion.g
                    animate={{
                      x: [0, -5, 7, 0],
                      y: [0, 2, -2, 0],
                      rotate: [0, -30, 30, 0]
                    }}
                    transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="origin-[215px_142px]"
                  >
                    <path d="M 224 143 Q 218 144, 212 141" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.9" />
                    <polygon points="212,141 208,139 210,143" fill="#fff" />
                  </motion.g>
                </g>
              )}

              {/* STAGE 7: Cherry blossom trees (Session >= 25) */}
              {hasCherryBlossom && (
                <g>
                  {/* Right side Tree */}
                  <path d="M 250 115 Q 252 85, 248 68" stroke="#121324" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 249 85 Q 262 72, 268 70" stroke="#121324" strokeWidth="2" strokeLinecap="round" fill="none" />
                  {/* Tree crown (adapted by season) */}
                  <motion.g
                    animate={{ y: [0, -2, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="origin-[250px_60px] drop-shadow-[0_0_8px_rgba(235,176,157,0.35)]"
                  >
                    <ellipse cx="248" cy="58" rx="20" ry="14" fill={getTreeCrownColor()} opacity="0.85" />
                    <ellipse cx="264" cy="62" rx="14" ry="11" fill={getTreeCrownColor()} opacity="0.8" />
                    <ellipse cx="236" cy="54" rx="12" ry="10" fill={getTreeCrownColor()} opacity="0.8" />
                  </motion.g>

                  {/* Left side Tree (Unlocked if density increases) */}
                  {isMagicalForest && (
                    <g>
                      <path d="M 80 90 Q 77 65, 82 52" stroke="#121324" strokeWidth="3" strokeLinecap="round" fill="none" />
                      <ellipse cx="80" cy="46" rx="15" ry="11" fill={getTreeCrownColor()} opacity="0.85" />
                    </g>
                  )}
                </g>
              )}

              {/* STAGE 12: Zen Forest Cabin built (Session >= 150) */}
              {hasCabin && (
                <g transform="translate(90, 72)">
                  {/* Cabin Base */}
                  <polygon points="0,20 18,12 36,20 18,28" fill="#a16207" />
                  {/* Cabin Walls */}
                  <polygon points="0,20 18,28 18,40 0,32" fill="#78350f" />
                  <polygon points="18,28 36,20 36,32 18,40" fill="#854d0e" />
                  {/* Cabin Roof */}
                  <polygon points="-4,18 18,6 40,18 18,24" fill="#1e293b" />
                  {/* Door */}
                  <polygon points="14,31 22,35 22,40 14,36" fill="#1e1e24" />
                </g>
              )}

              {/* STAGE 10: Stone Lanterns (Session >= 75) */}
              {hasLanterns && (
                <g>
                  {/* Lantern 1 */}
                  <line x1="265" y1="125" x2="265" y2="135" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="263" y="121" width="4" height="4" fill="#334155" rx="1" />
                  {lanternsGlow && (timeOfDay === "night" || timeOfDay === "sunset") && (
                    <circle cx="265" cy="123" r="8" fill="url(#lanternGlow)" className="pointer-events-none" />
                  )}

                  {/* Lantern 2 */}
                  <line x1="110" y1="135" x2="110" y2="145" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="108" y="131" width="4" height="4" fill="#334155" rx="1" />
                  {lanternsGlow && (timeOfDay === "night" || timeOfDay === "sunset") && (
                    <circle cx="110" cy="133" r="8" fill="url(#lanternGlow)" className="pointer-events-none" />
                  )}
                </g>
              )}

              {/* STAGE 11: Friendly Fox appears (Session >= 100) */}
              {hasFox && (
                <g 
                  transform="translate(145, 142) scale(0.85)" 
                  className="cursor-pointer"
                  onClick={() => handleAnimalClick(145, 142)}
                >
                  {/* Fox Body */}
                  <ellipse cx="6" cy="10" rx="5" ry="4" fill="#ea580c" />
                  {/* Tail */}
                  <path d="M 10 12 Q 15 15, 13 8 C 10 7, 8 10, 10 12" fill="#ea580c" />
                  <circle cx="12" cy="8" r="1.5" fill="#fff" />
                  {/* Head */}
                  <polygon points="2,6 8,6 5,11" fill="#ea580c" />
                  <polygon points="1,2 3,6 1,6" fill="#ea580c" /> {/* Left ear */}
                  <polygon points="9,2 7,6 9,6" fill="#ea580c" /> {/* Right ear */}
                  {/* Face white patches */}
                  <polygon points="2,6 5,6 3.5,8" fill="#fff" />
                  <polygon points="8,6 5,6 6.5,8" fill="#fff" />
                  <circle cx="5" cy="10" r="1" fill="#121324" />
                </g>
              )}

              {/* STAGE 4: Butterflies arriving (Session >= 8) */}
              {hasButterflies && (
                <g>
                  {/* Butterfly 1 */}
                  <motion.g
                    animate={{
                      x: [0, 15, -10, 0],
                      y: [0, -12, 6, 0]
                    }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="origin-[90px_110px]"
                  >
                    <polygon points="89,109 91,107 90,111" fill="#38bdf8" />
                    <polygon points="91,109 93,107 92,111" fill="#38bdf8" />
                  </motion.g>
                  {/* Butterfly 2 */}
                  <motion.g
                    animate={{
                      x: [0, -12, 10, 0],
                      y: [0, 8, -15, 0]
                    }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="origin-[240px_100px]"
                  >
                    <polygon points="239,99 241,97 240,101" fill="#38bdf8" />
                    <polygon points="241,99 243,97 242,101" fill="#38bdf8" />
                  </motion.g>
                </g>
              )}

              {/* Falling sakura petals or autumn leaves depending on season */}
              {hasCherryBlossom && (season === "spring" || season === "autumn") && (
                <g>
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <motion.path
                      key={idx}
                      d="M0 0 C1 1 2 2 1 3 C0 2 -1 1 0 0"
                      fill={season === "spring" ? "#ebb09d" : "#e07a5f"}
                      animate={{
                        y: [0, 80],
                        x: [0, -25],
                        rotate: [0, 180]
                      }}
                      transition={{
                        duration: 8 + idx * 2,
                        repeat: Infinity,
                        delay: idx * 2.5,
                        ease: "linear"
                      }}
                      className="origin-center"
                      style={{
                        transform: `translate(${200 + idx * 20}px, 40px)`
                      }}
                    />
                  ))}
                </g>
              )}

              {/* SURPRISE DISCOVERY: Rainbow overlay (morning/sunset only) */}
              {surpriseRainbow && (
                <path 
                  d="M 40 180 A 130 130 0 0 1 280 180" 
                  fill="none" 
                  stroke="rgba(244, 63, 94, 0.15)" 
                  strokeWidth="6" 
                  opacity="0.65"
                  className="pointer-events-none"
                />
              )}

              {/* Dynamic Day/Night Lighting Overlay */}
              <rect 
                width="320" 
                height="220" 
                fill={getLightingOverlay()} 
                className="pointer-events-none mix-blend-multiply" 
              />
            </svg>

            {/* Render Dropped Fish Food Pellets */}
            {fishFood.map(food => (
              <motion.div
                key={food.id}
                initial={{ scale: 0, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0 }}
                className="absolute w-1.5 h-1.5 rounded-full bg-amber-600 border border-amber-300 pointer-events-none"
                style={{ left: food.x * 2 - 3, top: food.y * 2 - 3 }}
              />
            ))}

            {/* Render Rising Petting Hearts */}
            {hearts.map(heart => (
              <motion.div
                key={heart.id}
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 0.9, y: -45, scale: 1.2 }}
                exit={{ opacity: 0 }}
                className="absolute pointer-events-none text-red-500"
                style={{ left: heart.x * 2 - 8, top: heart.y * 2 - 30 }}
              >
                <Heart className="w-4 h-4 fill-current text-rose-500" />
              </motion.div>
            ))}

          </motion.div>
        </div>
      </div>

      {/* RIGHT COLUMN: Visual Progress & Achievements Log (35% width) */}
      <div className="w-full lg:w-[35%] flex flex-col gap-6 text-left">
        
        {/* Achievements Log */}
        <div className="glass-premium rounded-[2.5rem] p-6 shadow-xl border border-white/10 flex flex-col justify-between min-h-[460px] md:min-h-[520px]">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-widest font-extrabold">Discoveries Log</span>
            </div>
            <h3 className="text-xl font-bold mt-1 text-foreground">Sanctuary Milestones</h3>
            <p className="text-xs text-muted-foreground/80 font-light mt-1 leading-relaxed">
              Streaks and numbers are hidden. Your sanctuary grows in detail as you complete mindfulness exercises.
            </p>
          </div>

          {/* List of discoveries */}
          <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto pr-1 my-5 max-h-[300px] scrollbar-thin">
            {achievements.map((item, idx) => (
              <div 
                key={idx} 
                className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all text-xs ${
                  item.unlocked 
                    ? "bg-white/5 border-white/10 text-foreground font-semibold" 
                    : "bg-black/25 border-white/5 text-muted-foreground/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${item.unlocked ? "opacity-100" : "opacity-25 grayscale"}`}>{item.icon}</span>
                  <span className="truncate max-w-[150px]">{item.name}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  item.unlocked 
                    ? "bg-accent/20 text-accent" 
                    : "bg-white/5 text-muted-foreground/30"
                }`}>
                  {item.unlocked ? "Restored" : `Requires ${item.req} sessions`}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-4 flex justify-between items-center text-xs text-muted-foreground/60">
            <span>Total Completed Sessions:</span>
            <span className="text-sm font-extrabold text-accent">{sessionsCompleted}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
