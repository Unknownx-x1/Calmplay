import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowLeft, Trash2, Sun, Moon, CloudRain, Sunset, Sliders, X, Play } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface WindChimesProps {
  onExit: () => void;
}

type Weather = "sunny" | "sunset" | "rain" | "moonlight";
type ChimeMaterial = "glass" | "bamboo" | "crystal" | "bronze" | "ceramic" | "wood" | "metal";

interface Chime {
  id: number;
  x: number; // beam horizontal coordinate (100 to 700)
  length: number; // hanging length (120 to 280)
  thickness: number; // width (6 to 18)
  material: ChimeMaterial;
  angle: number; // pendulum angle
  angularVel: number; // angular velocity
  fundamental: number; // base frequency (Hz)
  lastStruck: number; // cooldown timestamp
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  type: "leaf" | "petal" | "rain" | "firefly" | "sparkle";
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function WindChimes({ onExit }: WindChimesProps) {
  const { completeSession } = useAuth();

  // Sandbox states
  const [weather, setWeather] = useState<Weather>("sunny");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [selectedChimeId, setSelectedChimeId] = useState<number | null>(null);
  const [chimesCount, setChimesCount] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  // References for Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainVolumeRef = useRef<GainNode | null>(null);
  const backingRainRef = useRef<AudioBufferSourceNode | null>(null);

  // Sandbox Chimes state (Starts EMPTY as requested)
  const [chimes, setChimes] = useState<Chime[]>([]);
  const chimesRef = useRef<Chime[]>([]);
  useEffect(() => {
    chimesRef.current = chimes;
  }, [chimes]);

  // Mouse tracking ref for wind generation
  const mousePosRef = useRef({ x: 0, y: 0, lastX: 0, lastY: 0, active: false });
  const selectedChimeRef = useRef<Chime | null>(null);

  // Dragging placement state
  const dragRef = useRef<{
    chimeId: number;
    offsetX: number;
  } | null>(null);

  // Particle systems & environmental sways
  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const lanternGlowRef = useRef(0.2); // pulses on chime hits

  // Spawn weather particles (leaf/petal/rain/firefly)
  useEffect(() => {
    particlesRef.current = [];
    const count = weather === "rain" ? 40 : weather === "moonlight" ? 15 : 10;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push(spawnParticle(weather));
    }
  }, [weather]);

  const spawnParticle = (w: Weather): Particle => {
    const canvas = canvasRef.current;
    const wWidth = canvas ? canvas.width : 800;
    const wHeight = canvas ? canvas.height : 500;
    if (w === "rain") {
      return {
        x: Math.random() * wWidth,
        y: Math.random() * -wHeight,
        vx: Math.random() * 0.4 - 0.2,
        vy: Math.random() * 4.0 + 5.0,
        size: Math.random() * 1.5 + 0.8,
        alpha: Math.random() * 0.5 + 0.15,
        color: "rgba(174, 219, 240, ALPHA)",
        type: "rain",
      };
    } else if (w === "moonlight") {
      return {
        x: Math.random() * wWidth,
        y: Math.random() * wHeight,
        vx: (Math.random() * 2 - 1) * 0.15,
        vy: (Math.random() * 2 - 1) * 0.15,
        size: Math.random() * 2.2 + 1.0,
        alpha: Math.random() * 0.6 + 0.25,
        color: "rgba(152, 245, 177, ALPHA)",
        type: "firefly",
      };
    } else if (w === "sunset") {
      return {
        x: Math.random() * wWidth,
        y: Math.random() * -100,
        vx: Math.random() * 0.35 + 0.2,
        vy: Math.random() * 0.5 + 0.55,
        size: Math.random() * 4 + 4,
        alpha: Math.random() * 0.5 + 0.25,
        color: "rgba(224, 117, 72, ALPHA)",
        type: "leaf",
      };
    } else {
      return {
        x: Math.random() * wWidth,
        y: Math.random() * -100,
        vx: Math.random() * 0.3 + 0.15,
        vy: Math.random() * 0.4 + 0.4,
        size: Math.random() * 3.5 + 3.0,
        alpha: Math.random() * 0.65 + 0.2,
        color: "rgba(255, 176, 157, ALPHA)",
        type: "petal",
      };
    }
  };

  // Helper: line segment distance checks for collisions
  const getTubeCoords = (chime: Chime, beamY: number, widthScale: number) => {
    const startX = chime.x * widthScale;
    const startY = beamY + chime.length * 0.2;
    const endX = startX + Math.sin(chime.angle) * (chime.length * 0.75);
    const endY = startY + Math.cos(chime.angle) * (chime.length * 0.75);
    return { startX, startY, endX, endY };
  };

  const distToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
    const l2 = Math.hypot(x2 - x1, y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  };

  // Main 60fps Loop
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

      // 1. Draw weather background gradients
      const wGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (weather === "sunny") {
        wGrad.addColorStop(0, "#080918");
        wGrad.addColorStop(0.55, "#14112c");
        wGrad.addColorStop(1, "#311828");
      } else if (weather === "sunset") {
        wGrad.addColorStop(0, "#05040f");
        wGrad.addColorStop(0.55, "#170c1d");
        wGrad.addColorStop(1, "#36141d");
      } else if (weather === "rain") {
        wGrad.addColorStop(0, "#030409");
        wGrad.addColorStop(0.6, "#0b0c14");
        wGrad.addColorStop(1, "#131620");
      } else if (weather === "moonlight") {
        wGrad.addColorStop(0, "#02030a");
        wGrad.addColorStop(0.55, "#060914");
        wGrad.addColorStop(1, "#0a0e20");
      }
      ctx.fillStyle = wGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw koi pond simulation area at the bottom
      ctx.save();
      const pondY = height * 0.72;
      const pondGrad = ctx.createLinearGradient(0, pondY, 0, height);
      pondGrad.addColorStop(0, "rgba(20, 25, 42, 0.65)");
      pondGrad.addColorStop(1, "rgba(8, 10, 20, 0.9)");
      ctx.fillStyle = pondGrad;
      ctx.fillRect(0, pondY, width, height - pondY);
      
      // Pond outline stone bridge
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, pondY);
      ctx.lineTo(width, pondY);
      ctx.stroke();
      ctx.restore();

      // 3. DRAW HANGING WOODEN BEAM
      ctx.save();
      ctx.fillStyle = "rgba(4, 3, 8, 0.4)";
      ctx.fillRect(80, 102, width - 160, 16);
      
      const beamGrad = ctx.createLinearGradient(0, 96, 0, 112);
      beamGrad.addColorStop(0, "#4a3325");
      beamGrad.addColorStop(0.4, "#2e1e14");
      beamGrad.addColorStop(1, "#1f140d");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(80, 96, width - 160, 16);
      ctx.restore();

      // 4. MOUSE MAPPED SWIPING WIND GENERATOR
      const mouse = mousePosRef.current;
      let dx = mouse.x - mouse.lastX;
      let dy = mouse.y - mouse.lastY;
      let mouseSpeed = Math.hypot(dx, dy);

      // Apply drag damping
      mouse.lastX = mouse.x;
      mouse.lastY = mouse.y;

      // 5. UPDATE & DRAW ACTIVE CHIMES
      const chimes = chimesRef.current;
      const beamY = 112; // bottom of beam

      chimes.forEach((chime) => {
        const cX = chime.x * (width / 800);
        
        // A. Apply swiping wind force if mouse moves close to chime line segment
        const segment = getTubeCoords(chime, beamY, width / 800);
        const distToMouse = distToSegment(mouse.x, mouse.y, segment.startX, segment.startY, segment.endX, segment.endY);
        
        if (distToMouse < 60 && mouseSpeed > 0.5) {
          const force = (1 - distToMouse / 60) * mouseSpeed * 0.0035;
          chime.angularVel += dx > 0 ? force : -force;
        }

        // B. Pendulum physics update
        const gravity = 0.0025;
        const damping = 0.988; // slow natural return
        chime.angularVel -= Math.sin(chime.angle) * gravity;
        chime.angularVel *= damping;
        chime.angle += chime.angularVel;
      });

      // C. Collisions check between adjacent chimes (Rage-free organic hits)
      for (let i = 0; i < chimes.length; i++) {
        for (let j = i + 1; j < chimes.length; j++) {
          const c1 = chimes[i];
          const c2 = chimes[j];
          
          const seg1 = getTubeCoords(c1, beamY, width / 800);
          const seg2 = getTubeCoords(c2, beamY, width / 800);
          
          // Check closest distance between the two lines segment
          const midX1 = (seg1.startX + seg1.endX) / 2;
          const midY1 = (seg1.startY + seg1.endY) / 2;
          const midX2 = (seg2.startX + seg2.endX) / 2;
          const midY2 = (seg2.startY + seg2.endY) / 2;
          const distance = Math.hypot(midX1 - midX2, midY1 - midY2);

          const combinedThickness = (c1.thickness + c2.thickness) * 1.35;
          if (distance < combinedThickness) {
            // Relieve overlapping: push them away
            const overlap = combinedThickness - distance;
            const pushDir = c1.x < c2.x ? -1 : 1;
            
            c1.angularVel += pushDir * overlap * 0.002;
            c2.angularVel -= pushDir * overlap * 0.002;

            // Trigger strike note if cooldown elapsed
            const now = time;
            if (now - c1.lastStruck > 0.4 && now - c2.lastStruck > 0.4) {
              c1.lastStruck = now;
              c2.lastStruck = now;

              // Play synthesized physical sound note
              if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
                const strikeForce = Math.min(0.3, Math.abs(c1.angularVel - c2.angularVel) * 12);
                playChimeNote(c1, strikeForce);
                playChimeNote(c2, strikeForce);
              }

              // Visual feedback pulse trigger
              lanternGlowRef.current = 0.85;

              // Spawn sparkle splash particles
              for (let p = 0; p < 6; p++) {
                const pAngle = Math.random() * Math.PI * 2;
                const spd = Math.random() * 1.5 + 0.5;
                particlesRef.current.push({
                  x: (midX1 + midX2) / 2,
                  y: (midY1 + midY2) / 2,
                  vx: Math.cos(pAngle) * spd,
                  vy: Math.sin(pAngle) * spd,
                  size: Math.random() * 1.5 + 0.8,
                  alpha: 0.9,
                  color: "rgba(255, 235, 150, ALPHA)",
                  type: "sparkle",
                });
              }

              // Ripple pond
              ripplesRef.current.push({
                x: (midX1 + midX2) / 2,
                y: pondY + Math.random() * 20,
                radius: 1,
                maxRadius: Math.random() * 30 + 20,
                alpha: 0.65,
              });
            }
          }
        }
      }

      // D. Draw each Chime
      chimes.forEach((chime) => {
        const cX = chime.x * (width / 800);
        const segment = getTubeCoords(chime, beamY, width / 800);

        ctx.save();
        ctx.translate(cX, beamY);
        ctx.rotate(chime.angle);

        // Core suspension Rope cord
        ctx.strokeStyle = "#806655";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, chime.length * 0.2);
        ctx.stroke();

        // Selected indicator guide ring
        if (selectedChimeId === chime.id) {
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 1.0;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(0, chime.length * 0.5, chime.length * 0.45, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Chime Body (textures depend on selection and material type)
        const bodyTopY = chime.length * 0.2;
        const bodyLen = chime.length * 0.75;
        const thick = chime.thickness;

        // Shadow offset
        ctx.save();
        ctx.translate(2.5, 2.5);
        ctx.strokeStyle = "rgba(4,3,8,0.24)";
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.moveTo(0, bodyTopY);
        ctx.lineTo(0, bodyTopY + bodyLen);
        ctx.stroke();
        ctx.restore();

        // Draw material body
        ctx.save();
        if (chime.material === "glass") {
          const glassGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          glassGrad.addColorStop(0, "rgba(174, 240, 219, 0.78)");
          glassGrad.addColorStop(0.5, "rgba(174, 219, 240, 0.35)");
          glassGrad.addColorStop(1, "rgba(174, 240, 219, 0.78)");
          ctx.fillStyle = glassGrad;
          ctx.fillRect(-thick/2, bodyTopY, thick, bodyLen);

          // Highlight gloss
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.fillRect(-thick/2 + 1.5, bodyTopY + 4, 1.2, bodyLen - 8);
        } 
        else if (chime.material === "bamboo") {
          const bamGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          bamGrad.addColorStop(0, "#8a755d");
          bamGrad.addColorStop(0.4, "#a8947d");
          bamGrad.addColorStop(1, "#635242");
          ctx.fillStyle = bamGrad;
          ctx.fillRect(-thick/2, bodyTopY, thick, bodyLen);

          // Nodes
          ctx.fillStyle = "#3b2e21";
          ctx.fillRect(-thick/2, bodyTopY + bodyLen * 0.35, thick, 2.5);
          ctx.fillRect(-thick/2, bodyTopY + bodyLen * 0.7, thick, 2.5);
        } 
        else if (chime.material === "crystal") {
          const cryGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          cryGrad.addColorStop(0, "rgba(255,255,255,0.85)");
          cryGrad.addColorStop(0.5, "rgba(203,195,255,0.4)");
          cryGrad.addColorStop(1, "rgba(255,255,255,0.85)");
          ctx.fillStyle = cryGrad;
          
          ctx.beginPath();
          ctx.moveTo(0, bodyTopY);
          ctx.lineTo(thick/2, bodyTopY + bodyLen * 0.85);
          ctx.lineTo(0, bodyTopY + bodyLen);
          ctx.lineTo(-thick/2, bodyTopY + bodyLen * 0.85);
          ctx.closePath();
          ctx.fill();
        } 
        else if (chime.material === "bronze") {
          const bellGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          bellGrad.addColorStop(0, "#524436");
          bellGrad.addColorStop(0.4, "#8a7058");
          bellGrad.addColorStop(1, "#362b21");
          ctx.fillStyle = bellGrad;
          ctx.fillRect(-thick/2, bodyTopY, thick, bodyLen);

          // Draw ring ridges
          ctx.fillStyle = "#261e16";
          ctx.fillRect(-thick/2, bodyTopY + 6, thick, 3);
          ctx.fillRect(-thick/2, bodyTopY + bodyLen - 9, thick, 3);
        }
        else if (chime.material === "ceramic") {
          const clayGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          clayGrad.addColorStop(0, "#ab6046");
          clayGrad.addColorStop(0.4, "#cf7d61");
          clayGrad.addColorStop(1, "#8c442d");
          ctx.fillStyle = clayGrad;
          
          ctx.beginPath();
          ctx.ellipse(0, bodyTopY + bodyLen * 0.5, thick * 0.8, bodyLen * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        else if (chime.material === "wood") {
          const woodGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          woodGrad.addColorStop(0, "#7d5d42");
          woodGrad.addColorStop(0.4, "#a17c5d");
          woodGrad.addColorStop(1, "#523b28");
          ctx.fillStyle = woodGrad;
          ctx.fillRect(-thick/2, bodyTopY, thick, bodyLen);
        }
        else if (chime.material === "metal") {
          // Sleek metal rods
          const metGrad = ctx.createLinearGradient(-thick/2, bodyTopY, thick/2, bodyTopY + bodyLen);
          metGrad.addColorStop(0, "#737582");
          metGrad.addColorStop(0.3, "#abaec2");
          metGrad.addColorStop(1, "#40424d");
          ctx.fillStyle = metGrad;
          ctx.fillRect(-thick/2, bodyTopY, thick, bodyLen);
        }
        ctx.restore();

        // Clapper cord
        ctx.strokeStyle = "#806655";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, bodyTopY + bodyLen);
        ctx.lineTo(0, chime.length * 1.1);
        ctx.stroke();

        // Hanging wooden windcatcher sail
        ctx.save();
        ctx.translate(0, chime.length * 1.1);
        ctx.fillStyle = chime.material === "bamboo" ? "#5a4538" : "rgba(255, 255, 255, 0.15)";
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(-6, 0, 12, 22);
        ctx.strokeRect(-6, 0, 12, 22);
        ctx.restore();

        ctx.restore();
      });

      // 6. UPDATE & DRAW WATER RIPPLES
      const ripples = ripplesRef.current;
      ripplesRef.current = ripples.filter((rip) => {
        rip.radius += 0.45;
        rip.alpha -= 0.012;
        if (rip.alpha <= 0 || rip.radius > rip.maxRadius) return false;

        ctx.strokeStyle = `rgba(255, 255, 255, ${rip.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(rip.x, rip.y, rip.radius, rip.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      });

      // 7. UPDATE & DRAW WEATHER PARTICLES
      const parts = particlesRef.current;
      particlesRef.current = parts.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === "rain") {
          if (p.y > height) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
          ctx.fillRect(p.x, p.y, p.size, p.size * 10);
        } 
        else if (p.type === "firefly") {
          p.alpha += (Math.random() * 2 - 1) * 0.05;
          p.alpha = Math.max(0.1, Math.min(0.85, p.alpha));
          if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
            p.x = Math.random() * width;
            p.y = Math.random() * height;
          }
          ctx.save();
          ctx.shadowBlur = 10;
          ctx.shadowColor = "rgba(152, 245, 177, 0.8)";
          ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } 
        else if (p.type === "sparkle") {
          p.alpha -= 0.022;
          if (p.alpha <= 0) return false;
          ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        else {
          // Petal/Leaf drift
          p.x += Math.sin(time + p.size) * 0.25;
          if (p.y > height || p.x > width) {
            p.y = -20;
            p.x = Math.random() * width - 100;
          }
          ctx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, Math.sin(time * 0.5 + p.size), 0, Math.PI * 2);
          ctx.fill();
        }
        return true;
      });

      // 8. LANTERN GLOW PULSES
      if (lanternGlowRef.current > 0.2) {
        lanternGlowRef.current -= 0.015;
      }
      
      // Draw pre-placed stone lantern on the deck
      ctx.save();
      const latX = width * 0.16;
      const latY = pondY - 40;
      
      // Glow pulse halo
      const glowGrad = ctx.createRadialGradient(latX, latY - 20, 1, latX, latY - 20, 30 * lanternGlowRef.current);
      glowGrad.addColorStop(0, "rgba(255, 230, 100, 0.85)");
      glowGrad.addColorStop(1, "rgba(255, 230, 100, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(latX, latY - 20, 30 * lanternGlowRef.current, 0, Math.PI * 2);
      ctx.fill();

      // Stone structure outline
      ctx.fillStyle = "#2f2e38";
      ctx.fillRect(latX - 10, latY, 20, 40); // post
      ctx.fillRect(latX - 18, latY - 10, 36, 10); // base
      ctx.fillRect(latX - 15, latY - 30, 30, 20); // screen
      ctx.fillStyle = "rgba(255,230,100,0.65)";
      ctx.fillRect(latX - 6, latY - 24, 12, 12); // lit window
      ctx.restore();

      // 9. EDGE SUNSET/RAIN SLATE VIGNETTE OVERLAY
      const vignette = ctx.createRadialGradient(width/2, height/2, width/3, width/2, height/2, width/1.3);
      if (weather === "rain") {
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, "rgba(5, 5, 12, 0.45)");
      } else if (weather === "sunset") {
        vignette.addColorStop(0, "rgba(224,117,72,0.02)");
        vignette.addColorStop(1, "rgba(25, 6, 12, 0.45)");
      } else {
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, "rgba(5, 4, 12, 0.3)");
      }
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
  }, [weather, selectedChimeId]);

  // Click & Edit Sandbox controls
  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (800 / canvas.width);
    const clickY = (e.clientY - rect.top) * (500 / canvas.height);

    const beamY = 112;
    const chimes = chimesRef.current;

    // Detect if clicked a chime head (to drag slide) or body (to select/edit)
    for (let i = 0; i < chimes.length; i++) {
      const chime = chimes[i];
      const cX = chime.x;
      const bodyTop = beamY + chime.length * 0.2;
      const bodyBottom = beamY + chime.length * 0.95;

      // Click head (slide positioning)
      if (Math.abs(clickX - cX) < 28 && clickY >= beamY && clickY <= bodyTop) {
        dragRef.current = { chimeId: chime.id, offsetX: clickX - cX };
        setSelectedChimeId(chime.id);
        return;
      }

      // Click body (select for customizer sliders)
      if (Math.abs(clickX - cX) < 28 && clickY >= bodyTop && clickY <= bodyBottom) {
        setSelectedChimeId(chime.id);
        return;
      }
    }

    // Clicked elsewhere on beam to add new selected material or clear selection
    setSelectedChimeId(null);
  };

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Update mouse position and trigger wind calculation variables
    mousePosRef.current.x = clickX;
    mousePosRef.current.y = clickY;
    mousePosRef.current.active = true;

    // Check if hovering over any chime
    const beamY = 112;
    const chimes = chimesRef.current;
    let hovering = false;
    const normX = clickX * (800 / canvas.width);
    const normY = clickY * (500 / canvas.height);
    for (let i = 0; i < chimes.length; i++) {
      const chime = chimes[i];
      const cX = chime.x;
      const bodyTop = beamY + chime.length * 0.2;
      const bodyBottom = beamY + chime.length * 1.1; // include clapper sail
      if (Math.abs(normX - cX) < 28 && normY >= beamY && normY <= bodyBottom) {
        hovering = true;
        break;
      }
    }
    setIsHovering(hovering);

    if (dragRef.current) {
      const scaleX = (e.clientX - rect.left) * (800 / canvas.width);
      const chimes = chimesRef.current;
      const chime = chimes.find((c) => c.id === dragRef.current?.chimeId);
      if (chime) {
        chime.x = Math.max(100, Math.min(700, scaleX - dragRef.current.offsetX));
      }
    }
  };

  const handleMouseUp = () => {
    if (dragRef.current) {
      setChimes([...chimesRef.current]);
    }
    dragRef.current = null;
  };

  // Add Chime item onto beam from inventory tray
  const handleAddChime = (material: ChimeMaterial) => {
    const chimes = chimesRef.current;
    if (chimes.length >= 7) return; // limit count

    // Find center coordinate or vacant spots
    const xPositions = chimes.map((c) => c.x);
    let newX = 220;
    while (xPositions.some((x) => Math.abs(x - newX) < 45) && newX < 680) {
      newX += 45;
    }

    const defaultFreqs = {
      glass: 523.25, // C5
      bamboo: 220.00, // A3
      crystal: 440.00, // A4
      bronze: 261.63, // C4
      ceramic: 293.66, // D4
      wood: 196.00, // G3
      metal: 392.00, // G4
    };

    const newChime: Chime = {
      id: Date.now(),
      x: newX,
      length: 190,
      thickness: material === "bamboo" ? 11 : material === "bronze" ? 12 : 8,
      material,
      angle: 0,
      angularVel: 0.05, // minor starting impulse sway
      fundamental: defaultFreqs[material],
      lastStruck: 0,
    };

    setChimes((prev) => [...prev, newChime]);
    setSelectedChimeId(newChime.id);
    setChimesCount(chimes.length + 1);

    if (audioCtxRef.current && audioCtxRef.current.state !== "suspended") {
      playChimeNote(newChime, 0.15);
    }
  };

  // Delete specific chime
  const handleDeleteChime = (id: number) => {
    setChimes((prev) => prev.filter((c) => c.id !== id));
    setSelectedChimeId(null);
    setChimesCount(chimes.length - 1);
  };

  // Synthesizer Engine (Frequency pitches derived dynamically by chime length)
  const playChimeNote = (chime: Chime, force: number) => {
    if (!audioCtxRef.current || !mainVolumeRef.current) return;
    const ctx = audioCtxRef.current;
    const start = ctx.currentTime;

    // Pitch logic: longer tubes produce lower pitches, shorter tubes produce higher pitches
    // Base fundamental frequency scales inversely with length
    const pitchFactor = 190 / chime.length;
    const targetFreq = chime.fundamental * pitchFactor;
    const vol = Math.max(0.005, Math.min(0.07, force * 0.18));

    try {
      if (chime.material === "bronze" || chime.material === "metal") {
        // Rich metal additive chime (fundamental + inharmonic components + delayed resonances)
        const partials = [1.0, 1.48, 2.1, 2.76];
        const partialGains = [1.0, 0.5, 0.3, 0.1];
        
        partials.forEach((part, idx) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = targetFreq * part;

          gainNode.gain.setValueAtTime(0, start);
          gainNode.gain.linearRampToValueAtTime(vol * partialGains[idx], start + 0.12);
          
          // Resonance decay modulated by chime thickness
          const decay = (chime.thickness / 10) * 2.8;
          gainNode.gain.exponentialRampToValueAtTime(0.0001, start + decay - idx * 0.35);

          osc.connect(gainNode);
          gainNode.connect(mainVolumeRef.current!);
          osc.start(start);
          osc.stop(start + decay + 0.2);
        });
      } 
      else if (chime.material === "glass") {
        // Shimmering crystalline glass sweep
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(targetFreq, start);
        osc.frequency.exponentialRampToValueAtTime(targetFreq * 1.05, start + 0.1);

        gainNode.gain.setValueAtTime(0, start);
        gainNode.gain.linearRampToValueAtTime(vol * 1.1, start + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

        osc.connect(gainNode);
        gainNode.connect(mainVolumeRef.current!);
        osc.start(start);
        osc.stop(start + 1.3);
      } 
      else if (chime.material === "bamboo" || chime.material === "wood") {
        // Hollow woody knock (fast envelope, lowpass filters)
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = "triangle";
        osc.frequency.value = targetFreq;

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(targetFreq * 1.6, start);
        filter.frequency.exponentialRampToValueAtTime(targetFreq, start + 0.18);
        filter.Q.value = 5.0;

        gainNode.gain.setValueAtTime(0, start);
        gainNode.gain.linearRampToValueAtTime(vol * 1.3, start + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(mainVolumeRef.current!);
        osc.start(start);
        osc.stop(start + 0.4);
      } 
      else if (chime.material === "crystal") {
        // High sparkling notes with delay echos
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const delay = ctx.createDelay();
        const delayGain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.value = targetFreq * 1.25;

        gainNode.gain.setValueAtTime(0, start);
        gainNode.gain.linearRampToValueAtTime(vol * 0.9, start + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);

        delay.delayTime.value = 0.28;
        delayGain.gain.value = 0.28;

        osc.connect(gainNode);
        gainNode.connect(mainVolumeRef.current!);

        gainNode.connect(delay);
        delay.connect(delayGain);
        delayGain.connect(mainVolumeRef.current!);

        osc.start(start);
        osc.stop(start + 2.0);
      } 
      else if (chime.material === "ceramic") {
        // Earthy warm clay chime
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = "triangle";
        osc.frequency.value = targetFreq * 0.95;

        filter.type = "lowpass";
        filter.frequency.value = 350;

        gainNode.gain.setValueAtTime(0, start);
        gainNode.gain.linearRampToValueAtTime(vol * 1.0, start + 0.12);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(mainVolumeRef.current!);
        osc.start(start);
        osc.stop(start + 0.9);
      }
    } catch {}
  };

  const startAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const mainVolume = ctx.createGain();
      mainVolume.gain.value = 0.8;
      mainVolume.connect(ctx.destination);
      mainVolumeRef.current = mainVolume;

      // Soft rain sound buffer source
      if (weather === "rain") {
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const rainSource = ctx.createBufferSource();
        rainSource.buffer = noiseBuffer;
        rainSource.loop = true;

        const rainFilter = ctx.createBiquadFilter();
        rainFilter.type = "lowpass";
        rainFilter.frequency.value = 450;

        const rainGain = ctx.createGain();
        rainGain.gain.value = 0.038;

        rainSource.connect(rainFilter);
        rainFilter.connect(rainGain);
        rainGain.connect(mainVolume);
        rainSource.start();
        backingRainRef.current = rainSource;
      }

      setAudioPlaying(true);
    } catch (e) {
      console.error("Audio Context setup failed", e);
    }
  };

  const stopAudioEngine = () => {
    if (backingRainRef.current) {
      try { backingRainRef.current.stop(); } catch {}
      backingRainRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    mainVolumeRef.current = null;
    setAudioPlaying(false);
  };

  const handleToggleAudio = () => {
    if (audioPlaying) {
      stopAudioEngine();
    } else {
      startAudioEngine();
    }
  };

  const handleToggleWeather = (w: Weather) => {
    setWeather(w);
    if (audioPlaying) {
      stopAudioEngine();
      setTimeout(() => {
        setWeather(w);
        startAudioEngine();
      }, 80);
    }
  };

  const handleExit = () => {
    stopAudioEngine();
    if (chimesRef.current.length > 0) {
      completeSession();
    }
    onExit();
  };

  // Fetch the currently selected chime for customizer bindings
  const currentSelectedChime = chimes.find((c) => c.id === selectedChimeId);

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
            title="Toggle Audio Synthesizer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

      </header>

      {/* 2. Interactive Customizer Panel (Left Floating CARD) */}
      <AnimatePresence>
        {currentSelectedChime && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute left-6 top-24 w-64 glass-premium rounded-[1.8rem] p-5 shadow-xl border border-white/5 z-40 flex flex-col gap-4 text-left"
          >
            <div className="flex justify-between items-center">
              <h4 className="text-xs uppercase tracking-widest font-bold text-[#ebb09d]">
                Configure Chime
              </h4>
              <button
                onClick={() => setSelectedChimeId(null)}
                className="text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Customizer fields */}
            <div className="flex flex-col gap-3">
              
              {/* Length Slider */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Length (Pitch)</span>
                  <span className="text-foreground">{currentSelectedChime.length}px</span>
                </div>
                <input
                  type="range"
                  min="120"
                  max="280"
                  value={currentSelectedChime.length}
                  onChange={(e) => {
                    const newLen = parseInt(e.target.value);
                    setChimes((prev) => prev.map((c) => c.id === currentSelectedChime.id ? { ...c, length: newLen } : c));
                  }}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
                />
              </div>

              {/* Thickness Slider */}
              <div className="flex flex-col gap-1.5 mt-1">
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Thickness (Resonance)</span>
                  <span className="text-foreground">{currentSelectedChime.thickness}px</span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="18"
                  value={currentSelectedChime.thickness}
                  onChange={(e) => {
                    const newThick = parseInt(e.target.value);
                    setChimes((prev) => prev.map((c) => c.id === currentSelectedChime.id ? { ...c, thickness: newThick } : c));
                  }}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
                />
              </div>

            </div>

            <button
              onClick={() => handleDeleteChime(currentSelectedChime.id)}
              className="mt-2 w-full py-2.5 rounded-xl bg-destructive/15 text-destructive hover:bg-destructive/25 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Chime</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Interactive Physics Canvas */}
      <div className="flex-1 w-full relative">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={`w-full h-full block ${isHovering ? "cursor-pointer" : "cursor-default"}`}
        />

        {/* Empty garden prompt */}
        <AnimatePresence>
          {chimesCount === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.75, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-x-0 bottom-24 text-center pointer-events-none z-20"
            >
              <h2 className="text-xs font-light uppercase tracking-widest text-[#ebb09d]">
                Hanging Deck Sanctuary
              </h2>
              <p className="text-[10px] font-thin text-muted-foreground mt-1 px-4 leading-relaxed">
                Rake-free sandbox instrument building. Hang different tubes from the bottom inventory tray, then sweep your cursor over them to generate wind and chime melodies!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. TRAY INVENTORY & WEATHER BAR (Bottom Center) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 w-full max-w-xl px-4 pointer-events-none">
        
        {/* Weather selection controls */}
        <div className="glass-premium rounded-full p-1 flex items-center gap-1 shadow-md pointer-events-auto">
          {[
            { id: "sunny", label: "Sunny", icon: Sun },
            { id: "sunset", label: "Sunset", icon: Sunset },
            { id: "rain", label: "Light Rain", icon: CloudRain },
            { id: "moonlight", label: "Moonlight", icon: Moon },
          ].map((w) => {
            const Icon = w.icon;
            return (
              <button
                key={w.id}
                onClick={() => handleToggleWeather(w.id as Weather)}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  weather === w.id
                    ? "bg-accent/20 text-accent shadow-[0_0_8px_rgba(152,217,177,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
                title={w.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Chime Placement Tray inventory (Click to hang) */}
        <div className="glass-premium rounded-2xl p-1.5 flex items-center justify-between w-full shadow-xl pointer-events-auto">
          <div className="flex items-center gap-1.5 w-full justify-around">
            {[
              { id: "bronze", label: "Bronze Bell", icon: "🔔" },
              { id: "bamboo", label: "Bamboo", icon: "🎋" },
              { id: "glass", label: "Glass", icon: "🎐" },
              { id: "crystal", label: "Crystal", icon: "✨" },
              { id: "ceramic", label: "Ceramic", icon: "🏺" },
              { id: "wood", label: "Wood Tube", icon: "🪵" },
              { id: "metal", label: "Metal Rod", icon: "⚙️" },
            ].map((mat) => (
              <button
                key={mat.id}
                onClick={() => handleAddChime(mat.id as ChimeMaterial)}
                disabled={chimesCount >= 7}
                className="px-3 py-2 rounded-xl text-[10px] font-bold text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all cursor-pointer flex items-center gap-1 flex-col sm:flex-row disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span>{mat.icon}</span>
                <span className="hidden sm:inline">{mat.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
