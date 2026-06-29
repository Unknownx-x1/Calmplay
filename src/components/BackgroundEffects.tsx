import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decayRate: number;
  type: "pollen" | "leaf" | "rain" | "firefly";
  angle: number;
  spin: number;
  life?: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  dx: number;
  dy: number;
  opacity: number;
}

interface BackgroundEffectsProps {
  mood?: string;
}

export function BackgroundEffects({ mood = "Calm" }: BackgroundEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  
  // Parallax offset values
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let shootingStars: ShootingStar[] = [];
    
    // Adjust particle counts by mood
    const getParticleCount = () => {
      if (mood === "Overwhelmed") return 20; // Simplify interface, reduce cognitive load
      if (mood === "Anxious") return 120;   // Rain drops count
      if (mood === "Exhausted") return 40;  // Firefly count
      return 70; // Calm
    };

    let particleCount = getParticleCount();

    const colors = {
      pollen: {
        Calm: ["rgba(255, 230, 180, 0.45)", "rgba(152, 217, 177, 0.4)", "rgba(255, 255, 255, 0.5)"],
        Anxious: ["rgba(169, 216, 255, 0.3)", "rgba(203, 195, 255, 0.35)", "rgba(255, 255, 255, 0.3)"],
        Overwhelmed: ["rgba(255, 255, 255, 0.25)"],
        Exhausted: ["rgba(255, 240, 150, 0.35)", "rgba(235, 176, 157, 0.3)"]
      },
      leaf: {
        Calm: ["rgba(152, 217, 177, 0.25)", "rgba(255, 230, 180, 0.15)", "rgba(203, 195, 255, 0.2)"],
        Anxious: ["rgba(169, 216, 255, 0.15)", "rgba(203, 195, 255, 0.15)"],
        Overwhelmed: ["rgba(255, 255, 255, 0.08)"],
        Exhausted: ["rgba(235, 176, 157, 0.15)", "rgba(203, 195, 255, 0.1)"]
      }
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Create particles based on mood
    const createParticle = (initRandomY = false): Particle => {
      let type: "pollen" | "leaf" | "rain" | "firefly" = "pollen";
      
      if (mood === "Anxious") {
        type = Math.random() > 0.85 ? "leaf" : "rain";
      } else if (mood === "Exhausted") {
        type = Math.random() > 0.6 ? "firefly" : "pollen";
      } else {
        type = Math.random() > 0.8 ? "leaf" : "pollen";
      }

      let size = 1;
      let vx = 0;
      let vy = 0;
      let color = "";
      
      const moodKey = mood as keyof typeof colors.pollen;

      if (type === "rain") {
        size = Math.random() * 1.2 + 0.8;
        vx = (Math.random() - 0.5) * 0.2 - 0.5; // slight diagonal rain
        vy = Math.random() * 5 + 7;             // fast fall
        color = "rgba(169, 216, 255, 0.35)";
      } else if (type === "firefly") {
        size = Math.random() * 2.2 + 1.2;
        vx = (Math.random() - 0.5) * 0.4;
        vy = -(Math.random() * 0.25 + 0.1);     // float upwards slowly
        color = "rgba(220, 245, 120, 0.6)";     // soft warm gold-green
      } else if (type === "leaf") {
        size = Math.random() * 8 + 6;
        vx = (Math.random() - 0.5) * 0.3 + 0.15;
        vy = Math.random() * 0.35 + 0.25;
        color = colors.leaf[moodKey][Math.floor(Math.random() * colors.leaf[moodKey].length)];
      } else {
        // Pollen
        size = Math.random() * 2.8 + 1;
        vx = (Math.random() - 0.5) * 0.2;
        vy = Math.random() * 0.2 + 0.08;
        color = colors.pollen[moodKey][Math.floor(Math.random() * colors.pollen[moodKey].length)];
      }

      return {
        x: Math.random() * canvas.width,
        y: initRandomY ? Math.random() * canvas.height : (type === "rain" ? -50 : (type === "firefly" ? canvas.height + 10 : -10)),
        vx,
        vy,
        size,
        color,
        alpha: Math.random() * 0.5 + 0.2,
        decayRate: Math.random() * 0.005 + 0.002,
        type,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.008,
        life: Math.random() * Math.PI * 2 // for sine oscillation
      };
    };

    // Initialize particles
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle(true));
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;

      // Parallax update
      const dx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const dy = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      setParallax({ x: dx * -15, y: dy * -15 });
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      setParallax({ x: 0, y: 0 });
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    const drawLeaf = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      angle: number,
      color: string
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.fillStyle = color;
      
      context.beginPath();
      context.moveTo(0, -size / 2);
      context.quadraticCurveTo(size / 3, 0, 0, size / 2);
      context.quadraticCurveTo(-size / 3, 0, 0, -size / 2);
      context.closePath();
      context.fill();
      context.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mouse = mouseRef.current;

      // 1. Draw Background Light Rays (Calm = Sunlight, Exhausted = Moonlight)
      if (mood === "Calm") {
        ctx.save();
        const time = Date.now() * 0.0003;
        ctx.fillStyle = "rgba(255, 235, 180, 0.015)";
        for (let i = 0; i < 3; i++) {
          const width = 160 + Math.sin(time + i * 2) * 40;
          const startX = -100 + i * 350 + Math.sin(time * 0.6 + i) * 60;
          ctx.beginPath();
          ctx.moveTo(startX, -50);
          ctx.lineTo(startX + width, -50);
          ctx.lineTo(startX + width + 300, canvas.height + 50);
          ctx.lineTo(startX + 300, canvas.height + 50);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (mood === "Exhausted") {
        ctx.save();
        const time = Date.now() * 0.0002;
        ctx.fillStyle = "rgba(180, 200, 255, 0.01)";
        for (let i = 0; i < 2; i++) {
          const width = 200 + Math.sin(time + i) * 50;
          const startX = 100 + i * 450 + Math.sin(time * 0.4 + i) * 40;
          ctx.beginPath();
          ctx.moveTo(startX, -50);
          ctx.lineTo(startX + width, -50);
          ctx.lineTo(startX + width + 150, canvas.height + 50);
          ctx.lineTo(startX + 150, canvas.height + 50);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Draw Soft Fog
      ctx.save();
      const timeFog = Date.now() * 0.00008;
      ctx.fillStyle = mood === "Anxious" 
        ? "rgba(15, 20, 45, 0.04)" 
        : mood === "Exhausted" 
        ? "rgba(10, 12, 28, 0.03)" 
        : "rgba(255, 255, 255, 0.015)";
      for (let i = 0; i < 3; i++) {
        const fogX = (Math.sin(timeFog + i * Math.PI / 1.5) * 200) + canvas.width * (i * 0.4 + 0.1);
        ctx.beginPath();
        ctx.arc(fogX, canvas.height + 50, 450, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Draw Shooting Stars (Calm, Exhausted, or Anxious)
      if (mood !== "Overwhelmed") {
        // Spawn chance
        if (Math.random() < 0.003 && shootingStars.length < 2) {
          shootingStars.push({
            x: Math.random() * canvas.width * 0.8,
            y: Math.random() * canvas.height * 0.3,
            length: Math.random() * 70 + 40,
            speed: Math.random() * 10 + 12,
            dx: 5,
            dy: 3.5,
            opacity: 1
          });
        }

        shootingStars.forEach((star, index) => {
          ctx.save();
          const grad = ctx.createLinearGradient(star.x, star.y, star.x - star.dx * 8, star.y - star.dy * 8);
          grad.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(star.x, star.y);
          ctx.lineTo(star.x - star.dx * 8, star.y - star.dy * 8);
          ctx.stroke();
          ctx.restore();

          // Move
          star.x += star.dx * star.speed * 0.1;
          star.y += star.dy * star.speed * 0.1;
          star.opacity -= 0.025;

          if (star.opacity <= 0 || star.x > canvas.width || star.y > canvas.height) {
            shootingStars.splice(index, 1);
          }
        });
      }

      // 4. Update and draw particles
      particles.forEach((p, index) => {
        if (p.life !== undefined) p.life += 0.01;

        // Move particle
        p.y += p.vy;
        p.x += p.vx;
        p.angle += p.spin;

        // Subtle wind oscillation
        if (p.type !== "rain") {
          p.x += Math.sin(p.y * 0.008 + p.size) * 0.2;
        }

        // Cursor influence (Push away from cursor, except for rain which falls through)
        if (mouse.active && p.type !== "rain") {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxInfluence = 150;

          if (dist < maxInfluence) {
            const force = (maxInfluence - dist) / maxInfluence;
            const angle = Math.atan2(dy, dx);
            p.x += Math.cos(angle) * force * 2.2;
            p.y += Math.sin(angle) * force * 2.2;
          }
        }

        // Draw particle based on type
        if (p.type === "rain") {
          ctx.save();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.5, p.y + p.size * 5);
          ctx.stroke();
          ctx.restore();
        } else if (p.type === "firefly") {
          // Glow intensity oscillates
          const flash = Math.abs(Math.sin((p.life || 0) * 1.5)) * 0.65 + 0.35;
          ctx.save();
          
          // Outer glow
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.5);
          grad.addColorStop(0, `rgba(220, 245, 120, ${p.alpha * flash})`);
          grad.addColorStop(1, "rgba(220, 245, 120, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
          ctx.fill();

          // Inner core
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * flash * 0.9})`;
          ctx.fill();
          ctx.restore();
        } else if (p.type === "leaf") {
          drawLeaf(ctx, p.x, p.y, p.size, p.angle, p.color);
        } else {
          // Pollen / Dust
          ctx.save();
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }

        // Recycle off-screen particles
        if (p.type === "rain") {
          if (p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
            particles[index] = createParticle(false);
          }
        } else if (p.type === "firefly") {
          if (p.y < -20 || p.x < -20 || p.x > canvas.width + 20) {
            particles[index] = createParticle(false);
          }
        } else {
          if (p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
            particles[index] = createParticle(false);
          }
        }
      });

      // 5. Draw cursor soft ambient light spot
      if (mouse.active) {
        const glowGradient = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          220
        );
        glowGradient.addColorStop(0, "rgba(203, 195, 255, 0.04)");
        glowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 220, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mood]);

  // Color profiles based on mood for background ambient circles
  const getGlowStyles = () => {
    switch (mood) {
      case "Anxious":
        return {
          c1: "radial-gradient(circle, rgba(169, 216, 255, 0.12) 0%, rgba(12, 20, 40, 0.01) 80%)",
          c2: "radial-gradient(circle, rgba(203, 195, 255, 0.1) 0%, rgba(12, 20, 40, 0.01) 85%)",
          c3: "radial-gradient(circle, rgba(126, 115, 199, 0.08) 0%, rgba(0, 0, 0, 0) 70%)"
        };
      case "Overwhelmed":
        return {
          c1: "radial-gradient(circle, rgba(255, 255, 255, 0.06) 0%, rgba(10, 10, 10, 0.01) 80%)",
          c2: "radial-gradient(circle, rgba(203, 195, 255, 0.04) 0%, rgba(10, 10, 10, 0.01) 85%)",
          c3: "radial-gradient(circle, rgba(100, 100, 100, 0.03) 0%, rgba(0, 0, 0, 0) 70%)"
        };
      case "Exhausted":
        return {
          c1: "radial-gradient(circle, rgba(220, 245, 120, 0.08) 0%, rgba(10, 12, 28, 0.01) 80%)",
          c2: "radial-gradient(circle, rgba(235, 176, 157, 0.08) 0%, rgba(10, 12, 28, 0.01) 85%)",
          c3: "radial-gradient(circle, rgba(120, 150, 230, 0.06) 0%, rgba(0, 0, 0, 0) 70%)"
        };
      default: // Calm / Default
        return {
          c1: "radial-gradient(circle, rgba(255, 230, 180, 0.12) 0%, rgba(126, 115, 199, 0.02) 80%)",
          c2: "radial-gradient(circle, rgba(235, 176, 157, 0.1) 0%, rgba(126, 115, 199, 0.01) 85%)",
          c3: "radial-gradient(circle, rgba(152, 217, 177, 0.1) 0%, rgba(0, 0, 0, 0) 70%)"
        };
    }
  };

  const glows = getGlowStyles();

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden bg-background transition-all duration-1000 ${mood === "Overwhelmed" ? "filter blur-[3px]" : ""}`}>
      {/* Soft Breathing Ambient Radial Glows (shifted slightly by parallax coordinates) */}
      <div 
        className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full opacity-40 mix-blend-screen blur-[120px] pointer-events-none transition-transform duration-500 ease-out"
        style={{
          background: glows.c1,
          animation: "breathe 14s ease-in-out infinite",
          transform: `translate(${parallax.x}px, ${parallax.y}px)`
        }}
      />
      <div 
        className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] rounded-full opacity-35 mix-blend-screen blur-[140px] pointer-events-none transition-transform duration-500 ease-out 1s"
        style={{
          background: glows.c2,
          animation: "breathe 18s ease-in-out infinite 2s",
          transform: `translate(${parallax.x * 1.5}px, ${parallax.y * 1.5}px)`
        }}
      />
      <div 
        className="absolute top-[35%] right-[10%] w-[45%] h-[45%] rounded-full opacity-20 mix-blend-screen blur-[110px] pointer-events-none transition-transform duration-500 ease-out"
        style={{
          background: glows.c3,
          animation: "breathe 16s ease-in-out infinite 1s",
          transform: `translate(${parallax.x * 0.7}px, ${parallax.y * 0.7}px)`
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full opacity-70" />
    </div>
  );
}
