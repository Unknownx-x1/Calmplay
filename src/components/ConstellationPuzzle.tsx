import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft, Star, Heart } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface ConstellationPuzzleProps {
  onExit: () => void;
}

interface ConstellationStar {
  id: number;
  x: number;
  y: number;
  label: string;
}

interface Connection {
  from: number;
  to: number;
}

interface ConstellationData {
  id: string;
  name: string;
  stars: ConstellationStar[];
  connections: Connection[];
  reflection: string;
  outlineColor: string;
  vectorDraw?: (ctx: CanvasRenderingContext2D) => void;
}

export function ConstellationPuzzle({ onExit }: ConstellationPuzzleProps) {
  const { completeSession } = useAuth();

  // Constellation database
  const constellations: ConstellationData[] = [
    {
      id: "butterfly",
      name: "The Cosmic Butterfly",
      outlineColor: "rgba(255, 176, 157, 0.45)", // Peach glow
      stars: [
        { id: 0, x: 400, y: 150, label: "Aura" },
        { id: 1, x: 400, y: 350, label: "Root" },
        { id: 2, x: 260, y: 180, label: "Lumina" },
        { id: 3, x: 280, y: 300, label: "Vesper" },
        { id: 4, x: 540, y: 180, label: "Solis" },
        { id: 5, x: 520, y: 300, label: "Nova" },
        { id: 6, x: 400, y: 245, label: "Cor" },
      ],
      connections: [
        { from: 0, to: 2 },
        { from: 2, to: 3 },
        { from: 3, to: 1 },
        { from: 1, to: 5 },
        { from: 5, to: 4 },
        { from: 4, to: 0 },
        { from: 0, to: 6 },
        { from: 6, to: 1 },
      ],
      reflection: "You don't have to bloom all at once.",
      vectorDraw: (ctx) => {
        // Draw elegant glowing butterfly wings
        ctx.strokeStyle = "rgba(255, 176, 157, 0.2)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(400, 245);
        ctx.bezierCurveTo(240, 110, 200, 240, 280, 300);
        ctx.bezierCurveTo(240, 350, 320, 360, 400, 245);
        ctx.bezierCurveTo(480, 360, 560, 350, 520, 300);
        ctx.bezierCurveTo(600, 240, 560, 110, 400, 245);
        ctx.stroke();
      }
    },
    {
      id: "whale",
      name: "The Celestial Whale",
      outlineColor: "rgba(152, 217, 177, 0.45)", // Mint glow
      stars: [
        { id: 0, x: 180, y: 250, label: "Nadus" },
        { id: 1, x: 290, y: 180, label: "Mira" },
        { id: 2, x: 440, y: 190, label: "Deneb" },
        { id: 3, x: 560, y: 220, label: "Spica" },
        { id: 4, x: 640, y: 170, label: "Polaris" },
        { id: 5, x: 640, y: 280, label: "Vega" },
        { id: 6, x: 470, y: 290, label: "Altair" },
        { id: 7, x: 320, y: 300, label: "Sirius" },
      ],
      connections: [
        { from: 0, to: 1 },
        { from: 1, to: 2 },
        { from: 2, to: 3 },
        { from: 3, to: 4 },
        { from: 3, to: 5 },
        { from: 3, to: 6 },
        { from: 6, to: 7 },
        { from: 7, to: 0 },
        { from: 2, to: 6 },
      ],
      reflection: "Some paths only become visible when you slow down.",
      vectorDraw: (ctx) => {
        ctx.strokeStyle = "rgba(152, 217, 177, 0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // Draw smooth whale body curves
        ctx.moveTo(180, 250);
        ctx.quadraticCurveTo(290, 140, 440, 190);
        ctx.quadraticCurveTo(520, 210, 560, 220);
        ctx.lineTo(640, 170);
        ctx.quadraticCurveTo(620, 225, 640, 280);
        ctx.lineTo(560, 220);
        ctx.quadraticCurveTo(470, 310, 320, 300);
        ctx.quadraticCurveTo(220, 290, 180, 250);
        ctx.stroke();
      }
    },
    {
      id: "lotus",
      name: "The Floating Lotus",
      outlineColor: "rgba(203, 195, 255, 0.45)", // Lavender glow
      stars: [
        { id: 0, x: 400, y: 340, label: "Veda" },
        { id: 1, x: 300, y: 280, label: "Lyra" },
        { id: 2, x: 500, y: 280, label: "Rigel" },
        { id: 3, x: 400, y: 260, label: "Brahma" },
        { id: 4, x: 350, y: 190, label: "Luna" },
        { id: 5, x: 450, y: 190, label: "Stella" },
        { id: 6, x: 400, y: 140, label: "Zen" },
      ],
      connections: [
        { from: 0, to: 1 },
        { from: 0, to: 2 },
        { from: 1, to: 3 },
        { from: 2, to: 3 },
        { from: 3, to: 4 },
        { from: 3, to: 5 },
        { from: 4, to: 6 },
        { from: 5, to: 6 },
        { from: 1, to: 4 },
        { from: 2, to: 5 },
      ],
      reflection: "Rest is also progress.",
      vectorDraw: (ctx) => {
        ctx.strokeStyle = "rgba(203, 195, 255, 0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // Draw overlapping flower leaves
        ctx.moveTo(400, 340);
        ctx.quadraticCurveTo(300, 340, 300, 280);
        ctx.quadraticCurveTo(350, 240, 400, 260);
        ctx.quadraticCurveTo(450, 240, 500, 280);
        ctx.quadraticCurveTo(500, 340, 400, 340);
        ctx.stroke();
      }
    }
  ];

  // Game states
  const [constellationIdx, setConstellationIdx] = useState(0);
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [madeConnections, setMadeConnections] = useState<Connection[]>([]);
  const [completed, setCompleted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const activeConstellation = constellations[constellationIdx];

  // References for Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const oscIntervalRef = useRef<number | null>(null);

  // Star connection drag refs
  const dragStartStarRef = useRef<ConstellationStar | null>(null);
  const dragCurrentPosRef = useRef<{ x: number; y: number } | null>(null);
  const hoverStarRef = useRef<ConstellationStar | null>(null);

  // Background particles stored in refs for 60fps loop
  const bgStarsRef = useRef<{ x: number; y: number; size: number; baseOpacity: number; speed: number; phase: number }[]>([]);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number; color: string }[]>([]);
  const cloudsRef = useRef<{ x: number; y: number; speed: number; scale: number; opacity: number }[]>([]);
  const firefliesRef = useRef<{ x: number; y: number; vx: number; vy: number; size: number; phase: number }[]>([]);
  const shootingStarRef = useRef<{ x: number; y: number; vx: number; vy: number; length: number; active: boolean } | null>(null);

  // Initialize Background particles once
  useEffect(() => {
    // Spawn 180 background blinking stars
    const bgStars: typeof bgStarsRef.current = [];
    for (let i = 0; i < 180; i++) {
      bgStars.push({
        x: Math.random() * 900,
        y: Math.random() * 500,
        size: Math.random() * 1.2 + 0.3,
        baseOpacity: Math.random() * 0.45 + 0.25,
        speed: Math.random() * 0.015 + 0.005,
        phase: Math.random() * 100,
      });
    }
    bgStarsRef.current = bgStars;

    // Spawn 4 soft giant clouds
    cloudsRef.current = [
      { x: 50, y: 60, speed: 0.04, scale: 1.4, opacity: 0.04 },
      { x: 450, y: 150, speed: 0.03, scale: 1.8, opacity: 0.03 },
      { x: -200, y: 260, speed: 0.025, scale: 1.2, opacity: 0.05 },
      { x: 700, y: 100, speed: 0.035, scale: 1.5, opacity: 0.02 },
    ];

    // Spawn 12 fireflies near bottom
    const fireflies: typeof firefliesRef.current = [];
    for (let i = 0; i < 12; i++) {
      fireflies.push({
        x: Math.random() * 900,
        y: Math.random() * 120 + 380, // lower part
        vx: (Math.random() * 2 - 1) * 0.15,
        vy: (Math.random() * 2 - 1) * 0.15,
        size: Math.random() * 2 + 1.5,
        phase: Math.random() * 100,
      });
    }
    firefliesRef.current = fireflies;

    // Start shooting star timer
    const spawnShootingStar = () => {
      shootingStarRef.current = {
        x: Math.random() * 500,
        y: Math.random() * 150,
        vx: Math.random() * 5 + 7,
        vy: Math.random() * 2 + 3,
        length: Math.random() * 45 + 30,
        active: true,
      };
      
      // Play a soft chiming sound when shooting star triggers
      if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
        playSynthNote(880, audioCtxRef.current.currentTime, 1.2, 0.015);
      }

      setTimeout(spawnShootingStar, Math.random() * 14000 + 9000);
    };
    setTimeout(spawnShootingStar, 6000);
  }, []);

  // Main Canvas Rendering Loop
  useEffect(() => {
    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Resize canvas to parent bounds
    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = canvas.parentElement?.clientHeight || 500;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const loop = () => {
      const width = canvas.width;
      const height = canvas.height;

      // 1. Draw Space background gradient (Deep navy-indigo to very dark violet)
      const spaceGrad = ctx.createLinearGradient(0, 0, 0, height);
      spaceGrad.addColorStop(0, "#060714");
      spaceGrad.addColorStop(0.65, "#0b0c1f");
      spaceGrad.addColorStop(1, "#181329");
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw blinking background stars
      const bgStars = bgStarsRef.current;
      bgStars.forEach((star) => {
        star.phase += star.speed;
        const opacity = star.baseOpacity + Math.sin(star.phase) * 0.25;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, opacity)})`;
        ctx.fillRect(star.x * (width / 900), star.y * (height / 500), star.size, star.size);
      });

      // 3. Draw shooting star streak
      const ss = shootingStarRef.current;
      if (ss && ss.active) {
        ss.x += ss.vx;
        ss.y += ss.vy;
        if (ss.x > width || ss.y > height) {
          ss.active = false;
        } else {
          // Draw trail
          const ssGrad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.length * 1.2, ss.y - ss.length * 0.6);
          ssGrad.addColorStop(0, "rgba(255,255,255,0.88)");
          ssGrad.addColorStop(0.4, "rgba(230,235,255,0.45)");
          ssGrad.addColorStop(1, "rgba(255,255,255,0)");

          ctx.strokeStyle = ssGrad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ss.x, ss.y);
          ctx.lineTo(ss.x - ss.length, ss.y - ss.length * 0.5);
          ctx.stroke();
        }
      }

      // 4. Draw clouds drifting
      const clouds = cloudsRef.current;
      ctx.fillStyle = "rgba(255, 255, 255, 1)";
      clouds.forEach((cloud) => {
        cloud.x += cloud.speed;
        if (cloud.x > width + 200) {
          cloud.x = -200;
        }
        ctx.save();
        ctx.translate(cloud.x, cloud.y * (height / 500));
        ctx.scale(cloud.scale, cloud.scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;
        
        // Draw puffy cloud path
        ctx.beginPath();
        ctx.arc(0, 0, 35, 0, Math.PI * 2);
        ctx.arc(30, -10, 30, 0, Math.PI * 2);
        ctx.arc(-30, -5, 28, 0, Math.PI * 2);
        ctx.arc(55, 5, 24, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // 5. Draw Aurora backdrop (soft waving curtain at the top)
      ctx.save();
      const wavePhase = Date.now() * 0.0003;
      const auroraGrad = ctx.createLinearGradient(0, 0, 0, 160);
      auroraGrad.addColorStop(0, "rgba(152, 217, 177, 0.08)"); // mint glow
      auroraGrad.addColorStop(1, "rgba(152, 217, 177, 0)");
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= width; x += 30) {
        const y = 40 + Math.sin(x * 0.004 + wavePhase) * 24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 6. Draw Silhouette Mountains at bottom
      ctx.save();
      // Far range
      ctx.fillStyle = "#04050e";
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height - 70);
      ctx.quadraticCurveTo(width * 0.25, height - 120, width * 0.45, height - 80);
      ctx.quadraticCurveTo(width * 0.7, height - 60, width, height - 90);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Near range
      ctx.fillStyle = "#010207";
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height - 40);
      ctx.quadraticCurveTo(width * 0.35, height - 85, width * 0.6, height - 55);
      ctx.quadraticCurveTo(width * 0.85, height - 75, width, height - 50);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 7. Draw completed Constellation Line Art when finished
      if (completed && activeConstellation.vectorDraw) {
        ctx.save();
        activeConstellation.vectorDraw(ctx);
        ctx.restore();
      }

      // 8. Draw Locked connections (Cosmic Threads)
      ctx.save();
      ctx.strokeStyle = completed ? activeConstellation.outlineColor : "rgba(255, 255, 255, 0.48)";
      ctx.lineWidth = completed ? 2.5 : 1.5;
      
      // Bloom glow filter when completed
      if (completed) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = activeConstellation.outlineColor;
      }

      madeConnections.forEach((conn) => {
        const fromStar = activeConstellation.stars.find((s) => s.id === conn.from);
        const toStar = activeConstellation.stars.find((s) => s.id === conn.to);
        if (fromStar && toStar) {
          ctx.beginPath();
          ctx.moveTo(fromStar.x * (width / 800), fromStar.y * (height / 500));
          ctx.lineTo(toStar.x * (width / 800), toStar.y * (height / 500));
          ctx.stroke();
        }
      });
      ctx.restore();

      // 9. Draw current dragging line
      if (dragStartStarRef.current && dragCurrentPosRef.current) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 235, 150, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(255, 235, 150, 0.5)";
        
        ctx.beginPath();
        ctx.moveTo(
          dragStartStarRef.current.x * (width / 800),
          dragStartStarRef.current.y * (height / 500)
        );
        ctx.lineTo(dragCurrentPosRef.current.x, dragCurrentPosRef.current.y);
        ctx.stroke();
        ctx.restore();
      }

      // 10. DRAW PUZZLE CONSTELLATION STARS
      const timePhase = Date.now() * 0.002;
      activeConstellation.stars.forEach((star) => {
        const starX = star.x * (width / 800);
        const starY = star.y * (height / 500);

        const isHovered = hoverStarRef.current?.id === star.id;
        const isDraggedSource = dragStartStarRef.current?.id === star.id;

        // Slow pulsing diameter
        const pulse = Math.sin(timePhase + star.id) * 1.5 + 4.5;
        const r = isHovered ? 8 : isDraggedSource ? 7 : pulse;

        ctx.save();
        ctx.translate(starX, starY);

        // Outer glow
        const glowGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 3);
        glowGrad.addColorStop(0, completed ? activeConstellation.outlineColor : "rgba(255, 255, 255, 0.4)");
        glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Core star
        ctx.fillStyle = completed ? "#ffffff" : isHovered ? "#fffeb8" : "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // Text label
        if (isHovered && !completed) {
          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.font = "font-medium 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(star.label, 0, -r - 5);
        }

        ctx.restore();
      });

      // 11. DRAW DRIFTING FIREFLIES
      const fireflies = firefliesRef.current;
      fireflies.forEach((ff) => {
        ff.phase += 0.015;
        // Float drift
        ff.x += ff.vx;
        ff.y += ff.vy;

        // Boundary reflection
        if (ff.x < 10) ff.vx += 0.02;
        if (ff.x > width - 10) ff.vx -= 0.02;
        if (ff.y < height - 150) ff.vy += 0.02;
        if (ff.y > height - 10) ff.vy -= 0.02;

        const glowSize = ff.size * (1.6 + Math.sin(ff.phase) * 0.4);
        ctx.save();
        ctx.translate(ff.x, ff.y);
        
        const ffGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, glowSize * 2.8);
        ffGrad.addColorStop(0, "rgba(152, 217, 177, 0.35)"); // warm green-yellow
        ffGrad.addColorStop(1, "rgba(152, 217, 177, 0)");
        ctx.fillStyle = ffGrad;
        ctx.beginPath();
        ctx.arc(0, 0, glowSize * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fffeb8";
        ctx.beginPath();
        ctx.arc(0, 0, ff.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 12. DRAW EXPLOSION PARTICLES (On completion)
      const parts = particlesRef.current;
      particlesRef.current = parts.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.012;
        if (p.alpha <= 0) return false;

        ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [completed, constellationIdx, madeConnections]);

  // Click & Drag event listeners
  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    if (completed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if clicked close to a star
    const width = canvas.width;
    const height = canvas.height;

    const clickedStar = activeConstellation.stars.find((star) => {
      const starX = star.x * (width / 800);
      const starY = star.y * (height / 500);
      const dist = Math.hypot(starX - clickX, starY - clickY);
      return dist < 18;
    });

    if (clickedStar) {
      dragStartStarRef.current = clickedStar;
      dragCurrentPosRef.current = { x: clickX, y: clickY };
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    const currY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;

    // Track star hover
    const foundHover = activeConstellation.stars.find((star) => {
      const starX = star.x * (width / 800);
      const starY = star.y * (height / 500);
      const dist = Math.hypot(starX - currX, starY - currY);
      return dist < 22;
    });
    hoverStarRef.current = foundHover || null;

    if (dragStartStarRef.current) {
      dragCurrentPosRef.current = { x: currX, y: currY };
    }
  };

  const handleMouseUp = () => {
    if (!dragStartStarRef.current || !dragCurrentPosRef.current) {
      dragStartStarRef.current = null;
      dragCurrentPosRef.current = null;
      return;
    }

    const startStar = dragStartStarRef.current;
    const endStar = hoverStarRef.current;

    if (endStar && endStar.id !== startStar.id) {
      // Check if this connection is a valid link in active constellation
      const isValid = activeConstellation.connections.some((conn) => {
        return (
          (conn.from === startStar.id && conn.to === endStar.id) ||
          (conn.from === endStar.id && conn.to === startStar.id)
        );
      });

      // Check if it's already made
      const isAlreadyMade = madeConnections.some((conn) => {
        return (
          (conn.from === startStar.id && conn.to === endStar.id) ||
          (conn.from === endStar.id && conn.to === startStar.id)
        );
      });

      if (isValid && !isAlreadyMade) {
        const newConn = { from: startStar.id, to: endStar.id };
        const nextConnections = [...madeConnections, newConn];
        setMadeConnections(nextConnections);

        // Play positive chime note
        if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
          const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];
          const chosenNote = notes[nextConnections.length % notes.length];
          playSynthNote(chosenNote, audioCtxRef.current.currentTime, 1.4, 0.05);
        }

        // Check if constellation is completed
        const isComplete = nextConnections.length === activeConstellation.connections.length;
        if (isComplete) {
          triggerCompletionEffects();
        }
      }
    }

    dragStartStarRef.current = null;
    dragCurrentPosRef.current = null;
  };

  // Completion burst particles & timers
  const triggerCompletionEffects = () => {
    setCompleted(true);
    setDiscoveredCount((prev) => prev + 1);

    // Spawn 50 glowing explosion particles
    const canvas = canvasRef.current;
    if (canvas) {
      const width = canvas.width;
      const height = canvas.height;
      const particles: typeof particlesRef.current = [];

      activeConstellation.stars.forEach((star) => {
        const starX = star.x * (width / 800);
        const starY = star.y * (height / 500);

        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const velocity = Math.random() * 2.2 + 0.8;
          particles.push({
            x: starX,
            y: starY,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            r: Math.random() * 1.8 + 1.2,
            alpha: 0.95,
            color: activeConstellation.outlineColor.replace("0.45", "ALPHA"),
          });
        }
      });
      particlesRef.current = particles;
    }

    // Play final harmonic chord swelling
    if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
      const chord = [220.00, 261.63, 329.63, 392.00]; // Am7 swell
      const now = audioCtxRef.current.currentTime;
      chord.forEach((freq, idx) => {
        playSynthNote(freq, now + idx * 0.12, 3.8, 0.045);
      });
    }

    // Wait 5 seconds, then load the next constellation
    setTimeout(() => {
      setCompleted(false);
      setMadeConnections([]);
      setConstellationIdx((prev) => (prev + 1) % constellations.length);
    }, 5500);
  };

  // Web Audio Chime synthesizer
  const playSynthNote = (freq: number, start: number, dur: number, gainVol: number = 0.04) => {
    if (!audioCtxRef.current) return;
    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      const delay = audioCtxRef.current.createDelay();
      const delayGain = audioCtxRef.current.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(gainVol, start + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.1);

      delay.delayTime.value = 0.35;
      delayGain.gain.value = 0.28; // echo feedback

      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);

      // Simple feedback loop for soft echoing chimes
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
      mainVolume.gain.value = 0.75;
      mainVolume.connect(ctx.destination);

      const playPluck = (freq: number, start: number, dur: number) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.035, start + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur - 0.2);
        osc.connect(gain);
        gain.connect(mainVolume);
        osc.start(start);
        osc.stop(start + dur);
      };

      // Soft ambient backing space pad (Cmaj9 arpeggio loops)
      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "suspended") return;
        const now = ctx.currentTime;
        const currentChord = [130.81, 196.00, 246.94, 329.63, 392.00]; // Cmaj9 swell
        currentChord.forEach((freq, idx) => {
          playPluck(freq, now + idx * 0.15, 4.5);
        });
      };

      tick();
      oscIntervalRef.current = window.setInterval(tick, 6000);
      setAudioPlaying(true);
    } catch (e) {
      console.error("Constellation audio setup failed", e);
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

  // Exit cleanup
  const handleExit = () => {
    stopAudioEngine();
    if (discoveredCount > 0) {
      completeSession();
    }
    onExit();
  };

  return (
    <div className="relative w-full h-[620px] rounded-[2.5rem] bg-[#05060d] border border-white/5 overflow-hidden flex flex-col justify-between shadow-2xl z-10 select-none">
      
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

          <div className="glass-premium rounded-full px-4 py-2 text-[10px] uppercase tracking-wider font-bold text-[#ffeb96] flex items-center gap-1.5 shadow-md">
            <Star className="w-3.5 h-3.5 animate-pulse fill-current" />
            <span>Discovered: {discoveredCount}</span>
          </div>
        </div>

      </header>

      {/* 2. Interactive Canvas */}
      <div className="flex-1 w-full relative">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="w-full h-full block cursor-pointer"
        />

        {/* Constellation Name Title (Disappears when completed to let reflection shine) */}
        <AnimatePresence>
          {!completed && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 0.7, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-x-0 top-20 text-center pointer-events-none z-20"
            >
              <h2 className="text-xs font-light uppercase tracking-widest text-[#fffae6]">
                {activeConstellation.name}
              </h2>
              <p className="text-[10px] font-thin text-muted-foreground mt-1">
                Drag cosmic threads between stars to paint the sky
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Elegant Story Reveal Overlay */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#05060d]/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-8 z-20 pointer-events-none"
            >
              <motion.div
                initial={{ scale: 0.96, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 8 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="max-w-md flex flex-col items-center gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <Star className="w-5 h-5 animate-pulse" />
                </div>
                <h4 className="text-[10px] uppercase tracking-widest text-[#ebb09d] font-semibold mt-1">
                  Sky Harmonized
                </h4>
                <p className="text-lg font-light italic text-[#fffae6] tracking-wide leading-relaxed px-4">
                  “ {activeConstellation.reflection} ”
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
