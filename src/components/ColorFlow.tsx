import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft, Clock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface ColorFlowProps {
  onExit: () => void;
}

type Ambience = "rain" | "forest" | "temple" | "crickets";

interface Blob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  colorIdx: number;
  color: string;
  glowColor: string;
  phase: number;
  wobbleSeed: number;
  scaleY: number;
  scaleX: number;
  opacity: number;
  isDissolving: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
}

interface FlowStream {
  id: number;
  name: string;
  color: string;
  glowColor: string;
  position: "top" | "right" | "bottom" | "left";
  heightFactor: number; // animated glow size
}

export function ColorFlow({ onExit }: ColorFlowProps) {
  const { completeSession } = useAuth();

  // Session time counter
  const [sessionSecs, setSessionSecs] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [ambience, setAmbience] = useState<Ambience>("temple");

  // Canvas refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const oscIntervalRef = useRef<number | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Simulation Refs
  const blobsRef = useRef<Blob[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const mousePosRef = useRef({ x: 0, y: 0, active: false });
  const selectedColorIdxRef = useRef<number | null>(null);
  const streamsRef = useRef<FlowStream[]>([
    { id: 0, name: "Sky Blue", color: "#9bb1d4", glowColor: "rgba(155, 177, 212, ALPHA)", position: "top", heightFactor: 35 },
    { id: 1, name: "Peach", color: "#ebb09d", glowColor: "rgba(235, 176, 157, ALPHA)", position: "right", heightFactor: 35 },
    { id: 2, name: "Lavender", color: "#cbc3ff", glowColor: "rgba(203, 195, 255, ALPHA)", position: "bottom", heightFactor: 35 },
    { id: 3, name: "Mint", color: "#98d9b1", glowColor: "rgba(152, 217, 177, ALPHA)", position: "left", heightFactor: 35 },
  ]);

  // Color Palette mappings
  const colors = [
    { base: "#9bb1d4", glow: "rgba(155, 177, 212, 0.45)" }, // Blue (Top)
    { base: "#ebb09d", glow: "rgba(235, 176, 157, 0.45)" }, // Peach (Right)
    { base: "#cbc3ff", glow: "rgba(203, 195, 255, 0.45)" }, // Lavender (Bottom)
    { base: "#98d9b1", glow: "rgba(152, 217, 177, 0.45)" }, // Mint (Left)
  ];

  // Increment session timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSecs((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Spawn a new Blob
  const spawnBlob = (width: number, height: number, forceColor?: number): Blob => {
    const colorIdx = forceColor !== undefined ? forceColor : Math.floor(Math.random() * colors.length);
    const set = colors[colorIdx];
    
    // Spawn towards the center
    const x = Math.random() * (width - 300) + 150;
    const y = Math.random() * (height - 200) + 100;

    return {
      x,
      y,
      vx: (Math.random() * 2 - 1) * 0.22,
      vy: (Math.random() * 2 - 1) * 0.22,
      radius: Math.random() * 6 + 22,
      colorIdx,
      color: set.base,
      glowColor: set.glow,
      phase: Math.random() * 100,
      wobbleSeed: Math.random() * 0.03 + 0.01,
      scaleX: 1,
      scaleY: 1,
      opacity: 0, // fade in
      isDissolving: false,
    };
  };

  // Initialize Blobs once size is known
  useEffect(() => {
    const initialBlobs: Blob[] = [];
    for (let i = 0; i < 6; i++) {
      initialBlobs.push(spawnBlob(800, 500, i % colors.length));
    }
    blobsRef.current = initialBlobs;
  }, []);

  // 60fps Loop
  useEffect(() => {
    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = canvas.parentElement?.clientHeight || 500;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const loop = () => {
      const width = canvas.width;
      const height = canvas.height;
      const time = Date.now() * 0.001;

      // 1. Draw Space Background gradient
      const spaceGrad = ctx.createLinearGradient(0, 0, 0, height);
      spaceGrad.addColorStop(0, "#070815");
      spaceGrad.addColorStop(0.6, "#0a0a22");
      spaceGrad.addColorStop(1, "#191227");
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw animated Aurora curtains waving at top with slowly cycling hues
      ctx.save();
      const wavePhase = Date.now() * 0.00045;
      const cycleHue = Math.floor((Date.now() * 0.003) % 360);
      const auroraGrad = ctx.createLinearGradient(0, 0, 0, 180);
      auroraGrad.addColorStop(0, `hsla(${cycleHue}, 70%, 80%, 0.07)`);
      auroraGrad.addColorStop(0.5, `hsla(${(cycleHue + 120) % 360}, 60%, 75%, 0.04)`);
      auroraGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= width; x += 40) {
        const y = 50 + Math.sin(x * 0.005 + wavePhase) * 20;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. DRAW GLOWING BOUNDARY STREAMS (Flowing paint)
      const streams = streamsRef.current;
      streams.forEach((stream, idx) => {
        // Slow sway height factor
        let baseHeight = 35 + Math.sin(time * 0.8 + stream.id) * 3.5;
        // Make the selected stream pulse larger and extra active
        const isSelected = selectedColorIdxRef.current === idx;
        if (isSelected) {
          baseHeight += 8 + Math.sin(time * 3.2) * 3.5;
        }
        stream.heightFactor = baseHeight;
        
        ctx.save();
        const paintGrad = ctx.createLinearGradient(0, 0, width, height);
        
        if (stream.position === "top") {
          // TOP Stream (Blue)
          const baseGrad = ctx.createLinearGradient(0, 0, 0, stream.heightFactor);
          baseGrad.addColorStop(0, stream.color);
          baseGrad.addColorStop(0.5, "rgba(155,177,212,0.85)");
          baseGrad.addColorStop(1, "rgba(155,177,212,0)");
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          for (let x = 0; x <= width; x += 30) {
            const waveY = stream.heightFactor + Math.sin(x * 0.025 + time) * 3;
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(width, 0);
          ctx.closePath();
          ctx.fill();
        } 
        else if (stream.position === "right") {
          // RIGHT Stream (Peach)
          const baseGrad = ctx.createLinearGradient(width - stream.heightFactor, 0, width, 0);
          baseGrad.addColorStop(0, "rgba(235,176,157,0)");
          baseGrad.addColorStop(0.5, "rgba(235,176,157,0.85)");
          baseGrad.addColorStop(1, stream.color);
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.moveTo(width, 0);
          for (let y = 0; y <= height; y += 30) {
            const waveX = width - stream.heightFactor - Math.sin(y * 0.025 + time) * 3;
            ctx.lineTo(waveX, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fill();
        } 
        else if (stream.position === "bottom") {
          // BOTTOM Stream (Lavender)
          const baseGrad = ctx.createLinearGradient(0, height - stream.heightFactor, 0, height);
          baseGrad.addColorStop(0, "rgba(203,195,255,0)");
          baseGrad.addColorStop(0.5, "rgba(203,195,255,0.85)");
          baseGrad.addColorStop(1, stream.color);
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 30) {
            const waveY = height - stream.heightFactor - Math.sin(x * 0.025 + time) * 3;
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fill();
        } 
        else if (stream.position === "left") {
          // LEFT Stream (Mint)
          const baseGrad = ctx.createLinearGradient(0, 0, stream.heightFactor, 0);
          baseGrad.addColorStop(0, stream.color);
          baseGrad.addColorStop(0.5, "rgba(152,217,177,0.85)");
          baseGrad.addColorStop(1, "rgba(152,217,177,0)");
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          for (let y = 0; y <= height; y += 30) {
            const waveX = stream.heightFactor + Math.sin(y * 0.025 + time) * 3;
            ctx.lineTo(waveX, y);
          }
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      });

      // 4. UPDATE & DRAW LIQUID BLOBS
      const blobs = blobsRef.current;
      const mouse = mousePosRef.current;

      blobs.forEach((blob) => {
        if (blob.isDissolving) {
          // shrink
          blob.radius -= 0.85;
          if (blob.radius <= 1) {
            // Respawn new blob of random type
            const respawned = spawnBlob(width, height);
            Object.assign(blob, respawned);
          }
          return;
        }

        // Fade in opacity initially
        if (blob.opacity < 1) blob.opacity += 0.02;

        // Soft Gravitational Cursor Attraction field
        if (mouse.active) {
          const dx = mouse.x - blob.x;
          const dy = mouse.y - blob.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180 && dist > 10) {
            const pull = (1 - dist / 180) * 0.038;
            blob.vx += (dx / dist) * pull;
            blob.vy += (dy / dist) * pull;
          }
        }

        // Apply velocities with damping (makes them feel liquid/heavy)
        blob.vx *= 0.955;
        blob.vy *= 0.955;

        // Wandering drift force
        blob.phase += blob.wobbleSeed;
        blob.vx += Math.sin(blob.phase) * 0.006;
        blob.vy += Math.cos(blob.phase) * 0.006;

        blob.x += blob.vx;
        blob.y += blob.vy;

        // Collision Checks with Streams
        const pad = 42;
        if (blob.y < pad) {
          // TOP Stream (Blue)
          if (blob.colorIdx === 0) {
            triggerMerge(blob, blob.x, 15);
          } else {
            // bounce
            blob.vy = Math.abs(blob.vy) * 0.8 + 0.35;
            blob.y = pad + 2;
          }
        }
        if (blob.x > width - pad) {
          // RIGHT Stream (Peach)
          if (blob.colorIdx === 1) {
            triggerMerge(blob, width - 15, blob.y);
          } else {
            // bounce
            blob.vx = -Math.abs(blob.vx) * 0.8 - 0.35;
            blob.x = width - pad - 2;
          }
        }
        if (blob.y > height - pad) {
          // BOTTOM Stream (Lavender)
          if (blob.colorIdx === 2) {
            triggerMerge(blob, blob.x, height - 15);
          } else {
            // bounce
            blob.vy = -Math.abs(blob.vy) * 0.8 - 0.35;
            blob.y = height - pad - 2;
          }
        }
        if (blob.x < pad) {
          // LEFT Stream (Mint)
          if (blob.colorIdx === 3) {
            triggerMerge(blob, 15, blob.y);
          } else {
            // bounce
            blob.vx = Math.abs(blob.vx) * 0.8 + 0.35;
            blob.x = pad + 2;
          }
        }

        // Draw Liquid Blob (wobbly metaball concentric scale layers)
        ctx.save();
        ctx.translate(blob.x, blob.y);

        // Slow squish distortion
        const shapeWobble = Math.sin(time * 1.5 + blob.phase) * 2;
        const rx = blob.radius + shapeWobble;
        const ry = blob.radius - shapeWobble;

        // Draw soft white guiding ring around targeted blobs of selected focus color
        if (selectedColorIdxRef.current === blob.colorIdx) {
          ctx.save();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx * 1.8, ry * 1.8, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Outer bloom glow
        const glowGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, rx * 1.6);
        glowGrad.addColorStop(0, blob.glowColor);
        glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.6, ry * 1.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Core soft body
        const bodyGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, rx);
        bodyGrad.addColorStop(0, "#ffffff");
        bodyGrad.addColorStop(0.3, blob.color);
        bodyGrad.addColorStop(1, blob.color);
        ctx.fillStyle = bodyGrad;
        ctx.globalAlpha = blob.opacity * 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // High gloss highlight reflection
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.beginPath();
        ctx.ellipse(-rx * 0.28, -ry * 0.28, rx * 0.25, ry * 0.12, -Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting satellite liquid drops (adds satisfying metaball squish look)
        const orbitRadius = rx * 0.9;
        const satAngle = time * 2.2 + blob.phase;
        const satX = Math.cos(satAngle) * orbitRadius;
        const satY = Math.sin(satAngle) * orbitRadius;
        const satSize = rx * 0.38;

        // Satellite outer glow
        const satGlow = ctx.createRadialGradient(satX, satY, 1, satX, satY, satSize * 1.6);
        satGlow.addColorStop(0, blob.glowColor);
        satGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = satGlow;
        ctx.beginPath();
        ctx.arc(satX, satY, satSize * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // Satellite core body
        const satBody = ctx.createRadialGradient(satX - 1, satY - 1, 1, satX, satY, satSize);
        satBody.addColorStop(0, "#ffffff");
        satBody.addColorStop(0.3, blob.color);
        satBody.addColorStop(1, blob.color);
        ctx.fillStyle = satBody;
        ctx.beginPath();
        ctx.arc(satX, satY, satSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });

      // 5. UPDATE & DRAW DUST PARTICLES (Merge feedback)
      const parts = particlesRef.current;
      particlesRef.current = parts.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.015;
        if (p.alpha <= 0) return false;

        ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      // 6. GENTLE SUNSET CORNER VIGNETTE
      const vignette = ctx.createRadialGradient(width/2, height/2, width/3, width/2, height/2, width/1.3);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(5, 4, 12, 0.38)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [ambience]);

  // Trigger merge event (dissolve, particles, synth chimes)
  const triggerMerge = (blob: Blob, mergeX: number, mergeY: number) => {
    blob.isDissolving = true;

    // Check if matching targeted focus color
    const isTarget = selectedColorIdxRef.current === blob.colorIdx;
    const particleCount = isTarget ? 28 : 16;

    // Spawn tiny matching color particles shooting out
    const colorsGlow = [
      "rgba(155, 177, 212, ALPHA)", // Blue
      "rgba(235, 176, 157, ALPHA)", // Peach
      "rgba(203, 195, 255, ALPHA)", // Lavender
      "rgba(152, 217, 177, ALPHA)", // Mint
    ];
    const particleColor = colorsGlow[blob.colorIdx];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = isTarget ? (Math.random() * 2.8 + 0.8) : (Math.random() * 2 + 0.6);
      particlesRef.current.push({
        x: mergeX,
        y: mergeY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 1.5 + 1.2,
        color: particleColor,
        alpha: 0.9,
        life: 1.0,
      });
    }

    // Play synthesized melody note (Pentatonic scale based on color)
    if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
      const notes = [
        [261.63, 329.63, 392.00], // Blue: C maj chord note
        [293.66, 349.23, 440.00], // Peach: D note
        [329.63, 392.00, 493.88], // Lavender: E note
        [392.00, 440.00, 523.25], // Mint: G note
      ];
      const scaleNotes = notes[blob.colorIdx];
      const chosenFreq = scaleNotes[Math.floor(Math.random() * scaleNotes.length)];
      playMelodyNote(chosenFreq, audioCtxRef.current.currentTime, 1.6);

      // Extra delayed reward note if target resolved!
      if (isTarget) {
        setTimeout(() => {
          if (audioCtxRef.current) {
            playMelodyNote(chosenFreq * 1.5, audioCtxRef.current.currentTime, 2.0);
          }
        }, 220);
      }
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    const currY = e.clientY - rect.top;
    
    mousePosRef.current.x = currX;
    mousePosRef.current.y = currY;
    mousePosRef.current.active = true;

    // Spawn 1-2 faint stardust trail particles
    if (Math.random() < 0.35) {
      const colorsGlow = [
        "rgba(155, 177, 212, ALPHA)", // Blue
        "rgba(235, 176, 157, ALPHA)", // Peach
        "rgba(203, 195, 255, ALPHA)", // Lavender
        "rgba(152, 217, 177, ALPHA)", // Mint
      ];

      const trailColor = selectedColorIdxRef.current !== null
        ? colorsGlow[selectedColorIdxRef.current]
        : "rgba(255, 250, 220, ALPHA)"; // default warm cream

      particlesRef.current.push({
        x: currX,
        y: currY,
        vx: (Math.random() * 2 - 1) * 0.15,
        vy: (Math.random() * 2 - 1) * 0.15,
        radius: Math.random() * 1.2 + 0.8,
        color: trailColor,
        alpha: 0.8,
        life: 1.0,
      });
    }
  };

  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const width = canvas.width;
    const height = canvas.height;
    
    const pad = 42;
    if (clickY < pad) {
      // Top: Blue
      selectedColorIdxRef.current = 0;
    } else if (clickX > width - pad) {
      // Right: Peach
      selectedColorIdxRef.current = 1;
    } else if (clickY > height - pad) {
      // Bottom: Lavender
      selectedColorIdxRef.current = 2;
    } else if (clickX < pad) {
      // Left: Mint
      selectedColorIdxRef.current = 3;
    }
  };

  const handleMouseLeave = () => {
    mousePosRef.current.active = false;
  };

  // Synthesized pentatonic note player
  const playMelodyNote = (freq: number, start: number, dur: number) => {
    if (!audioCtxRef.current) return;
    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      const filter = audioCtxRef.current.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.value = freq;

      filter.type = "lowpass";
      filter.frequency.value = 600;

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtxRef.current.destination);

      osc.start(start);
      osc.stop(start + dur);
    } catch {}
  };

  const startAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const mainVolume = ctx.createGain();
      mainVolume.gain.value = 0.7;
      mainVolume.connect(ctx.destination);

      // Deep backing space chord swells (Fmaj9 to Cmaj9 loops)
      const playSwell = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.025, start + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.3);
        osc.connect(gain);
        gain.connect(mainVolume);
        osc.start(start);
        osc.stop(start + dur);
      };

      const chords = {
        rain: [130.81, 164.81, 196.00, 246.94], // Cmaj7
        forest: [146.83, 196.00, 246.94, 293.66], // Gmaj7
        temple: [174.61, 220.00, 261.63, 329.63], // Fmaj7
        crickets: [220.00, 261.63, 329.63, 392.00], // Am7
      };

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "suspended") return;
        const now = ctx.currentTime;
        const currentChord = chords[ambience];
        currentChord.forEach((freq, idx) => {
          playSwell(freq, now + idx * 0.2, 5.0);
        });
      };

      tick();
      oscIntervalRef.current = window.setInterval(tick, 7000);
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
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setAudioPlaying(false);
  };

  const handleToggleAudio = () => {
    if (audioPlaying) {
      stopAudioEngine();
    } else {
      startAudioEngine();
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleExit = () => {
    stopAudioEngine();
    if (sessionSecs > 10) {
      completeSession();
    }
    onExit();
  };

  return (
    <div className="relative w-full h-[620px] rounded-[2.5rem] bg-[#070815] border border-white/5 overflow-hidden flex flex-col justify-between shadow-2xl z-10 select-none">
      
      {/* 1. Glass HUD bar (Top) */}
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
            title="Toggle Celestial Chimes"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <div className="glass-premium rounded-full px-4 py-2 text-[10px] uppercase tracking-wider font-bold text-foreground/80 flex items-center gap-1.5 shadow-md">
            <Clock className="w-3.5 h-3.5 text-accent animate-pulse" />
            <span>Time: {formatTime(sessionSecs)}</span>
          </div>
        </div>

      </header>

      {/* 2. Interactive Canvas */}
      <div className="flex-1 w-full relative">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block cursor-default"
        />

        {/* Title Guide Overlay (Disappears after 5 seconds of session) */}
        <AnimatePresence>
          {sessionSecs < 6 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.7, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-x-0 bottom-24 text-center pointer-events-none z-20"
            >
              <h2 className="text-xs font-light uppercase tracking-widest text-[#ebb09d]">
                Color Flow Sanctuary
              </h2>
              <p className="text-[10px] font-thin text-muted-foreground mt-1 px-4 leading-relaxed">
                Guide drifting color blobs towards the matching rivers at the edges using the cursor's soft gravity.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
