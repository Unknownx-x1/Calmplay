import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout, Volume2, ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface CozyRoomProps {
  onExit: () => void;
}

type Ambience = "rain" | "forest" | "cafe" | "ocean";

interface Task {
  id: string;
  label: string;
  icon: string;
  done: boolean;
}

export function CozyRoom({ onExit }: CozyRoomProps) {
  const { completeSession } = useAuth();
  
  // Game Quest states
  const [fireplaceStoked, setFireplaceStoked] = useState(false);
  const [candleLit, setCandleLit] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [teaPoured, setTeaPoured] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [catHappy, setCatHappy] = useState(false);
  const [plantsWatered, setPlantsWatered] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Curtains, books, and plants states & helpers
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [booksPlaced, setBooksPlaced] = useState<boolean[]>([false, false, false]);
  const [plantsPlaced, setPlantsPlaced] = useState<boolean[]>([false, false]);

  const handlePlaceBook = (index: number) => {
    setBooksPlaced((prev) => {
      const copy = [...prev];
      copy[index] = true;
      return copy;
    });
  };

  const handlePlacePlant = (index: number) => {
    setPlantsPlaced((prev) => {
      const copy = [...prev];
      copy[index] = true;
      return copy;
    });
  };

  const allBooksPlaced = booksPlaced.every(Boolean);
  const allPlantsPlaced = plantsPlaced.every(Boolean);

  // Parallax translation states
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Soundscape state
  const [ambience, setAmbience] = useState<Ambience>("rain");
  
  // Web Audio Context reference
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const oscIntervalRef = useRef<number | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const waveOscRef = useRef<OscillatorNode | null>(null);

  // Tasks Checklist Config
  const tasks: Task[] = [
    { id: "fireplace", label: "Stoke Fireplace", icon: "🔥", done: fireplaceStoked },
    { id: "candle", label: "Light Wax Candle", icon: "🕯", done: candleLit },
    { id: "music", label: "Spin Lofi Record", icon: "🎵", done: musicPlaying },
    { id: "tea", label: "Pour Hot Tea", icon: "🍵", done: teaPoured },
    { id: "lamp", label: "Turn On Floor Lamp", icon: "💡", done: lampOn },
    { id: "cat", label: "Pet Armchair Cat", icon: "🐈", done: catHappy },
    { id: "plants", label: "Water Hanging Ivy", icon: "🌿", done: plantsWatered },
  ];

  const completedCount = tasks.filter((t) => t.done).length;
  const allCompleted = tasks.every((t) => t.done);

  useEffect(() => {
    if (allCompleted && !completed) {
      setCompleted(true);
      completeSession();
    }
  }, [allCompleted, completed]);

  // Mouse move handler for Parallax
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Web Audio Synth Player
  const startAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const mainVolume = ctx.createGain();
      mainVolume.gain.value = 0.8;
      mainVolume.connect(ctx.destination);

      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.value = 1000;
      noiseFilter.Q.value = 0.5;

      const rainGain = ctx.createGain();
      rainGain.gain.value = ambience === "rain" ? 0.05 : 0;
      gainNodesRef.current.rain = rainGain;

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(rainGain);
      rainGain.connect(mainVolume);
      noiseSource.start();
      noiseSourceRef.current = noiseSource;

      const oceanGain = ctx.createGain();
      oceanGain.gain.value = ambience === "ocean" ? 0.02 : 0;
      gainNodesRef.current.ocean = oceanGain;

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(oceanGain);
      oceanGain.connect(mainVolume);

      const playSynthNote = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lpf = ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.value = freq;

        lpf.type = "lowpass";
        lpf.frequency.value = 400;

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.04, start + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.2);

        osc.connect(gain);
        gain.connect(lpf);
        lpf.connect(mainVolume);

        osc.start(start);
        osc.stop(start + dur);
      };

      const chords = {
        rain: [174.61, 220.00, 261.63, 329.63], // Fmaj7
        forest: [146.83, 196.00, 246.94, 293.66], // Gmaj7
        cafe: [130.81, 164.81, 196.00, 246.94], // Cmaj7
        ocean: [164.81, 220.00, 261.63, 329.63], // Am7
      };

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "suspended") return;
        const now = ctx.currentTime;
        const currentChord = chords[ambience];
        currentChord.forEach((freq) => {
          playSynthNote(freq, now, 3.8);
        });
      };

      tick();
      oscIntervalRef.current = window.setInterval(tick, 4000);
    } catch (e) {
      console.error("Audio Context setup failed", e);
    }
  };

  const stopAudioEngine = () => {
    if (oscIntervalRef.current) {
      clearInterval(oscIntervalRef.current);
      oscIntervalRef.current = null;
    }
    if (noiseSourceRef.current) {
      try { noiseSourceRef.current.stop(); } catch {}
      noiseSourceRef.current = null;
    }
    if (waveOscRef.current) {
      try { waveOscRef.current.stop(); } catch {}
      waveOscRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    gainNodesRef.current = {};
  };

  useEffect(() => {
    if (musicPlaying) {
      startAudioEngine();
    } else {
      stopAudioEngine();
    }
    return () => stopAudioEngine();
  }, [musicPlaying, ambience]);

  const handleAmbienceChange = (newAmbience: Ambience) => {
    setAmbience(newAmbience);
  };

  return (
    <div 
      className="relative min-h-[580px] w-full overflow-hidden rounded-[2.5rem] bg-[#070814] border border-white/5 flex flex-col lg:flex-row shadow-2xl z-10"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      
      {/* LEFT: Game Room Visual Board (Fills more screen space) */}
      <div className="flex-1 min-h-[480px] relative flex items-center justify-center overflow-hidden p-4">
        
        {/* Parallax translation wrapper */}
        <motion.div
          animate={{
            x: mousePos.x * 8,
            y: mousePos.y * 8,
          }}
          transition={{ type: "spring", stiffness: 90, damping: 25 }}
          className="w-full max-w-4xl h-[480px] relative select-none flex items-center justify-center"
        >
          {/* COZY ROOM SVG - Cropped ViewBox to zoom in on elements */}
          <svg 
            viewBox="30 40 740 400" 
            className="w-full h-full overflow-visible drop-shadow-[0_24px_50px_rgba(0,0,0,0.65)]"
          >
            <defs>
              <linearGradient id="back-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#18152c" />
                <stop offset="100%" stopColor="#080612" />
              </linearGradient>
              
              <linearGradient id="wood-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3d2c20" />
                <stop offset="100%" stopColor="#251a13" />
              </linearGradient>
              
              <pattern id="brick-pattern" width="20" height="12" patternUnits="userSpaceOnUse">
                <rect width="20" height="12" fill="none" stroke="#1d120d" strokeWidth="0.8" />
                <line x1="10" y1="0" x2="10" y2="12" stroke="#1d120d" strokeWidth="0.8" />
              </pattern>

              <pattern id="floor-plank-pattern" width="800" height="16" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="800" y2="0" stroke="#1c110b" strokeWidth="1" />
                <line x1="200" y1="0" x2="200" y2="16" stroke="#1c110b" strokeWidth="0.5" opacity="0.3" />
                <line x1="500" y1="0" x2="500" y2="16" stroke="#1c110b" strokeWidth="0.5" opacity="0.3" />
              </pattern>

              <radialGradient id="fire-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255, 140, 70, 0.4)" />
                <stop offset="60%" stopColor="rgba(255, 110, 40, 0.12)" />
                <stop offset="100%" stopColor="rgba(255, 110, 40, 0)" />
              </radialGradient>

              <linearGradient id="lamp-light-cone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255, 235, 150, 0.35)" />
                <stop offset="100%" stopColor="rgba(255, 235, 150, 0)" />
              </linearGradient>

              <filter id="cozy-bloom" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Back Wall */}
            <rect x="0" y="0" width="800" height="380" fill="url(#back-wall)" />

            {/* Wood Floor */}
            <rect x="0" y="380" width="800" height="100" fill="url(#wood-floor)" />
            <rect x="0" y="380" width="800" height="100" fill="url(#floor-plank-pattern)" opacity="0.4" />
            <rect x="0" y="380" width="800" height="8" fill="#1c110b" opacity="0.5" />

            {/* Brick Fireplace */}
            <g 
              className="cursor-pointer group"
              onClick={() => setFireplaceStoked(true)}
            >
              <rect x="40" y="100" width="120" height="280" fill="#5c362d" stroke="#1d120d" strokeWidth="1.5" />
              <rect x="40" y="100" width="120" height="280" fill="url(#brick-pattern)" opacity="0.35" />
              <rect x="30" y="90" width="140" height="10" fill="#42291d" stroke="#1c110b" strokeWidth="1.5" rx="1.5" />
              <path d="M 55 380 L 55 300 Q 100 275, 145 300 L 145 380 Z" fill="#09070f" stroke="#1d120d" strokeWidth="1.5" />
              <rect x="75" y="365" width="50" height="12" fill="#362217" rx="2" />
              <rect x="85" y="355" width="30" height="12" fill="#291a11" rx="2" />

              {fireplaceStoked ? (
                <>
                  <circle cx="100" cy="350" r="45" fill="url(#fire-glow)" opacity="0.85" style={{ mixBlendMode: "screen" }} />
                  <g filter="url(#cozy-bloom)">
                    <path d="M 75 370 C 70 340, 95 310, 100 300 C 105 310, 130 340, 125 370 Z" fill="#d9534f" />
                    <path d="M 85 370 C 80 348, 97 325, 100 315 C 103 325, 120 348, 115 370 Z" fill="#f0ad4e" className="animate-pulse" />
                    <path d="M 92 370 C 90 354, 98 335, 100 328 C 102 335, 110 354, 108 370 Z" fill="#f0de4e" />
                  </g>
                </>
              ) : (
                <circle cx="100" cy="365" r="3" fill="#d9534f" className="animate-pulse" />
              )}
            </g>

            {/* Vertical Bookshelf */}
            <g>
              <rect x="190" y="80" width="100" height="300" fill="#42291d" stroke="#1d120d" strokeWidth="1.5" />
              <rect x="190" y="160" width="100" height="8" fill="#2d1a11" />
              <rect x="190" y="240" width="100" height="8" fill="#2d1a11" />
              <rect x="190" y="320" width="100" height="8" fill="#2d1a11" />

              {booksPlaced[0] && (
                <>
                  <rect x="198" y="105" width="10" height="55" fill="#cbc3ff" stroke="#1d120d" strokeWidth="0.5" />
                  <rect x="210" y="110" width="12" height="50" fill="#ebb09d" stroke="#1d120d" strokeWidth="0.5" />
                </>
              )}
              {booksPlaced[1] && (
                <>
                  <rect x="224" y="98" width="14" height="62" fill="#98d9b1" stroke="#1d120d" strokeWidth="0.5" />
                  <g transform="translate(242, 118) rotate(15)">
                    <rect x="0" y="0" width="10" height="50" fill="#ffffff" stroke="#1d120d" strokeWidth="0.5" />
                  </g>
                </>
              )}
              {booksPlaced[2] && (
                <>
                  <rect x="198" y="185" width="12" height="55" fill="#ebb09d" />
                  <rect x="212" y="190" width="10" height="50" fill="#cbc3ff" />
                  <rect x="224" y="180" width="14" height="60" fill="#5c8a75" />
                  <rect x="240" y="195" width="10" height="45" fill="#fff" opacity="0.9" />
                </>
              )}
            </g>

            {/* Window, Curtains & Rain */}
            <g 
              className="cursor-pointer group"
              onClick={() => setCurtainsOpen(!curtainsOpen)}
            >
              <rect x="330" y="60" width="220" height="180" fill="#08070d" stroke="#1a142b" strokeWidth="3" />
              <rect x="340" y="70" width="200" height="160" fill={completed ? "#1a1a2b" : "#0a0b14"} />

              {curtainsOpen ? (
                <>
                  {!completed ? (
                    <g stroke="#9bb1d4" strokeWidth="1" opacity="0.55" className="animate-pulse">
                      <line x1="360" y1="80" x2="360" y2="120" />
                      <line x1="390" y1="140" x2="390" y2="180" />
                      <line x1="430" y1="95" x2="430" y2="135" />
                      <line x1="470" y1="150" x2="470" y2="190" />
                      <line x1="510" y1="85" x2="510" y2="125" />
                      <line x1="530" y1="130" x2="530" y2="170" />
                    </g>
                  ) : (
                    <g fill="#fff" opacity="0.85">
                      <circle cx="360" cy="90" r="1.5" className="animate-ping" style={{ animationDuration: "2.8s" }} />
                      <circle cx="410" cy="110" r="1" />
                      <circle cx="500" cy="95" r="1.5" />
                      <circle cx="460" cy="140" r="1" />
                      <path d="M 515 85 A 8 8 0 0 0 528 92 A 6 6 0 0 1 517 85 Z" fill="#ffffea" />
                    </g>
                  )}
                  <line x1="340" y1="70" x2="540" y2="230" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
                  <rect x="330" y="60" width="25" height="180" fill="#1c1d33" stroke="#08070d" strokeWidth="1" />
                  <rect x="525" y="60" width="25" height="180" fill="#1c1d33" stroke="#08070d" strokeWidth="1" />
                  <line x1="342" y1="60" x2="342" y2="240" stroke="#2c2d49" strokeWidth="1" />
                  <line x1="538" y1="60" x2="538" y2="240" stroke="#2c2d49" strokeWidth="1" />
                </>
              ) : (
                <g>
                  <rect x="330" y="60" width="220" height="180" fill="#1c1d33" stroke="#08070d" strokeWidth="2" />
                  <line x1="440" y1="60" x2="440" y2="240" stroke="#08070d" strokeWidth="2" />
                  <line x1="385" y1="60" x2="385" y2="240" stroke="#2c2d49" strokeWidth="1" opacity="0.6" />
                  <line x1="495" y1="60" x2="495" y2="240" stroke="#2c2d49" strokeWidth="1" opacity="0.6" />
                </g>
              )}
            </g>

            {/* Armchair & Sleeping Cat */}
            <g 
              className="cursor-pointer group"
              onClick={() => setCatHappy(true)}
            >
              <ellipse cx="660" cy="425" rx="70" ry="25" fill="#2d2942" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <ellipse cx="660" cy="425" rx="62" ry="21" fill="none" stroke="#ebb09d" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
              <rect x="610" y="300" width="100" height="110" fill="#8c2415" stroke="#450d06" strokeWidth="1.5" rx="8" />
              <rect x="615" y="350" width="90" height="35" fill="url(#chair-fabric)" stroke="#450d06" strokeWidth="1" rx="4" />
              <rect x="625" y="310" width="70" height="40" fill="#9e3020" rx="3" />
              <circle cx="645" cy="322" r="1.5" fill="#300703" />
              <circle cx="660" cy="322" r="1.5" fill="#300703" />
              <circle cx="675" cy="322" r="1.5" fill="#300703" />
              <path d="M 690 350 L 705 350 L 705 385 Q 698 390, 690 382 Z" fill="#ebb09d" opacity="0.9" stroke="#450d06" strokeWidth="0.5" />

              <g>
                <ellipse cx="660" cy="358" rx="14" ry="8" fill="#dcd7eb" stroke="#b0a8cc" strokeWidth="0.5" />
                <ellipse cx="660" cy="356" rx="10" ry="6" fill="#fcfcfc" />
                <circle cx="666" cy="352" r="3.5" fill="#fcfcfc" />
                <polygon points="663,348 665,350 663,351" fill="#fcfcfc" />
                <polygon points="667,348 669,350 667,351" fill="#fcfcfc" />
                
                <motion.path 
                  d="M 651 356 Q 645 358, 647 350" 
                  fill="none" 
                  stroke="#fcfcfc" 
                  strokeWidth="2.2" 
                  strokeLinecap="round"
                  animate={{ rotate: catHappy ? [0, 15, -15, 0] : [0, 4, -4, 0] }}
                  transition={{ duration: catHappy ? 1 : 3.5, repeat: Infinity }}
                  style={{ originX: "651px", originY: "356px" }}
                />

                {catHappy && (
                  <path 
                    d="M 666 342 C 664 340, 664 338, 666 336 C 668 338, 668 340, 666 342 Z" 
                    fill="#ebb09d" 
                    className="animate-bounce" 
                  />
                )}
              </g>
            </g>

            {/* Standing Floor Lamp */}
            <g 
              className="cursor-pointer group"
              onClick={() => setLampOn(!lampOn)}
            >
              <ellipse cx="740" cy="410" rx="8" ry="4" fill="#1b120d" />
              <line x1="740" y1="410" x2="740" y2="240" stroke="#cfa353" strokeWidth="2.5" />
              <path d="M 726 240 L 754 240 L 748 215 L 732 215 Z" fill="#eae6f7" stroke="#cfa353" strokeWidth="1" />

              {lampOn && (
                <>
                  <polygon 
                    points="740,240 650,430 790,430" 
                    fill="url(#lamp-light-cone)" 
                    opacity="0.8" 
                    style={{ mixBlendMode: "screen" }}
                  />
                  <path d="M 726 240 L 754 240 L 748 215 L 732 215 Z" fill="#ffe066" filter="url(#cozy-bloom)" opacity="0.3" />
                </>
              )}
            </g>

            {/* Wooden Coffee Table */}
            <g>
              <line x1="430" y1="390" x2="430" y2="425" stroke="#1d1410" strokeWidth="3" />
              <line x1="510" y1="390" x2="510" y2="425" stroke="#1d1410" strokeWidth="3" />
              <rect x="400" y="380" width="140" height="14" fill="#523927" stroke="#251a13" strokeWidth="1.5" rx="2" />
              <line x1="400" y1="387" x2="540" y2="387" stroke="#332216" strokeWidth="1" opacity="0.4" />
            </g>

            {/* HIGH DETAIL RECORD PLAYER */}
            <g 
              className="cursor-pointer group"
              onClick={() => setMusicPlaying(!musicPlaying)}
            >
              <rect x="412" y="358" width="46" height="22" fill="#4d3022" stroke="#1d120d" strokeWidth="1.2" rx="2" />
              <rect x="412" y="358" width="46" height="4" fill="#694534" />
              <ellipse 
                cx="435" 
                cy="364" 
                rx="16" 
                ry="7.5" 
                fill="#18181a" 
                className={musicPlaying ? "animate-pulse" : ""} 
              />
              <ellipse cx="435" cy="364" rx="12" ry="5.5" fill="none" stroke="#2c2d30" strokeWidth="0.5" />
              <ellipse cx="435" cy="364" rx="8" ry="3.5" fill="none" stroke="#2c2d30" strokeWidth="0.5" />
              <ellipse cx="435" cy="364" rx="4.5" ry="2" fill="#d9534f" />
              <circle cx="435" cy="364" r="0.8" fill="#fff" />
              <path d="M 452 368 L 452 355 L 439 358" fill="none" stroke="#b0b5bc" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="418" cy="374" r="2" fill="#cfa353" />

              {musicPlaying && (
                <path d="M 436 348 Q 430 338, 438 332" fill="none" stroke="#cbc3ff" strokeWidth="1" className="animate-float" />
              )}
            </g>

            {/* HIGH DETAIL TEA CUP */}
            <g 
              className="cursor-pointer group"
              onClick={() => setTeaPoured(true)}
            >
              <path d="M 470 354 L 486 354 L 484 376 C 484 379, 472 379, 472 376 Z" fill="#98d9b1" stroke="#5c8a75" strokeWidth="1.2" />
              <path d="M 485 358 Q 492 364, 485 370" fill="none" stroke="#5c8a75" strokeWidth="1.8" strokeLinecap="round" />
              <ellipse cx="478" cy="355" rx="6.5" ry="1.5" fill="#3d2c20" opacity="0.8" />
              <path d="M 475 355 L 468 364" fill="none" stroke="#eee" strokeWidth="0.8" />
              <rect x="465" y="364" width="4.5" height="6" fill="#d9534f" rx="0.5" transform="rotate(-10)" />

              {teaPoured && (
                <g opacity="0.75" className="animate-float">
                  <path d="M 478 348 Q 474 340, 481 332 T 478 318" fill="none" stroke="#ffffff" strokeWidth="1.2" />
                  <path d="M 482 346 Q 485 338, 479 330" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.5" />
                </g>
              )}
            </g>

            {/* DETAILED CANDLE */}
            <g 
              className="cursor-pointer group"
              onClick={() => setCandleLit(!candleLit)}
            >
              <ellipse cx="512" cy="380" rx="9" ry="4" fill="#251a13" />
              <rect x="506" y="356" width="12" height="24" fill="#fdfcf7" stroke="#e6e2cc" strokeWidth="0.5" rx="0.5" />
              <line x1="512" y1="356" x2="512" y2="351" stroke="#333" strokeWidth="1" />
              
              {candleLit && (
                <circle cx="512" cy="346" r="3.5" fill="#f0ad4e" className="animate-ping" style={{ animationDuration: "1.2s" }} />
              )}
            </g>

            {/* Hanging Ceiling Ivy Plants */}
            <g 
              className="cursor-pointer group"
              onClick={() => setPlantsWatered(true)}
            >
              <line x1="330" y1="0" x2="330" y2="80" stroke="rgba(255,255,255,0.15)" strokeWidth="0.75" />
              <ellipse cx="330" cy="80" rx="10" ry="5" fill="#362217" />
              <path 
                d="M 330 82 Q 320 115, 335 135 Q 345 115, 330 82" 
                fill="#5c8a75" 
                className="animate-breathe" 
                style={{ scale: plantsWatered ? 1.3 : 1.0, transformOrigin: "330px 82px" }}
              />
              <circle cx="335" cy="105" r="3.5" fill="#98d9b1" />
              <circle cx="325" cy="95" r="2.5" fill="#98d9b1" />

              <line x1="580" y1="0" x2="580" y2="50" stroke="rgba(255,255,255,0.15)" strokeWidth="0.75" />
              <ellipse cx="580" cy="50" rx="8" ry="4" fill="#362217" />
              <path 
                d="M 580 52 Q 590 85, 572 105" 
                fill="#5c8a75" 
                style={{ scale: plantsWatered ? 1.25 : 1.0, transformOrigin: "580px 52px" }}
              />
              <circle cx="575" cy="85" r="3.5" fill="#98d9b1" />
            </g>

            {/* Indoor Pot Plant */}
            <g>
              <rect x="735" y="375" width="22" height="20" fill="#8c583e" stroke="#302018" strokeWidth="1" rx="2" />
              <path d="M 746 375 Q 720 345, 746 325 Q 772 345, 746 375" fill="#2d6e4b" />
              <circle cx="738" cy="350" r="1.5" fill="#03040a" opacity="0.35" />
            </g>

            {/* FAIRY LIGHTS STRING */}
            {(completed || lampOn) && (
              <g filter="url(#cozy-bloom)">
                <path 
                  d="M 40 100 Q 220 70, 440 90 T 760 120" 
                  fill="none" 
                  stroke="#ffeb96" 
                  strokeWidth="1.5" 
                  strokeDasharray="4 14"
                  opacity="0.95"
                  className="animate-pulse"
                />
              </g>
            )}

            {/* UNPLACED ITEMS FRONT STACK */}
            {!allBooksPlaced && (
              <g 
                className="cursor-pointer group"
                onClick={() => {
                  const idx = booksPlaced.indexOf(false);
                  if (idx !== -1) handlePlaceBook(idx);
                }}
              >
                <ellipse cx="140" cy="435" rx="18" ry="6" fill="rgba(10, 8, 15, 0.45)" />
                <rect x="126" y="420" width="28" height="8" fill="#a44c3c" rx="1.5" />
                <rect x="129" y="414" width="24" height="7" fill="#98d9b1" rx="1.5" />
              </g>
            )}

            {!allPlantsPlaced && (
              <g 
                className="cursor-pointer group"
                onClick={() => {
                  const idx = plantsPlaced.indexOf(false);
                  if (idx !== -1) handlePlacePlant(idx);
                }}
              >
                <ellipse cx="490" cy="435" rx="14" ry="5" fill="rgba(10, 8, 15, 0.45)" />
                <rect x="480" y="422" width="20" height="15" fill="#ebb09d" stroke="#362217" strokeWidth="1" rx="1" />
              </g>
            )}
          </svg>

          {/* Spores/Dust */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
            <div className="absolute top-[25%] left-[15%] w-1.5 h-1.5 bg-[#cbc3ff]/45 rounded-full blur-[1px] animate-float" />
            <div className="absolute top-[42%] right-[20%] w-2 h-2 bg-accent/30 rounded-full blur-[1.5px] animate-float-delayed" />
            <div className="absolute bottom-[30%] left-[35%] w-1.5 h-1.5 bg-[#ebb09d]/35 rounded-full blur-[1px] animate-float" />
          </div>
        </motion.div>

      </div>

      {/* RIGHT SIDEBAR: FLOATING GLASS CHECKLIST PANEL (Narrower & shorter padding) */}
      <aside className="w-full lg:w-64 bg-black/10 backdrop-blur-xl border-t lg:border-t-0 lg:border-l border-white/5 p-5 flex flex-col justify-between z-20 shrink-0 relative">
        <div className="flex flex-col gap-5 mt-1">
          <div>
            <span className="text-[8px] uppercase tracking-widest text-[#ebb09d] font-bold">Therapeutic Space</span>
            <h3 className="text-base font-bold tracking-tight text-foreground mt-0.5">Cozy Sanctuary</h3>
            <p className="text-[10px] font-light text-muted-foreground/80 mt-0.5 leading-normal">
              Organizing visual clusters declutters your thoughts. Complete the list to sprout garden rewards.
            </p>
          </div>

          {/* Checklist task lines - Compact height & gaps */}
          <div className="flex flex-col gap-1.5">
            {tasks.map((task) => (
              <div 
                key={task.id}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border transition-all duration-300 ${
                  task.done
                    ? "bg-accent/10 border-accent/20 text-accent shadow-sm"
                    : "bg-white/3 border-white/5 text-muted-foreground/60"
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  task.done ? "bg-accent border-accent text-black" : "border-white/20"
                }`}>
                  {task.done && <Check className="w-2.5 h-2.5 stroke-[3.5]" />}
                </div>
                <span className="text-[11px] font-semibold tracking-wide">{task.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ambience selector in sidebar bottom - Compact layout */}
        <div className="flex flex-col gap-2.5 pt-5 border-t border-white/5 mt-5">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold flex items-center gap-1.5">
            <Volume2 className="w-3 h-3" /> Ambience Soundscape
          </span>
          <div className="grid grid-cols-2 gap-1">
            {(["rain", "forest", "cafe", "ocean"] as const).map((sound) => {
              const isActive = ambience === sound;
              return (
                <button
                  key={sound}
                  onClick={() => {
                    handleAmbienceChange(sound);
                    if (!musicPlaying) setMusicPlaying(true);
                  }}
                  className={`py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all text-center border ${
                    isActive && musicPlaying
                      ? "bg-primary border-primary text-primary-foreground shadow-sm"
                      : "bg-white/3 border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  {sound}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              stopAudioEngine();
              onExit();
            }}
            className="w-full py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-[11px] text-center font-bold mt-2"
          >
            Exit Game Session
          </button>
        </div>
      </aside>

      {/* SUCCESS OVERLAY */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 z-40"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="max-w-xs flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shadow-[0_0_25px_rgba(152,217,177,0.25)]">
                <Sprout className="w-8 h-8 animate-pulse" />
              </div>
              <h4 className="text-2xl font-bold text-[#98d9b1] tracking-wide mt-2">Space Harmonized</h4>
              <p className="text-xs font-light text-muted-foreground/80 leading-relaxed mt-1">
                Your cozy sanctuary is fully organized. The rain has softened, revealing stars. A new sprout has bloomed in your garden dashboard.
              </p>
              
              <button
                onClick={() => {
                  stopAudioEngine();
                  onExit();
                }}
                className="mt-6 w-full py-3 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                Return to Garden
                <ArrowRight className="w-3.5 h-3.5 ml-2 inline" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
