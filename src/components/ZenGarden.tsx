import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft, RotateCcw, Sprout } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface ZenGardenProps {
  onExit: () => void;
}

type Tool = "rake" | "stone" | "moss" | "lantern";
type Ambience = "temple" | "forest" | "rain";

interface GardenDecor {
  x: number;
  y: number;
  type: "stone" | "moss" | "lantern";
  size: number;
  rotation: number;
}

interface BloomSprout {
  x: number;
  y: number;
  color: string;
  scale: number;
  phase: number;
}

export function ZenGarden({ onExit }: ZenGardenProps) {
  const { completeSession } = useAuth();

  // Active garden tools
  const [activeTool, setActiveTool] = useState<Tool>("rake");
  const [ambience, setAmbience] = useState<Ambience>("temple");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [rakedDistance, setRakedDistance] = useState(0);

  // References for Canvas
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rakeCanvasRef = useRef<HTMLCanvasElement | null>(null); // persistent offscreen stroke layer
  
  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gravelGainRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const oscIntervalRef = useRef<number | null>(null);

  // Simulation Entities
  const decorsRef = useRef<GardenDecor[]>([
    { x: 220, y: 180, type: "stone", size: 38, rotation: 0.3 },
    { x: 580, y: 320, type: "stone", size: 44, rotation: -0.6 },
    { x: 180, y: 340, type: "moss", size: 50, rotation: 1.2 },
    { x: 620, y: 140, type: "lantern", size: 28, rotation: 0 },
  ]);

  const sproutsRef = useRef<BloomSprout[]>([]);
  const isRakingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  // Initialize Canvas textures and clear layers
  useEffect(() => {
    const rakeCanvas = document.createElement("canvas");
    rakeCanvas.width = 800;
    rakeCanvas.height = 500;
    rakeCanvasRef.current = rakeCanvas;

    const rCtx = rakeCanvas.getContext("2d");
    if (rCtx) {
      rCtx.fillStyle = "rgba(0,0,0,0)";
      rCtx.clearRect(0, 0, 800, 500);
    }
  }, []);

  // Main 60fps Loop
  useEffect(() => {
    let animationId: number;
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = canvas.parentElement?.clientHeight || 500;
      
      // Sync offscreen layer size if needed
      const rakeCanvas = rakeCanvasRef.current;
      if (rakeCanvas && (rakeCanvas.width !== canvas.width || rakeCanvas.height !== canvas.height)) {
        const temp = document.createElement("canvas");
        temp.width = rakeCanvas.width;
        temp.height = rakeCanvas.height;
        const tCtx = temp.getContext("2d");
        if (tCtx) tCtx.drawImage(rakeCanvas, 0, 0);

        rakeCanvas.width = canvas.width;
        rakeCanvas.height = canvas.height;
        const rCtx = rakeCanvas.getContext("2d");
        if (rCtx) rCtx.drawImage(temp, 0, 0);
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const loop = () => {
      const width = canvas.width;
      const height = canvas.height;
      const time = Date.now() * 0.001;

      // 1. Draw Sand base frame background
      ctx.fillStyle = "#dfdbd5"; // Sand base gray-beige
      ctx.fillRect(0, 0, width, height);

      // Fine sand grain speckles (adds gorgeous textured feel)
      ctx.fillStyle = "rgba(0,0,0,0.015)";
      for (let i = 0; i < 400; i++) {
        const sx = (Math.sin(i * 99 + time) * 0.5 + 0.5) * width;
        const sy = (Math.cos(i * 33 + time) * 0.5 + 0.5) * height;
        ctx.fillRect(sx, sy, 1.2, 1.2);
      }

      // 2. Draw persistent Raked strokes layer
      const rakeCanvas = rakeCanvasRef.current;
      if (rakeCanvas) {
        ctx.drawImage(rakeCanvas, 0, 0);
      }

      // 3. Draw moss patches, stones, and lanterns
      const decors = decorsRef.current;
      decors.forEach((dec) => {
        const x = dec.x * (width / 800);
        const y = dec.y * (height / 500);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(dec.rotation);

        if (dec.type === "stone") {
          // Shadow indent in sand
          ctx.beginPath();
          ctx.ellipse(0, 4, dec.size, dec.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(10, 8, 15, 0.28)";
          ctx.fill();

          // River boulder
          const boulderGrad = ctx.createLinearGradient(-15, -15, 20, 20);
          boulderGrad.addColorStop(0, "#747385");
          boulderGrad.addColorStop(1, "#3c3b48");
          ctx.fillStyle = boulderGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, dec.size - 2, dec.size * 0.52 - 1, 0, 0, Math.PI * 2);
          ctx.fill();

          // Highlight
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.beginPath();
          ctx.ellipse(-10, -5, dec.size * 0.4, dec.size * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
        } 
        else if (dec.type === "moss") {
          // Moss soft green border
          ctx.beginPath();
          ctx.ellipse(0, 0, dec.size, dec.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(92, 138, 117, 0.4)";
          ctx.fill();

          // Core moss patch
          ctx.beginPath();
          ctx.ellipse(0, 0, dec.size - 6, dec.size * 0.6 - 4, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#2c6e4b";
          ctx.fill();

          // Speckles
          ctx.fillStyle = "#98d9b1";
          ctx.fillRect(-8, -4, 2, 2);
          ctx.fillRect(10, 5, 2.5, 2.5);
          ctx.fillRect(-15, 8, 2, 2);
        } 
        else if (dec.type === "lantern") {
          // Floating paper lantern shadow
          ctx.beginPath();
          ctx.arc(0, 4, dec.size, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(10, 8, 15, 0.25)";
          ctx.fill();

          // Lantern base
          ctx.fillStyle = "#251a13";
          ctx.fillRect(-dec.size * 0.6, -dec.size * 0.8, dec.size * 1.2, dec.size * 1.6);

          // Glowing screen
          const glowRadius = dec.size * (1.1 + Math.sin(time * 3) * 0.1);
          const screenGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, glowRadius);
          screenGrad.addColorStop(0, "#ffffff");
          screenGrad.addColorStop(0.3, "#ffea80");
          screenGrad.addColorStop(1, "rgba(243, 156, 18, 0)");

          ctx.fillStyle = screenGrad;
          ctx.beginPath();
          ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // 4. DRAW BLOOMING SPROUTS
      const sprouts = sproutsRef.current;
      sprouts.forEach((spr) => {
        if (spr.scale < 1) spr.scale += 0.04;
        
        const sprX = spr.x * (width / 800);
        const sprY = spr.y * (height / 500);

        ctx.save();
        ctx.translate(sprX, sprY);
        ctx.scale(spr.scale, spr.scale);

        // Green leaf sprouts
        ctx.fillStyle = spr.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, 5, 2.5, -Math.PI / 4, 0, Math.PI * 2);
        ctx.ellipse(3, -2, 5, 2.5, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      });

      // 5. DRAW DRIFTING CHERRY BLOSSOMS
      ctx.fillStyle = "rgba(255, 176, 157, 0.55)";
      for (let i = 0; i < 6; i++) {
        const px = (Math.sin(i * 12 + time * 0.4) * 0.5 + 0.5) * width;
        const py = ((i * 80 + time * 12) % height);
        ctx.beginPath();
        ctx.ellipse(px, py, 5, 2.8, Math.sin(time + i), 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. FRAME HIGHLIGHT VIGNETTE
      const vignette = ctx.createRadialGradient(width/2, height/2, width/3, width/2, height/2, width/1.3);
      vignette.addColorStop(0, "rgba(255, 255, 255, 0.06)");
      vignette.addColorStop(1, "rgba(5, 4, 12, 0.24)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Loop
      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [ambience]);

  // Click handler to place items
  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    if (activeTool === "rake") return;
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (800 / canvas.width);
    const clickY = (e.clientY - rect.top) * (500 / canvas.height);

    decorsRef.current.push({
      x: clickX,
      y: clickY,
      type: activeTool as "stone" | "moss" | "lantern",
      size: activeTool === "stone" ? Math.random() * 8 + 32 : activeTool === "moss" ? Math.random() * 12 + 42 : 26,
      rotation: Math.random() * Math.PI,
    });

    // Play chime on placement
    if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
      playChordNote(440, audioCtxRef.current.currentTime, 1.4);
    }
  };

  // Mouse move handler (draw rakes and modulate audio)
  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = mainCanvasRef.current;
    const rakeCanvas = rakeCanvasRef.current;
    if (!canvas || !rakeCanvas) return;
    const rect = canvas.getBoundingClientRect();
    const currX = (e.clientX - rect.left) * (800 / canvas.width);
    const currY = (e.clientY - rect.top) * (500 / canvas.height);

    if (activeTool === "rake" && isRakingRef.current) {
      const rCtx = rakeCanvas.getContext("2d");
      if (rCtx) {
        // Draw 3 Parallel grooves with 3D Emboss shading (dark + light highlight offset)
        const tines = [-8, 0, 8];
        
        tines.forEach((offset) => {
          // Draw dark indentation shadow
          rCtx.strokeStyle = "rgba(50, 45, 40, 0.11)";
          rCtx.lineWidth = 3.0;
          rCtx.beginPath();
          rCtx.moveTo(lastMouseRef.current.x, lastMouseRef.current.y + offset);
          rCtx.lineTo(currX, currY + offset);
          rCtx.stroke();

          // Draw light highlight directly next to it (creates drop shadow depth)
          rCtx.strokeStyle = "rgba(255, 255, 255, 0.28)";
          rCtx.lineWidth = 1.2;
          rCtx.beginPath();
          rCtx.moveTo(lastMouseRef.current.x + 1.2, lastMouseRef.current.y + offset + 1.2);
          rCtx.lineTo(currX + 1.2, currY + offset + 1.2);
          rCtx.stroke();
        });

        // Trigger sprouts along raked lines
        if (Math.random() < 0.08) {
          sproutsRef.current.push({
            x: currX + (Math.random() * 10 - 5),
            y: currY + (Math.random() * 10 - 5),
            color: Math.random() < 0.5 ? "#2c6e4b" : "#5c8a75",
            scale: 0,
            phase: Math.random() * Math.PI,
          });
          setRakedDistance((prev) => prev + 1);
        }
      }

      // Modulate gravel rustle volume based on drag speed
      const dx = currX - lastMouseRef.current.x;
      const dy = currY - lastMouseRef.current.y;
      const speed = Math.hypot(dx, dy);
      if (gravelGainRef.current && audioCtxRef.current) {
        const targetVol = Math.min(0.28, speed * 0.038);
        gravelGainRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.1);
      }
    }

    lastMouseRef.current.x = currX;
    lastMouseRef.current.y = currY;
  };

  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    if (activeTool !== "rake") return;
    isRakingRef.current = true;
    const canvas = mainCanvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      lastMouseRef.current.x = (e.clientX - rect.left) * (800 / canvas.width);
      lastMouseRef.current.y = (e.clientY - rect.top) * (500 / canvas.height);
    }
  };

  const handleMouseUp = () => {
    isRakingRef.current = false;
    // Fade out gravel noise when dragging stops
    if (gravelGainRef.current && audioCtxRef.current) {
      gravelGainRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.2);
    }
  };

  // Clear sand drawing layer
  const handleClearSand = () => {
    const rakeCanvas = rakeCanvasRef.current;
    if (rakeCanvas) {
      const rCtx = rakeCanvas.getContext("2d");
      if (rCtx) {
        rCtx.clearRect(0, 0, rakeCanvas.width, rakeCanvas.height);
      }
    }
    sproutsRef.current = [];
    setRakedDistance(0);

    // Play sweeps chime note
    if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
      playChordNote(293.66, audioCtxRef.current.currentTime, 1.8);
    }
  };

  // Chime Synthesizer
  const playChordNote = (freq: number, start: number, dur: number) => {
    if (!audioCtxRef.current) return;
    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.04, start + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.1);
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start(start);
      osc.stop(start + dur);
    } catch {}
  };

  // Procedural Soundscapes
  const startAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const mainVolume = ctx.createGain();
      mainVolume.gain.value = 0.75;
      mainVolume.connect(ctx.destination);

      // 1. Gravel Rustling white noise generator
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 350; // low frequency crunch
      filter.Q.value = 0.45;

      const gravelGain = ctx.createGain();
      gravelGain.gain.value = 0.0001; // silent until drag starts
      gravelGainRef.current = gravelGain;

      noise.connect(filter);
      filter.connect(gravelGain);
      gravelGain.connect(mainVolume);
      noise.start();
      noiseSourceRef.current = noise;

      // 2. Meditative backing drone loops (Fmaj7 swells)
      const playDrone = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.02, start + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.2);
        osc.connect(gain);
        gain.connect(mainVolume);
        osc.start(start);
        osc.stop(start + dur);
      };

      const chords = {
        rain: [130.81, 164.81, 196.00, 246.94], // Cmaj7
        forest: [146.83, 196.00, 246.94, 293.66], // Gmaj7
        temple: [174.61, 220.00, 261.63, 329.63], // Fmaj7
      };

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "suspended") return;
        const now = ctx.currentTime;
        const currentChord = chords[ambience];
        currentChord.forEach((freq, idx) => {
          playDrone(freq, now + idx * 0.15, 4.8);
        });
      };

      tick();
      oscIntervalRef.current = window.setInterval(tick, 6000);
      setAudioPlaying(true);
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
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    gravelGainRef.current = null;
    setAudioPlaying(false);
  };

  const handleToggleAudio = () => {
    if (audioPlaying) {
      stopAudioEngine();
    } else {
      startAudioEngine();
    }
  };

  const handleExit = () => {
    stopAudioEngine();
    if (rakedDistance > 10) {
      completeSession();
    }
    onExit();
  };

  return (
    <div className="relative w-full h-[620px] rounded-[2.5rem] bg-[#070815] border border-white/5 overflow-hidden flex flex-col justify-between shadow-2xl z-10 select-none">
      
      {/* 1. Header Navigation HUD */}
      <header className="absolute inset-x-0 top-0 p-6 flex justify-between items-center z-30 pointer-events-none">
        
        {/* Back button */}
        <button
          onClick={handleExit}
          className="pointer-events-auto rounded-full w-10 h-10 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-foreground flex items-center justify-center transition-all shadow-md cursor-pointer"
          title="Return to Garden"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Ambient Controls */}
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            onClick={handleToggleAudio}
            className={`p-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              audioPlaying 
                ? "bg-accent/20 text-accent border border-accent/20 shadow-[0_0_12px_rgba(152,217,177,0.2)]" 
                : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground"
            }`}
            title="Toggle Zen Drone Chimes"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleClearSand}
            className="bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground p-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
            title="Clear sand drawing"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </header>

      {/* 2. Interactive Sand Canvas */}
      <div className="flex-1 w-full relative">
        <canvas
          ref={mainCanvasRef}
          onClick={handleCanvasClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Board Instruction HUD (Fades out after 5s) */}
        <AnimatePresence>
          {rakedDistance === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.7, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-x-0 bottom-24 text-center pointer-events-none z-20"
            >
              <h2 className="text-xs font-light uppercase tracking-widest text-[#ebb09d]">
                Zen Sand Garden
              </h2>
              <p className="text-[10px] font-thin text-muted-foreground mt-1 px-4 leading-relaxed">
                Drag your cursor across the sand to rake calming concentric wave grooves. Listen to the gravel rustle and watch sprouts bloom.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* E. FLOATING INVENTORY & DECORATION CONTROL BAR (Bottom Center) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 w-full max-w-lg px-4 pointer-events-none">
        
        {/* Tooltip hint */}
        <span className="text-[10px] uppercase tracking-widest text-[#ebb09d]/75 font-semibold bg-black/40 backdrop-blur px-3 py-1 rounded-full shadow border border-white/5">
          {activeTool === "rake" && "🧹 Drag cursor to rake sand wave grooves"}
          {activeTool === "stone" && "🪨 Tap sand to place river stones"}
          {activeTool === "moss" && "🌿 Tap sand to place green moss patches"}
          {activeTool === "lantern" && "🏮 Tap sand to place glowing paper lanterns"}
        </span>

        {/* Toolbar panel */}
        <div className="glass-premium rounded-2xl p-1.5 flex items-center gap-1.5 shadow-xl pointer-events-auto w-full justify-between">
          <div className="flex items-center gap-1">
            {[
              { id: "rake", label: "Rake Sand", icon: "🧹" },
              { id: "stone", label: "+ Stone", icon: "🪨" },
              { id: "moss", label: "+ Moss", icon: "🌿" },
              { id: "lantern", label: "+ Lantern", icon: "🏮" },
            ].map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id as Tool)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTool === tool.id
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                <span>{tool.icon}</span>
                <span className="hidden sm:inline">{tool.label}</span>
              </button>
            ))}
          </div>

          <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />

          {/* Sound selector */}
          <div className="flex items-center gap-1">
            <select
              value={ambience}
              onChange={(e) => {
                setAmbience(e.target.value as Ambience);
                if (!audioPlaying) handleToggleAudio();
              }}
              className="bg-black/30 border border-white/10 rounded-xl px-2 py-1.5 text-[9px] uppercase font-bold tracking-wider text-foreground focus:outline-none focus:border-primary cursor-pointer max-w-[90px] sm:max-w-none"
            >
              <option value="temple">🌸 Zen Garden</option>
              <option value="rain">🌧 Rain shower</option>
              <option value="forest">🌲 Wind Chimes</option>
            </select>
          </div>

        </div>

      </div>

    </div>
  );
}
