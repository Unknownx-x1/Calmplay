import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft, Sprout } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface BloomMazeProps {
  onExit: () => void;
}

type Ambience = "temple" | "forest" | "rain";

interface MazeNode {
  id: number;
  x: number;
  y: number;
  radius: number;
}

interface MazeBridge {
  from: number;
  to: number;
  width: number;
}

interface FlowerSeed {
  id: number;
  x: number;
  y: number;
  color: string;
  bloomed: boolean;
  scale: number;
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
}

interface LeafPetal {
  x: number;
  y: number;
  vy: number;
  vx: number;
  angle: number;
  spin: number;
  size: number;
}

export function BloomMaze({ onExit }: BloomMazeProps) {
  const { completeSession } = useAuth();

  // Game states
  const [bloomedCount, setBloomedCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [ambience, setAmbience] = useState<Ambience>("temple");

  // References for Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const oscIntervalRef = useRef<number | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Physics simulation entities (Slower maximum speed, heavy dampening)
  const marbleRef = useRef({ x: 150, y: 250, vx: 0, vy: 0, radius: 10, isResetting: false });
  const mousePosRef = useRef({ x: 400, y: 250, active: false });
  
  // WIDER STONE PATHS (Therapeutic safety margins)
  const nodesRef = useRef<MazeNode[]>([
    { id: 0, x: 150, y: 250, radius: 68 }, // Start pad
    { id: 1, x: 260, y: 160, radius: 62 },
    { id: 2, x: 390, y: 260, radius: 62 },
    { id: 3, x: 480, y: 150, radius: 62 },
    { id: 4, x: 620, y: 210, radius: 62 },
    { id: 5, x: 700, y: 310, radius: 68 }, // End pad
  ]);

  const bridgesRef = useRef<MazeBridge[]>([
    { from: 0, to: 1, width: 44 }, // double the thickness
    { from: 1, to: 2, width: 42 },
    { from: 2, to: 3, width: 42 },
    { from: 3, to: 4, width: 42 },
    { from: 4, to: 5, width: 44 },
  ]);

  const seedsRef = useRef<FlowerSeed[]>([
    { id: 0, x: 150, y: 250, color: "#ebb09d", bloomed: false, scale: 0, phase: 0 },
    { id: 1, x: 205, y: 205, color: "#cbc3ff", bloomed: false, scale: 0, phase: Math.PI / 4 },
    { id: 2, x: 260, y: 160, color: "#98d9b1", bloomed: false, scale: 0, phase: Math.PI / 2 },
    { id: 3, x: 325, y: 210, color: "#9bb1d4", bloomed: false, scale: 0, phase: Math.PI },
    { id: 4, x: 390, y: 260, color: "#ebb09d", bloomed: false, scale: 0, phase: 0 },
    { id: 5, x: 435, y: 205, color: "#cbc3ff", bloomed: false, scale: 0, phase: Math.PI / 3 },
    { id: 6, x: 480, y: 150, color: "#98d9b1", bloomed: false, scale: 0, phase: Math.PI / 6 },
    { id: 7, x: 550, y: 180, color: "#9bb1d4", bloomed: false, scale: 0, phase: Math.PI / 2 },
    { id: 8, x: 620, y: 210, color: "#ebb09d", bloomed: false, scale: 0, phase: 0 },
    { id: 9, x: 660, y: 260, color: "#cbc3ff", bloomed: false, scale: 0, phase: Math.PI / 4 },
    { id: 10, x: 700, y: 310, color: "#9bb1d4", bloomed: false, scale: 0, phase: Math.PI / 2 },
  ]);

  // Particle groups
  const particlesRef = useRef<Particle[]>([]);
  const petalsRef = useRef<LeafPetal[]>([]);
  const cloudsRef = useRef<{ x: number; y: number; speed: number; scale: number; opacity: number }[]>([]);

  // Initialize petals & clouds
  useEffect(() => {
    const petals: LeafPetal[] = [];
    for (let i = 0; i < 12; i++) {
      petals.push({
        x: Math.random() * 850 - 50,
        y: Math.random() * 550 - 50,
        vy: Math.random() * 0.15 + 0.15, // slower drift
        vx: Math.random() * 0.1 + 0.1,
        angle: Math.random() * Math.PI,
        spin: (Math.random() * 2 - 1) * 0.005,
        size: Math.random() * 4 + 4,
      });
    }
    petalsRef.current = petals;

    cloudsRef.current = [
      { x: -50, y: 320, speed: 0.03, scale: 1.4, opacity: 0.05 },
      { x: 350, y: 410, speed: 0.02, scale: 1.6, opacity: 0.04 },
      { x: 650, y: 290, speed: 0.035, scale: 1.3, opacity: 0.06 },
    ];
  }, []);

  // Main Render & Physics simulation loop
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

      // 1. Draw Space background gradient (Deep warm sunset navy)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, "#060715");
      skyGrad.addColorStop(0.55, "#0d0d21");
      skyGrad.addColorStop(1, "#21111d");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw animated Aurora wave curtains
      ctx.save();
      const wavePhase = Date.now() * 0.0003;
      const auroraGrad = ctx.createLinearGradient(0, 0, 0, 160);
      auroraGrad.addColorStop(0, "rgba(255,176,157,0.06)"); // Warm Peach
      auroraGrad.addColorStop(0.5, "rgba(203,195,255,0.04)"); // Lavender
      auroraGrad.addColorStop(1, "rgba(203,195,255,0)");
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= width; x += 40) {
        const y = 40 + Math.sin(x * 0.005 + wavePhase) * 20;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Draw drifting clouds underneath pathways
      const clouds = cloudsRef.current;
      clouds.forEach((cloud) => {
        cloud.x += cloud.speed;
        if (cloud.x > width + 150) {
          cloud.x = -150;
        }
        ctx.save();
        ctx.translate(cloud.x, cloud.y * (height / 500));
        ctx.scale(cloud.scale, cloud.scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;
        
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.arc(24, -8, 25, 0, Math.PI * 2);
        ctx.arc(-24, -4, 22, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // 4. DRAW FLOATING PATHWAYS (Stone pads & bridges)
      const nodes = nodesRef.current;
      const bridges = bridgesRef.current;

      // Draw bridges underneath
      ctx.save();
      ctx.strokeStyle = "#382921"; // Dark wood
      bridges.forEach((bridge) => {
        const fromNode = nodes.find((n) => n.id === bridge.from);
        const toNode = nodes.find((n) => n.id === bridge.to);
        if (fromNode && toNode) {
          ctx.beginPath();
          ctx.moveTo(fromNode.x * (width / 800), fromNode.y * (height / 500));
          ctx.lineTo(toNode.x * (width / 800), toNode.y * (height / 500));
          ctx.lineWidth = bridge.width * 2 * (width / 800);
          ctx.stroke();
          
          // Draw light bridge highlights
          ctx.strokeStyle = "#4d392e";
          ctx.lineWidth = bridge.width * 1.6 * (width / 800);
          ctx.stroke();
        }
      });
      ctx.restore();

      // Draw stone pads
      nodes.forEach((node) => {
        const padX = node.x * (width / 800);
        const padY = node.y * (height / 500);
        const padR = node.radius * (width / 800);

        ctx.save();
        ctx.translate(padX, padY);

        // Stone shadow
        ctx.beginPath();
        ctx.arc(0, 6, padR, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(5, 5, 12, 0.42)";
        ctx.fill();

        // Stone base
        const stoneGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, padR);
        stoneGrad.addColorStop(0, "#555466");
        stoneGrad.addColorStop(1, "#2e2e3a");
        ctx.fillStyle = stoneGrad;
        ctx.beginPath();
        ctx.arc(0, 0, padR, 0, Math.PI * 2);
        ctx.fill();

        // Moss detail lines
        ctx.strokeStyle = "rgba(152, 217, 177, 0.16)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-padR * 0.25, -padR * 0.2, padR * 0.45, 0.2, Math.PI - 0.2);
        ctx.stroke();
        
        ctx.restore();
      });

      // 5. UPDATE & DRAW FLOWER SEEDS (Restored bloom scale)
      const seeds = seedsRef.current;
      seeds.forEach((seed) => {
        const seedX = seed.x * (width / 800);
        const seedY = seed.y * (height / 500);

        if (seed.bloomed && seed.scale < 1) {
          seed.scale += 0.05; // slowly open petal
        }

        ctx.save();
        ctx.translate(seedX, seedY);

        if (seed.scale > 0.02) {
          ctx.scale(seed.scale, seed.scale);
          
          // Outer bloom glow
          const glowGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
          glowGrad.addColorStop(0, seed.color);
          glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();

          // 5 Flower Petals
          ctx.fillStyle = seed.color;
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2.5) {
            ctx.beginPath();
            ctx.ellipse(Math.cos(angle) * 3.5, Math.sin(angle) * 3.5, 6, 3.5, angle, 0, Math.PI * 2);
            ctx.fill();
          }

          // Center yellow bud
          ctx.beginPath();
          ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "#fffeb8";
          ctx.fill();
        } else {
          // Unbloomed tiny green bud seed
          ctx.fillStyle = "#2d6e4b";
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // 6. UPDATE & DRAW PHYSICS MARBLE
      const marble = marbleRef.current;
      const mouse = mousePosRef.current;

      const normMarbleX = marble.x * (width / 800);
      const normMarbleY = marble.y * (height / 500);

      // TILT CONTROLS (Slower, heavier therapeutic acceleration)
      if (mouse.active) {
        const tiltX = (mouse.x - width / 2) / (width / 2);
        const tiltY = (mouse.y - height / 2) / (height / 2);
        const cappedTiltX = Math.max(-1.0, Math.min(1.0, tiltX));
        const cappedTiltY = Math.max(-1.0, Math.min(1.0, tiltY));

        // Reduced force multiplier (0.11 -> 0.055) for smooth heavy steering
        marble.vx += cappedTiltX * 0.055;
        marble.vy += cappedTiltY * 0.055;
      }

      // Heavier damping (0.978 -> 0.945) so the ball stops quickly when tilt is released
      marble.vx *= 0.945;
      marble.vy *= 0.945;

      // Cap speed to a very controllable maximum
      const speed = Math.hypot(marble.vx, marble.vy);
      const limit = 2.0;
      if (speed > limit) {
        marble.vx = (marble.vx / speed) * limit;
        marble.vy = (marble.vy / speed) * limit;
      }

      // Tentatively update positions
      marble.x += marble.vx;
      marble.y += marble.vy;

      // ==========================================
      // THERAPIST REDESIGN: INVISIBLE SAFETY RAILS
      // ==========================================
      // Find the closest point on the entire path network
      let closestX = nodes[0].x;
      let closestY = nodes[0].y;
      let closestDist = Math.hypot(marble.x - nodes[0].x, marble.y - nodes[0].y);
      let allowedRadius = nodes[0].radius;

      // A. Check Stone Pad Nodes
      nodes.forEach((node) => {
        const d = Math.hypot(node.x - marble.x, node.y - marble.y);
        if (d < closestDist) {
          closestDist = d;
          closestX = node.x;
          closestY = node.y;
          allowedRadius = node.radius;
        }
      });

      // B. Check Wooden Bridges
      bridges.forEach((bridge) => {
        const fromNode = nodes.find((n) => n.id === bridge.from);
        const toNode = nodes.find((n) => n.id === bridge.to);
        if (fromNode && toNode) {
          const px = marble.x;
          const py = marble.y;
          const x1 = fromNode.x;
          const y1 = fromNode.y;
          const x2 = toNode.x;
          const y2 = toNode.y;

          const l2 = Math.hypot(x2 - x1, y2 - y1) ** 2;
          if (l2 !== 0) {
            let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
            t = Math.max(0, Math.min(1, t));
            const projX = x1 + t * (x2 - x1);
            const projY = y1 + t * (y2 - y1);
            const d = Math.hypot(px - projX, py - projY);
            if (d < closestDist) {
              closestDist = d;
              closestX = projX;
              closestY = projY;
              allowedRadius = bridge.width;
            }
          }
        }
      });

      // C. Soft boundary containment (Slide along edge of paths - CANNOT FALL OFF)
      const limitDist = allowedRadius - marble.radius - 2;
      if (closestDist > limitDist) {
        const dx = marble.x - closestX;
        const dy = marble.y - closestY;
        const d = closestDist > 0.1 ? closestDist : 0.1;
        
        // Push marble coordinates back inside allowed zone
        marble.x = closestX + (dx / d) * limitDist;
        marble.y = closestY + (dy / d) * limitDist;
        
        // Kill velocities pointing outwards to slide smoothly along side-rail boundaries
        marble.vx *= 0.7;
        marble.vy *= 0.7;
      }

      // Check collision with Flower Seeds (Trigger bloom)
      seeds.forEach((seed) => {
        if (!seed.bloomed) {
          const distSeed = Math.hypot(seed.x - marble.x, seed.y - marble.y);
          if (distSeed < 16) {
            seed.bloomed = true;
            setBloomedCount((prev) => prev + 1);

            // Spawn bloom sparkle particles
            for (let i = 0; i < 12; i++) {
              const angle = Math.random() * Math.PI * 2;
              const spd = Math.random() * 1.5 + 0.5;
              particlesRef.current.push({
                x: seed.x * (width / 800),
                y: seed.y * (height / 500),
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                radius: Math.random() * 1.6 + 1.0,
                color: seed.color === "#ebb09d" ? "rgba(235, 176, 157, ALPHA)" : seed.color === "#cbc3ff" ? "rgba(203, 195, 255, ALPHA)" : "rgba(152, 217, 177, ALPHA)",
                alpha: 0.95,
              });
            }

            // Play positive chime note
            if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
              const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
              const chosenFreq = notes[Math.floor(Math.random() * notes.length)];
              playChimeNote(chosenFreq, audioCtxRef.current.currentTime, 1.8);
            }
          }
        }
      });

      // Spawn rolling trails particles
      if (speed > 0.1 && Math.random() < 0.2) {
        particlesRef.current.push({
          x: normMarbleX,
          y: normMarbleY,
          vx: -marble.vx * 0.2,
          vy: -marble.vy * 0.2,
          radius: Math.random() * 1.2 + 0.8,
          color: "rgba(255, 255, 255, ALPHA)",
          alpha: 0.55,
        });
      }

      // Check level completion
      const allBloomed = seeds.every((s) => s.bloomed);
      if (allBloomed && !completed) {
        setCompleted(true);
        completeSession();
      }

      // DRAW MARBLE
      ctx.save();
      ctx.translate(normMarbleX, normMarbleY);

      // Shadow
      ctx.beginPath();
      ctx.arc(0, 3, marble.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(10, 8, 15, 0.35)";
      ctx.fill();

      // Crystal body
      const marbleGrad = ctx.createRadialGradient(-3, -3, 1, 0, 0, marble.radius);
      marbleGrad.addColorStop(0, "#ffffff");
      marbleGrad.addColorStop(0.3, "#fff0eb");
      marbleGrad.addColorStop(1, "#e6f0ff");
      ctx.fillStyle = marbleGrad;
      ctx.beginPath();
      ctx.arc(0, 0, marble.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner glow ring
      ctx.strokeStyle = "rgba(255, 235, 150, 0.45)";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 0, marble.radius - 1, 0, Math.PI * 2);
      ctx.stroke();

      // High gloss shine
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-marble.radius * 0.35, -marble.radius * 0.35, marble.radius * 0.32, marble.radius * 0.16, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 7. UPDATE & DRAW CHERRY LEAF PETALS (drift down-right)
      const petals = petalsRef.current;
      petals.forEach((petal) => {
        petal.y += petal.vy;
        petal.x += petal.vx;
        petal.angle += petal.spin;

        if (petal.y > height || petal.x > width) {
          petal.y = -20;
          petal.x = Math.random() * width - 100;
        }

        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.angle);
        ctx.fillStyle = "rgba(255, 176, 157, 0.65)"; // Pink petal
        
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 8. UPDATE & DRAW SPARKS PARTICLES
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

      // 9. EDGE SUNSET VIGNETTE OVERLAY
      const vignette = ctx.createRadialGradient(width/2, height/2, width/3, width/2, height/2, width/1.3);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(6, 4, 12, 0.4)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Loop frame
      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [completed, ambience]);

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mousePosRef.current.x = e.clientX - rect.left;
    mousePosRef.current.y = e.clientY - rect.top;
    mousePosRef.current.active = true;
  };

  const handleMouseLeave = () => {
    mousePosRef.current.active = false;
  };

  // Synthesized chime player
  const playChimeNote = (freq: number, start: number, dur: number) => {
    if (!audioCtxRef.current) return;
    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      const delay = audioCtxRef.current.createDelay();
      const delayGain = audioCtxRef.current.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.15);

      delay.delayTime.value = 0.32;
      delayGain.gain.value = 0.25;

      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);

      gain.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(audioCtxRef.current.destination);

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

      const playDrone = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.025, start + 1.2);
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
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setAudioPlaying(false);
  };

  const handleToggleAudio = () => {
    if (audioPlaying) {
      stopSoundscape();
    } else {
      startAudioEngine();
    }
  };

  const stopSoundscape = () => {
    stopAudioEngine();
  };

  const handleExit = () => {
    stopAudioEngine();
    if (bloomedCount > 0) {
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
            title="Toggle Celestial Chimes"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <div className="glass-premium rounded-full px-4 py-2 text-[10px] uppercase tracking-wider font-bold text-accent flex items-center gap-1.5 shadow-md">
            <Sprout className="w-3.5 h-3.5 animate-pulse text-accent" />
            <span>Bloomed: {bloomedCount} / {seedsRef.current.length}</span>
          </div>
        </div>

      </header>

      {/* 2. Interactive Physics Canvas */}
      <div className="flex-1 w-full relative">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block cursor-default"
        />

        {/* Board Instruction HUD (Fades out after 5s) */}
        <AnimatePresence>
          {bloomedCount === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.7, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-x-0 bottom-24 text-center pointer-events-none z-20"
            >
              <h2 className="text-xs font-light uppercase tracking-widest text-[#ebb09d]">
                Floating Bloom Garden
              </h2>
              <p className="text-[10px] font-thin text-muted-foreground mt-1 px-4 leading-relaxed">
                Tilt the board by moving your cursor. Bumper rails keep your marble safely on track—just slide along and enjoy the bloom.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SUCCESS OVERLAY */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#05060d]/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 z-40"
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
              <h4 className="text-2xl font-bold text-[#98d9b1] tracking-wide mt-2">Garden Restored</h4>
              <p className="text-xs font-light text-muted-foreground/80 leading-relaxed mt-1">
                Every seed has bloomed into a beautiful flower. The stone pathways are alive with color.
              </p>
              
              <button
                onClick={handleExit}
                className="mt-6 w-full py-3 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-lg transition-all"
              >
                Return to Sanctuary
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
