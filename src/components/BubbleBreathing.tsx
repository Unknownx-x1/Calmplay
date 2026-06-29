import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RotateCcw, X } from "lucide-react";

type BubbleBreathingProps = {
  onExit?: () => void;
};

export function BubbleBreathing({ onExit }: BubbleBreathingProps) {
  const [phase, setPhase] = useState<"inhale" | "pop" | "rest">("inhale");
  const [pops, setPops] = useState(0);
  const stars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        opacity: 0.2 + ((i * 11) % 5) / 10,
        delay: `${(i % 6) * 0.45}s`,
      })),
    [],
  );

  const popBubble = () => {
    if (phase === "pop") return;
    setPhase("pop");
    setPops((current) => current + 1);
    window.setTimeout(() => setPhase("rest"), 450);
    window.setTimeout(() => setPhase("inhale"), 1500);
  };

  const reset = () => {
    setPops(0);
    setPhase("inhale");
  };

  return (
    <section className="relative min-h-[680px] w-full overflow-hidden rounded-[2rem] bg-[#0a0a1a] flex items-center justify-center border border-white/10 shadow-2xl">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1d1d3b] via-[#0a0a1a] to-black" />
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at center, #ffffff 1px, transparent 1px)", backgroundSize: "100px 100px", opacity: 0.1 }} />

      <div className="absolute left-5 right-5 top-5 z-20 flex items-center justify-between gap-3">
        <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 backdrop-blur-md">
          Pops: {pops}
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" className="rounded-full border-white/15 bg-white/10 text-white hover:bg-white/20" onClick={reset} aria-label="Reset bubble game">
            <RotateCcw className="h-4 w-4" />
          </Button>
          {onExit ? (
            <Button size="icon" variant="outline" className="rounded-full border-white/15 bg-white/10 text-white hover:bg-white/20" onClick={onExit} aria-label="Close bubble game">
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-64 opacity-25" style={{ background: "linear-gradient(to top, #7C5CFF, transparent)" }}>
        <div className="absolute bottom-0 w-full h-full" style={{ clipPath: "polygon(0 100%, 20% 60%, 40% 100%, 60% 40%, 80% 100%, 100% 70%, 100% 100%)", backgroundColor: "#000" }} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[20%] bg-gradient-to-t from-black to-transparent opacity-80 backdrop-blur-md" />

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 flex flex-col items-center px-6 text-center"
      >
        <motion.button
          type="button"
          onClick={popBubble}
          animate={phase === "pop" ? { scale: [1, 1.12, 0], opacity: [0.9, 1, 0] } : { scale: [1, 1.22, 1], opacity: [0.82, 0.55, 0.82] }}
          transition={phase === "pop" ? { duration: 0.42 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="relative w-[280px] h-[280px] md:w-[420px] md:h-[420px] rounded-full bg-gradient-to-tr from-[#7C5CFF]/20 to-[#A9D8FF]/30 border border-white/20 shadow-[inset_0_-20px_60px_rgba(255,255,255,0.1),0_0_80px_rgba(169,216,255,0.2)] backdrop-blur-[2px] flex items-center justify-center cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/20"
          aria-label="Pop the breathing bubble"
        >
          <div className="absolute top-[15%] left-[20%] w-[15%] h-[15%] rounded-full bg-white/40 blur-md" />
          <span className="text-white/90 text-2xl md:text-3xl font-medium tracking-widest">
            {phase === "pop" ? "Pop" : phase === "rest" ? "Release" : "Inhale"}
          </span>
        </motion.button>

        <p className="text-white/65 mt-10 text-lg font-light tracking-wide">
          {phase === "inhale" ? "Click the bubble as you exhale." : phase === "pop" ? "Nice. Let the breath go." : "Reset your breath and begin again."}
        </p>
      </motion.div>

      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute w-1 h-1 bg-[#A9D8FF] rounded-full animate-float blur-[1px]"
          style={{ left: star.left, top: star.top, opacity: star.opacity, animationDelay: star.delay }}
        />
      ))}
    </section>
  );
}
