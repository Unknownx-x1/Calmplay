import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface KoiPondProps {
  onExit: () => void;
}

type Tool = "feed" | "lotus" | "lantern" | "stone" | "remove";
type Ambience = "rain" | "forest" | "temple" | "crickets";

interface Koi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  spotColor: string;
  spots: { rx: number; ry: number; r: number }[];
  tailPhase: number;
  targetX?: number;
  targetY?: number;
  state: "flock" | "curious" | "chasing" | "startled";
}

interface Food {
  x: number;
  y: number;
  radius: number;
  active: boolean;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface Decor {
  x: number;
  y: number;
  type: "lotus" | "lantern" | "stone";
  scale: number;
  phase: number;
}

interface Petal {
  x: number;
  y: number;
  vy: number;
  vx: number;
  angle: number;
  spin: number;
  size: number;
}

export function KoiPond({ onExit }: KoiPondProps) {
  const { completeSession } = useAuth();
  
  // Game states
  const [activeTool, setActiveTool] = useState<Tool>("feed");
  const [ambience, setAmbience] = useState<Ambience>("temple");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [sessionSprouts, setSessionSprouts] = useState(0);

  // References for Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const oscIntervalRef = useRef<number | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const waveOscRef = useRef<OscillatorNode | null>(null);

  // Simulation Entities stored in refs for the 60fps loop
  const koisRef = useRef<Koi[]>([]);
  const foodsRef = useRef<Food[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const decorsRef = useRef<Decor[]>([]);
  const petalsRef = useRef<Petal[]>([]);
  const mousePosRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, lastX: 0, lastY: 0 });

  // Initialize Pond entities once
  useEffect(() => {
    // Spawn 8 Koi fish
    const koiColors = [
      { base: "#f0f0f0", spot: "#d9534f" }, // Kohaku (Red/White)
      { base: "#f0ad4e", spot: "#333333" }, // Ki Utsuri (Yellow/Black)
      { base: "#d9534f", spot: "#333333" }, // Hi Utsuri (Red/Black)
      { base: "#ffffff", spot: "#ebb09d" }, // Soft Peach/White
      { base: "#cbc3ff", spot: "#ffffff" }, // Lilac/White
      { base: "#f0f0f0", spot: "#d9534f" }, // Tancho (Red head spot)
    ];

    const kois: Koi[] = [];
    for (let i = 0; i < 8; i++) {
      const colorSet = koiColors[i % koiColors.length];
      
      // Generate spots
      const spotsCount = Math.floor(Math.random() * 3) + 1;
      const spots = Array.from({ length: spotsCount }).map(() => ({
        rx: (Math.random() * 2 - 1) * 12,
        ry: (Math.random() * 2 - 1) * 6,
        r: Math.random() * 5 + 3,
      }));

      kois.push({
        x: Math.random() * 800,
        y: Math.random() * 500,
        vx: (Math.random() * 2 - 1) * 0.4,
        vy: (Math.random() * 2 - 1) * 0.4,
        size: Math.random() * 8 + 16, // Length factor
        color: colorSet.base,
        spotColor: colorSet.spot,
        spots,
        tailPhase: Math.random() * 100,
        state: "flock",
      });
    }
    koisRef.current = kois;

    // Spawn 15 Cherry Blossom Petals
    const petals: Petal[] = [];
    for (let i = 0; i < 15; i++) {
      petals.push({
        x: Math.random() * 850 - 50,
        y: Math.random() * 550 - 50,
        vy: Math.random() * 0.15 + 0.15, // slower falling speed
        vx: Math.random() * 0.1 + 0.1,
        angle: Math.random() * Math.PI,
        spin: (Math.random() * 2 - 1) * 0.005,
        size: Math.random() * 4 + 5,
      });
    }
    petalsRef.current = petals;

    // Add some default Lotus Flowers and Stones
    decorsRef.current = [
      { x: 200, y: 150, type: "lotus", scale: 1, phase: 0 },
      { x: 600, y: 350, type: "lotus", scale: 0.9, phase: Math.PI / 3 },
      { x: 150, y: 400, type: "stone", scale: 1.2, phase: 0 },
      { x: 650, y: 120, type: "stone", scale: 1, phase: 0 },
    ];
  }, []);

  // Main Canvas Rendering Loop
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

      // Draw Pond water background (Sunset blue-purple-peach gradient)
      const waterGrad = ctx.createLinearGradient(0, 0, width, height);
      waterGrad.addColorStop(0, "#0b0c1e");
      waterGrad.addColorStop(0.5, "#121024");
      waterGrad.addColorStop(1, "#261322");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, width, height);

      // Water Caustics / Reflections (Animated wavy layers)
      ctx.fillStyle = "rgba(255, 255, 255, 0.01)";
      ctx.beginPath();
      const wavePhase = Date.now() * 0.0006; // slower waves
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 40) {
        const y = Math.sin(x * 0.01 + wavePhase) * 4 + height * 0.85;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 0. SUBTLE BREATHING GUIDE CENTER PIECE (4s Inhale, 2s Hold, 4s Exhale)
      ctx.save();
      ctx.translate(width / 2, height / 2);
      
      const cycleTime = 10000;
      const time = Date.now() % cycleTime;
      let breathScale = 1;
      let breathOpacity = 0.08;
      let breathLabel = "Breathe";

      if (time < 4000) {
        // Inhale (0s to 4s)
        const p = time / 4000;
        breathScale = 0.75 + p * 0.45;
        breathOpacity = 0.04 + p * 0.06;
        breathLabel = "Inhale";
      } else if (time < 6000) {
        // Hold (4s to 6s)
        breathScale = 1.2;
        breathOpacity = 0.1;
        breathLabel = "Hold";
      } else {
        // Exhale (6s to 10s)
        const p = (time - 6000) / 4000;
        breathScale = 1.2 - p * 0.45;
        breathOpacity = 0.1 - p * 0.06;
        breathLabel = "Exhale";
      }

      const breatheGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 80 * breathScale);
      breatheGrad.addColorStop(0, `rgba(255, 230, 150, ${breathOpacity * 1.6})`);
      breatheGrad.addColorStop(0.5, `rgba(255, 170, 100, ${breathOpacity * 0.6})`);
      breatheGrad.addColorStop(1, "rgba(255, 170, 100, 0)");
      
      ctx.fillStyle = breatheGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 80 * breathScale, 0, Math.PI * 2);
      ctx.fill();

      // Faint label in center
      ctx.fillStyle = `rgba(255, 255, 255, ${breathOpacity * 2.2})`;
      ctx.font = "italic 300 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(breathLabel, 0, 0);
      ctx.restore();

      // Mouse velocity track
      const mouse = mousePosRef.current;
      mouse.vx = mouse.x - mouse.lastX;
      mouse.vy = mouse.y - mouse.lastY;
      mouse.lastX = mouse.x;
      mouse.lastY = mouse.y;

      const isMouseMovingFast = Math.hypot(mouse.vx, mouse.vy) > 15;

      // 1. UPDATE & DRAW FOOD
      const foods = foodsRef.current;
      foods.forEach((food) => {
        if (!food.active) return;
        food.y += 0.45; // slower falling
        if (food.y > height) {
          food.active = false;
        }

        ctx.beginPath();
        ctx.arc(food.x, food.y, food.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#8a583e";
        ctx.strokeStyle = "rgba(0,0,0,0.15)";
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
      });

      // 2. UPDATE & DRAW KOI (Slower Boids limit)
      const kois = koisRef.current;
      const decors = decorsRef.current;

      kois.forEach((koi) => {
        let targetFood: Food | null = null;
        let minDist = 180;
        foods.forEach((food) => {
          if (!food.active) return;
          const dist = Math.hypot(food.x - koi.x, food.y - koi.y);
          if (dist < minDist) {
            minDist = dist;
            targetFood = food;
          }
        });

        let steerX = 0;
        let steerY = 0;

        const distToMouse = Math.hypot(mouse.x - koi.x, mouse.y - koi.y);
        if (isMouseMovingFast && distToMouse < 90) {
          koi.state = "startled";
          koi.targetX = koi.x - (mouse.x - koi.x) * 4;
          koi.targetY = koi.y - (mouse.y - koi.y) * 4;
        } else if (targetFood) {
          koi.state = "chasing";
          koi.targetX = (targetFood as Food).x;
          koi.targetY = (targetFood as Food).y;
        } else if (distToMouse < 140) {
          koi.state = "curious";
          koi.targetX = mouse.x;
          koi.targetY = mouse.y;
        } else {
          koi.state = "flock";
          if (Math.random() < 0.015) {
            koi.targetX = Math.random() * width;
            koi.targetY = Math.random() * height;
          }
        }

        if (koi.targetX !== undefined && koi.targetY !== undefined) {
          const dx = koi.targetX - koi.x;
          const dy = koi.targetY - koi.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1) {
            const force = koi.state === "startled" ? 0.05 : koi.state === "chasing" ? 0.022 : 0.008;
            steerX += (dx / dist) * force;
            steerY += (dy / dist) * force;
          }
        }

        // Steer around obstacles
        decors.forEach((dec) => {
          if (dec.type === "stone" || dec.type === "lotus") {
            const dist = Math.hypot(dec.x - koi.x, dec.y - koi.y);
            const influenceRadius = dec.type === "stone" ? 75 : 55;
            const minAllowedDist = dec.type === "stone" ? dec.scale * 34 : dec.scale * 24;

            if (dist < influenceRadius) {
              const pushX = koi.x - dec.x;
              const pushY = koi.y - dec.y;
              const d = dist > 0.1 ? dist : 0.1;

              const steerForce = (1 - d / influenceRadius) * 0.12;
              steerX += (pushX / d) * steerForce;
              steerY += (pushY / d) * steerForce;

              if (d < minAllowedDist) {
                const overlap = minAllowedDist - d;
                koi.x += (pushX / d) * overlap;
                koi.y += (pushY / d) * overlap;
                koi.vx = (pushX / d) * 0.18; // slower boundary reflection
                koi.vy = (pushY / d) * 0.18;
              }
            }
          }
        });

        koi.vx += steerX;
        koi.vy += steerY;

        // Lazy fish speeds
        const speed = Math.hypot(koi.vx, koi.vy);
        const limit = koi.state === "startled" ? 1.15 : koi.state === "chasing" ? 0.75 : 0.42;
        if (speed > limit) {
          koi.vx = (koi.vx / speed) * limit;
          koi.vy = (koi.vy / speed) * limit;
        }

        koi.x += koi.vx;
        koi.y += koi.vy;

        const pad = 30;
        if (koi.x < pad) { koi.vx += 0.05; }
        if (koi.x > width - pad) { koi.vx -= 0.05; }
        if (koi.y < pad) { koi.vy += 0.05; }
        if (koi.y > height - pad) { koi.vy -= 0.05; }

        koi.tailPhase += speed * 0.15;

        if (targetFood && minDist < 12) {
          (targetFood as Food).active = false;
          ripplesRef.current.push({
            x: koi.x,
            y: koi.y,
            radius: 2,
            maxRadius: 18,
            alpha: 0.7,
          });
          setSessionSprouts((prev) => prev + 1);
        }

        // Draw shadow
        const angle = Math.atan2(koi.vy, koi.vx);
        ctx.save();
        ctx.translate(koi.x + 10, koi.y + 12);
        ctx.rotate(angle);
        ctx.fillStyle = "rgba(10, 8, 15, 0.22)";
        ctx.beginPath();
        ctx.ellipse(0, 0, koi.size, koi.size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw fish body
        ctx.save();
        ctx.translate(koi.x, koi.y);
        ctx.rotate(angle);

        const fishGrad = ctx.createRadialGradient(-5, 0, 2, 0, 0, koi.size);
        fishGrad.addColorStop(0, koi.color);
        fishGrad.addColorStop(1, "#cfcfcf");

        ctx.fillStyle = fishGrad;
        ctx.strokeStyle = "rgba(0,0,0,0.06)";
        ctx.lineWidth = 0.5;

        ctx.beginPath();
        ctx.moveTo(koi.size * 0.8, 0);
        ctx.quadraticCurveTo(koi.size * 0.3, koi.size * 0.45, -koi.size * 0.5, koi.size * 0.15);
        ctx.lineTo(-koi.size * 0.8, 0);
        ctx.quadraticCurveTo(koi.size * 0.3, -koi.size * 0.45, koi.size * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = koi.spotColor;
        koi.spots.forEach((spot) => {
          ctx.beginPath();
          ctx.ellipse(spot.rx, spot.ry, spot.r, spot.r * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.beginPath();
        ctx.ellipse(koi.size * 0.2, koi.size * 0.38, koi.size * 0.3, koi.size * 0.12, Math.PI / 4, 0, Math.PI * 2);
        ctx.ellipse(koi.size * 0.2, -koi.size * 0.38, koi.size * 0.3, koi.size * 0.12, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        const tailWiggle = Math.sin(koi.tailPhase) * 0.35;
        ctx.save();
        ctx.translate(-koi.size * 0.78, 0);
        ctx.rotate(tailWiggle);
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-koi.size * 0.5, koi.size * 0.32);
        ctx.quadraticCurveTo(-koi.size * 0.3, 0, -koi.size * 0.5, -koi.size * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.restore();
      });

      // 3. UPDATE & DRAW WATER RIPPLES
      const ripples = ripplesRef.current;
      ripplesRef.current = ripples.filter((rip) => {
        rip.radius += 1.0; // slower ripple expand
        rip.alpha -= 0.012;
        if (rip.alpha <= 0) return false;

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(155, 177, 212, ${rip.alpha * 0.65})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        return true;
      });

      // 4. DRAW DECORATIONS
      decors.forEach((dec) => {
        dec.phase += 0.01;
        const drift = Math.sin(dec.phase) * 1.5;

        ctx.save();
        ctx.translate(dec.x + (dec.type !== "stone" ? drift : 0), dec.y);
        ctx.scale(dec.scale, dec.scale);

        if (dec.type === "stone") {
          ctx.beginPath();
          ctx.ellipse(0, 0, 36, 20, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(10, 8, 15, 0.4)";
          ctx.fill();
          
          ctx.beginPath();
          ctx.ellipse(0, -2, 34, 18, 0, 0, Math.PI * 2);
          const stoneGrad = ctx.createLinearGradient(-15, -15, 20, 20);
          stoneGrad.addColorStop(0, "#4a4959");
          stoneGrad.addColorStop(1, "#201f28");
          ctx.fillStyle = stoneGrad;
          ctx.fill();
          
          ctx.beginPath();
          ctx.ellipse(-8, -6, 12, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(152, 217, 177, 0.22)";
          ctx.fill();
        } else if (dec.type === "lotus") {
          ctx.beginPath();
          ctx.ellipse(0, 0, 28, 20, 0.2, 0, Math.PI * 2);
          ctx.fillStyle = "#2c6e4b";
          ctx.fill();
          
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(24, -14);
          ctx.lineTo(28, 4);
          ctx.closePath();
          ctx.fillStyle = waterGrad;
          ctx.fill();

          ctx.fillStyle = "rgba(255, 176, 157, 0.9)";
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            ctx.beginPath();
            ctx.ellipse(Math.cos(angle) * 5, Math.sin(angle) * 5 - 3, 7, 3.5, angle, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(0, -3, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#f0de4e";
          ctx.fill();
        } else if (dec.type === "lantern") {
          const pulseRadius = Math.sin(Date.now() * 0.0035 + dec.x) * 8 + 48;
          const glowGrad = ctx.createRadialGradient(0, -6, 2, 0, -6, pulseRadius);
          glowGrad.addColorStop(0, "rgba(255, 225, 120, 0.5)");
          glowGrad.addColorStop(0.3, "rgba(255, 160, 60, 0.22)");
          glowGrad.addColorStop(1, "rgba(255, 110, 40, 0)");
          
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(0, -6, pulseRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#251a13";
          ctx.fillRect(-14, 2, 28, 6);

          const paperGrad = ctx.createLinearGradient(-10, -18, 10, 2);
          paperGrad.addColorStop(0, "#ffffff");
          paperGrad.addColorStop(0.3, "#ffea80");
          paperGrad.addColorStop(1, "#f39c12");
          ctx.fillStyle = paperGrad;
          ctx.fillRect(-10, -16, 20, 18);

          ctx.fillStyle = "#251a13";
          ctx.beginPath();
          ctx.moveTo(-16, -16);
          ctx.lineTo(16, -16);
          ctx.lineTo(10, -22);
          ctx.lineTo(-10, -22);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      });

      // 5. UPDATE & DRAW DRIFTING CHERRY BLOSSOM PETALS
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
        ctx.fillStyle = "rgba(255, 176, 157, 0.65)";
        
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 6. SUNSET GRADIENT EDGE SHADOWS
      const vignette = ctx.createRadialGradient(width/2, height/2, width/3, width/2, height/2, width/1.4);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(5, 4, 10, 0.45)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [ambience, activeTool]);

  // Click on Pond to Trigger action
  const handlePondClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    ripplesRef.current.push({
      x: clickX,
      y: clickY,
      radius: 4,
      maxRadius: 65,
      alpha: 0.85,
    });

    if (activeTool === "remove") {
      const threshold = 32;
      let closestIdx = -1;
      let closestDist = threshold;

      decorsRef.current.forEach((dec, idx) => {
        const dist = Math.hypot(dec.x - clickX, dec.y - clickY);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      if (closestIdx !== -1) {
        decorsRef.current.splice(closestIdx, 1);
        ripplesRef.current.push({
          x: clickX,
          y: clickY,
          radius: 2,
          maxRadius: 25,
          alpha: 0.7,
        });
      }
      return;
    }

    if (activeTool === "feed") {
      foodsRef.current.push(
        { x: clickX - 4, y: clickY, radius: 3, active: true },
        { x: clickX + 4, y: clickY - 6, radius: 2.5, active: true }
      );
    } else if (activeTool === "lotus") {
      decorsRef.current.push({
        x: clickX,
        y: clickY,
        type: "lotus",
        scale: Math.random() * 0.2 + 0.85,
        phase: Math.random() * Math.PI,
      });
      setSessionSprouts((prev) => prev + 1);
    } else if (activeTool === "lantern") {
      decorsRef.current.push({
        x: clickX,
        y: clickY,
        type: "lantern",
        scale: Math.random() * 0.15 + 0.9,
        phase: Math.random() * Math.PI,
      });
      setSessionSprouts((prev) => prev + 1);
    } else if (activeTool === "stone") {
      decorsRef.current.push({
        x: clickX,
        y: clickY,
        type: "stone",
        scale: Math.random() * 0.3 + 0.95,
        phase: 0,
      });
      setSessionSprouts((prev) => prev + 1);
    }
  };

  const handleMouseMoveCanvas = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mousePosRef.current.x = e.clientX - rect.left;
    mousePosRef.current.y = e.clientY - rect.top;
  };

  // Synthesized Soundscape Player
  const startSoundscape = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const mainVolume = ctx.createGain();
      mainVolume.gain.value = 0.75;
      mainVolume.connect(ctx.destination);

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
      filter.frequency.value = 1000;
      filter.Q.value = 0.55;

      const rainVolume = ctx.createGain();
      rainVolume.gain.value = ambience === "rain" ? 0.045 : 0.005;
      gainNodesRef.current.rain = rainVolume;

      noise.connect(filter);
      filter.connect(rainVolume);
      rainVolume.connect(mainVolume);
      noise.start();
      noiseSourceRef.current = noise;

      const playPondChord = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lpf = ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.value = freq;

        lpf.type = "lowpass";
        lpf.frequency.value = 450;

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.045, start + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.3);

        osc.connect(gain);
        gain.connect(lpf);
        lpf.connect(mainVolume);

        osc.start(start);
        osc.stop(start + dur);
      };

      const chords = {
        rain: [130.81, 164.81, 196.00, 246.94], // Cmaj7
        forest: [146.83, 196.00, 246.94, 293.66], // Gmaj7
        temple: [164.81, 220.00, 261.63, 329.63], // Am7
        crickets: [220.00, 261.63, 329.63, 392.00], // C6/A-min
      };

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "suspended") return;
        const now = ctx.currentTime;
        const currentChord = chords[ambience];
        currentChord.forEach((freq) => {
          playPondChord(freq, now, 3.8);
        });
      };

      tick();
      oscIntervalRef.current = window.setInterval(tick, 4000);
      setAudioPlaying(true);
    } catch (e) {
      console.error("Zen soundscape start failed", e);
    }
  };

  const stopSoundscape = () => {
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
    gainNodesRef.current = {};
    setAudioPlaying(false);
  };

  useEffect(() => {
    if (audioPlaying) {
      stopSoundscape();
      startSoundscape();
    }
  }, [ambience]);

  const handleToggleAudio = () => {
    if (audioPlaying) {
      stopSoundscape();
    } else {
      startSoundscape();
    }
  };

  return (
    <div className="relative w-full h-[620px] rounded-[2.5rem] bg-[#0c0d23] border border-white/5 overflow-hidden flex flex-col justify-between shadow-2xl z-10 select-none">
      
      {/* A. Zen Garden Sunset overlay branches borders */}
      <div className="absolute inset-x-0 top-0 h-28 pointer-events-none bg-gradient-to-b from-[#18152c]/50 to-transparent z-20" />
      <div className="absolute top-4 left-6 pointer-events-none z-20 opacity-30 text-[#ebb09d] text-xs font-semibold tracking-widest uppercase">
        🎌 Zen Koi Pond
      </div>

      {/* B. Floating Back button */}
      <div className="absolute top-6 left-6 z-30">
        <button
          onClick={() => {
            stopSoundscape();
            if (sessionSprouts > 0) {
              completeSession();
            }
            onExit();
          }}
          className="rounded-full w-10 h-10 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-foreground flex items-center justify-center transition-all shadow-md cursor-pointer"
          title="Return to Garden"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* D. Main Interactive Canvas Pond (90%+ Screen Area) */}
      <div className="flex-1 w-full relative">
        <canvas 
          ref={canvasRef} 
          onClick={handlePondClick}
          onMouseMove={handleMouseMoveCanvas}
          className="w-full h-full block cursor-crosshair"
        />
      </div>

      {/* E. FLOATING INVENTORY & DECORATION CONTROL BAR */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 w-full max-w-lg px-4 pointer-events-none">
        
        {/* Tooltip hint */}
        <span className="text-[10px] uppercase tracking-widest text-[#ebb09d]/75 font-semibold bg-black/40 backdrop-blur px-3 py-1 rounded-full shadow border border-white/5">
          {activeTool === "feed" && "🍽 Tap pond to drop food pellets"}
          {activeTool === "lotus" && "🪷 Tap pond to grow blooming lotuses"}
          {activeTool === "lantern" && "🏮 Tap pond to float glowing paper lanterns"}
          {activeTool === "stone" && "🪨 Tap pond to place smooth river stones"}
          {activeTool === "remove" && "🗑 Tap placed decorations to remove them"}
        </span>

        {/* Toolbar panel */}
        <div className="glass-premium rounded-2xl p-1.5 flex items-center gap-1.5 shadow-xl pointer-events-auto w-full justify-between">
          <div className="flex items-center gap-1">
            {[
              { id: "feed", label: "Feed Fish", icon: "🍽" },
              { id: "lotus", label: "+ Lotus", icon: "🪷" },
              { id: "lantern", label: "+ Lantern", icon: "🏮" },
              { id: "stone", label: "+ Stone", icon: "🪨" },
              { id: "remove", label: "Remove", icon: "🗑" },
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
            <button
              onClick={handleToggleAudio}
              className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                audioPlaying ? "bg-accent/20 text-accent border border-accent/20" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
              title="Toggle Ambience Music"
            >
              <Volume2 className="w-4 h-4" />
            </button>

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
              <option value="crickets">🌙 Lofi Piano</option>
            </select>
          </div>

        </div>

      </div>

    </div>
  );
}
