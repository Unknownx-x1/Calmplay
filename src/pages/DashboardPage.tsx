import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, 
  Gamepad2, 
  Sprout, 
  Sparkles, 
  Play, 
  Smile, 
  Check, 
  Info, 
  Star,
  Award,
  ChevronRight,
  HelpCircle
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { BubbleBreathing } from "@/components/BubbleBreathing";
import { CozyRoom } from "@/components/CozyRoom";
import { KoiPond } from "@/components/KoiPond";
import { ConstellationPuzzle } from "@/components/ConstellationPuzzle";
import { ColorFlow } from "@/components/ColorFlow";
import { WindChimes } from "@/components/WindChimes";
import { BloomMaze } from "@/components/BloomMaze";
import { BackgroundEffects } from "@/components/BackgroundEffects";
import { AmbienceManager } from "@/components/AmbienceManager";
import { PlayableDemo } from "@/components/PlayableDemo";
import { SanctuaryMiniature } from "@/components/SanctuaryMiniature";
import { DigitalGarden } from "@/components/DigitalGarden";

type Tab = "home" | "games" | "garden" | "progress" | "insights";

const greetings = [
  "Welcome back, traveler.",
  "What does today feel like?",
  "Let's find the right experience for this moment.",
  "How is your mind today?",
  "A peaceful space awaits you.",
  "Breathe in, breathe out. Let's explore."
];

export default function DashboardPage() {
  const { user, updateMood, completeSession } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [sessionCompletedThisTime, setSessionCompletedThisTime] = useState(false);
  const [greetingText, setGreetingText] = useState("");
  const [demoGameId, setDemoGameId] = useState<string>("bubble");

  if (!user) return null;

  // Choose a greeting on mount
  useEffect(() => {
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    setGreetingText(randomGreeting);
  }, []);

  // Update demo recommendation based on mood
  useEffect(() => {
    if (user.currentMood === "Calm") {
      setDemoGameId("koipond");
    } else if (user.currentMood === "Anxious" || user.currentMood === "Overwhelmed") {
      setDemoGameId("bubble");
    } else if (user.currentMood === "Exhausted") {
      setDemoGameId("constellation");
    }
  }, [user.currentMood]);

  const handleMoodSelect = (mood: string) => {
    updateMood(mood);
  };

  const handlePlayGame = (gameId: string) => {
    setActiveGame(gameId);
    setSessionCompletedThisTime(false);
  };

  const handleCloseGame = () => {
    setActiveGame(null);
    if (!sessionCompletedThisTime) {
      completeSession();
      setSessionCompletedThisTime(true);
    }
  };

  // Companion Text driver based on Mood & Progress
  const getCompanionMessage = () => {
    const name = user.name.split(" ")[0];
    const mood = user.currentMood || "Calm";

    if (mood === "Overwhelmed") {
      return `Welcome back, ${name}. Let's pause together. I've simplified the sanctuary to give you breathing room. Just try one tiny bubble pop.`;
    }
    if (mood === "Anxious") {
      return `I'm here with you, ${name}. Take a slow, deep breath. There is no rush to achieve anything today. Let's try popping some bubbles.`;
    }
    if (mood === "Exhausted") {
      return `Rest your mind, ${name}. The night garden is quiet and ready. The chimes and fireflies are waiting for you.`;
    }
    // Calm / Default
    if (user.gardenSize >= 8) {
      return `Welcome back, ${name}. You seem calm today. Your sanctuary is thriving. A rare koi has been spotted in the pond!`;
    }
    return `Welcome back, ${name}. You seem calm today. The sanctuary feels warm and safe with you here. Let's explore today's recommendation.`;
  };

  // Sidebar Menu Config transformed to Dock
  const menuItems = [
    { id: "home", label: "Sanctuary", icon: Home },
    { id: "games", label: "Experiences", icon: Gamepad2 },
    { id: "garden", label: "Full Garden", icon: Sprout },
    { id: "progress", label: "Milestones", icon: Award },
    { id: "insights", label: "Reflections", icon: Sparkles },
  ] as const;

  // Filtered menu items for Overwhelmed state
  const filteredMenuItems = user.currentMood === "Overwhelmed"
    ? menuItems.filter(item => item.id === "home")
    : menuItems;

  return (
    <main className={`min-h-screen mood-${user.currentMood || "Calm"} bg-background font-sans relative overflow-hidden text-foreground flex flex-col pt-20`}>
      
      {/* Background Canvas Particles - driven by active mood */}
      <BackgroundEffects mood={user.currentMood || "Calm"} />
      
      {/* Top Navbar */}
      <Navbar />

      {/* Floating sound ambience toggler */}
      <AmbienceManager mood={user.currentMood || "Calm"} />

      {/* Main Content Area */}
      <section className="flex-1 px-4 md:px-8 py-8 max-w-5xl mx-auto w-full z-10 pb-28">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: SANCTUARY SUMMARY (HOME) */}
          {activeTab === "home" && !activeGame && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-8"
            >
              {/* Header Greeting */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-primary font-bold">Sanctuary Gate</span>
                  <motion.h2 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1 text-gradient-lavender"
                  >
                    {greetingText}
                  </motion.h2>
                </div>
                
                {/* Time / Streak badge */}
                <div className="rounded-full bg-white/5 border border-white/10 px-4 py-2 text-xs font-semibold text-foreground/80 backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.02)]">
                  ✨ Sanctuary Traveler • {user.streak} day cycle
                </div>
              </div>

              {/* Daily Journey Step Checklist */}
              <div className="glass-premium rounded-[2rem] p-6 border border-white/5 shadow-lg">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Today's Journey</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                  {/* Step 1 */}
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/3 border border-white/5 hover:border-white/10 transition-all">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${user.currentMood ? "bg-accent/20 text-accent" : "bg-white/10 text-muted-foreground"}`}>
                      {user.currentMood ? <Check className="w-4 h-4" /> : "1"}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Choose Mood</h4>
                      <p className="text-[10px] text-muted-foreground/60">Let the sanctuary adapt</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/3 border border-white/5 hover:border-white/10 transition-all">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${sessionCompletedThisTime ? "bg-accent/20 text-accent" : "bg-white/10 text-muted-foreground"}`}>
                      {sessionCompletedThisTime ? <Check className="w-4 h-4" /> : "2"}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Play Experience</h4>
                      <p className="text-[10px] text-muted-foreground/60">Complete a quiet session</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/3 border border-white/5 hover:border-white/10 transition-all">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${sessionCompletedThisTime ? "bg-accent/20 text-accent" : "bg-white/10 text-muted-foreground"}`}>
                      {sessionCompletedThisTime ? <Check className="w-4 h-4" /> : "3"}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Sanctuary Growth</h4>
                      <p className="text-[10px] text-muted-foreground/60">Watch sprouts bloom</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mood Selection */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">What does this moment need?</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Calm", color: "border-accent/40 bg-accent/15 text-accent shadow-[0_0_20px_rgba(152,217,177,0.1)]" },
                    { label: "Anxious", color: "border-primary/40 bg-primary/10 text-primary shadow-[0_0_20px_rgba(203,195,255,0.1)]" },
                    { label: "Overwhelmed", color: "border-secondary/40 bg-secondary/15 text-secondary shadow-[0_0_20px_rgba(235,176,157,0.1)]" },
                    { label: "Exhausted", color: "border-amber-400/40 bg-amber-400/10 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.1)]" }
                  ].map((moodItem) => {
                    const isCurrent = user.currentMood === moodItem.label;
                    return (
                      <button
                        key={moodItem.label}
                        onClick={() => handleMoodSelect(moodItem.label)}
                        className={`flex flex-col items-center justify-center py-6 rounded-2xl border transition-all duration-500 cursor-pointer ${
                          isCurrent
                            ? moodItem.color
                            : "border-white/5 bg-white/3 hover:bg-white/6 hover:border-white/12 hover:scale-[1.02] hover:shadow-md"
                        }`}
                      >
                        <span className="font-bold text-xs tracking-widest uppercase">{moodItem.label}</span>
                        {isCurrent && (
                          <motion.div layoutId="moodCheck" className="mt-2.5">
                            <Check className="w-3.5 h-3.5 text-current" />
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Middle Section: AI Companion & Playable Demo */}
              <div className="grid md:grid-cols-5 gap-6">
                
                {/* AI Companion Card (Lumi) - spans 2 columns */}
                <div className="md:col-span-2 glass-premium rounded-[2rem] p-6 border border-white/5 shadow-lg flex flex-col justify-between relative overflow-hidden h-[18.5rem] hover:border-white/10 transition-colors">
                  <div className="absolute -top-12 -left-12 w-28 h-28 bg-accent/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-3">
                    <span className="text-3xl animate-bounce" style={{ animationDuration: '4s' }}>🌱</span>
                    <div>
                      <h4 className="font-extrabold text-sm text-foreground">Lumi</h4>
                      <span className="text-[9px] uppercase tracking-widest text-accent font-bold">Sanctuary Guide</span>
                    </div>
                  </div>

                  <p className="text-xs font-light text-muted-foreground/90 leading-relaxed italic mt-3 flex-1">
                    "{getCompanionMessage()}"
                  </p>

                  <div className="border-t border-white/5 pt-3 mt-3 flex items-center justify-between text-[9px] text-muted-foreground/60">
                    <span>Lumi responds to your mood</span>
                    <span>🌿 Sanctuary Helper</span>
                  </div>
                </div>

                {/* Playable Demo Recommendation Card - spans 3 columns */}
                <div className="md:col-span-3 glass-premium rounded-[2rem] p-6 border border-white/10 shadow-xl flex flex-col md:flex-row gap-6 items-center justify-between h-[18.5rem] relative overflow-hidden group hover:border-white/15 transition-all">
                  <div className="absolute -right-24 -top-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="flex-1 flex flex-col gap-2 relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                        Recommended demo
                      </span>
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      {demoGameId === "bubble" 
                        ? "Bubble Pop Breathing" 
                        : demoGameId === "koipond" 
                        ? "Zen Koi Pond" 
                        : demoGameId === "bloommaze" 
                        ? "Bloom Maze Path" 
                        : "Constellation Star Link"}
                    </h3>
                    <p className="text-[11px] font-light text-muted-foreground leading-relaxed max-w-[15rem]">
                      {demoGameId === "bubble" 
                        ? "A box breathing exercise disguised as sensory popping gameplay to release adrenaline." 
                        : demoGameId === "koipond" 
                        ? "Float glowing lanterns and feed swimming koi to watch ripples expand." 
                        : demoGameId === "bloommaze" 
                        ? "Nudge a glowing marble into seeds to sprout beautiful flowers." 
                        : "Connect stars sequentially to shape animal constellations."}
                    </p>

                    {/* Recommendation Selector / Tabs */}
                    <div className="flex gap-1.5 mt-2">
                      {["bubble", "koipond", "bloommaze", "constellation"].map((id) => (
                        <button
                          key={id}
                          onClick={() => setDemoGameId(id)}
                          className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-1 rounded-md border cursor-pointer transition-all ${
                            demoGameId === id
                              ? "bg-primary/20 border-primary/40 text-primary"
                              : "bg-white/3 border-white/5 text-muted-foreground hover:bg-white/5"
                          }`}
                        >
                          {id === "bloommaze" ? "bloom" : id === "constellation" ? "stars" : id}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handlePlayGame(demoGameId)}
                      className="w-fit bg-primary hover:bg-primary/95 text-primary-foreground px-5 py-2.5 rounded-full font-bold flex items-center gap-1.5 text-xs transition-all mt-4 shadow-lg hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Play Full Session
                    </button>
                  </div>

                  {/* Playable Demo Embed View */}
                  <div className="w-[10.5rem] h-[14.5rem] relative z-10 shrink-0">
                    <PlayableDemo gameId={demoGameId} />
                  </div>
                </div>

              </div>

              {/* Bottom Row: Sanctuary Miniature & Visual Progression (HIDES in Overwhelmed) */}
              {user.currentMood !== "Overwhelmed" && (
                <div className="grid md:grid-cols-2 gap-8">
                  
                  {/* Sanctuary Miniature Card */}
                  <div className="glass-premium rounded-[2.5rem] p-6 flex flex-col gap-4 shadow-lg h-[21rem]">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <div>
                        <h3 className="text-md font-bold text-foreground">Your Sanctuary</h3>
                        <p className="text-[10px] text-muted-foreground/60 font-light">Evolving with your sessions</p>
                      </div>
                      <span className="text-[9px] uppercase tracking-wider bg-accent/25 border border-accent/30 text-accent px-2.5 py-1 rounded-full font-bold">
                        Level {Math.floor(user.gardenSize / 3) + 1} Sprout Garden
                      </span>
                    </div>

                    {/* Miniature SVG Sanctuary */}
                    <div className="flex-1 w-full rounded-2xl overflow-hidden shadow-inner">
                      <SanctuaryMiniature gardenSize={user.gardenSize} sessionsCompleted={user.sessionsCompleted} />
                    </div>
                  </div>

                  {/* Visual Progression List */}
                  <div className="glass-premium rounded-[2.5rem] p-6 flex flex-col justify-between shadow-lg h-[21rem] hover:border-white/10 transition-colors">
                    <div>
                      <h3 className="text-md font-bold text-foreground">Garden Progression</h3>
                      <p className="text-[10px] text-muted-foreground/60 font-light mb-4">Complete sessions to cultivate visual rewards</p>
                    </div>

                    <div className="flex flex-col gap-3 flex-1 justify-center">
                      {[
                        { name: "Cherry Blossom Bloom", req: 1, icon: "🌸", desc: "A soft sakura tree grows in your sanctuary lawn" },
                        { name: "Twilight Butterflies", req: 3, icon: "🦋", desc: "Glowing flutter species hover near branches" },
                        { name: "Moon Garden Expansion", req: 5, icon: "🌙", desc: "Crescent moon light fills the skies above" },
                        { name: "Celestial Rare Koi", req: 8, icon: "🐟", desc: "A bright orange koi swims in the garden pond" }
                      ].map((milestone, idx) => {
                        const isUnlocked = user.gardenSize >= milestone.req;
                        return (
                          <div 
                            key={idx} 
                            className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                              isUnlocked 
                                ? "bg-accent/5 border-accent/10 text-foreground" 
                                : "bg-white/2 border-white/5 text-muted-foreground/50 opacity-60"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xl filter drop-shadow-sm">{milestone.icon}</span>
                              <div className="text-left">
                                <h4 className={`text-xs font-bold ${isUnlocked ? "text-foreground" : "text-muted-foreground"}`}>
                                  {milestone.name}
                                </h4>
                                <p className="text-[9px] text-muted-foreground/60">{milestone.desc}</p>
                              </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border text-[9px] ${
                              isUnlocked 
                                ? "border-accent/40 bg-accent/20 text-accent" 
                                : "border-white/10 bg-white/5"
                            }`}>
                              {isUnlocked ? <Check className="w-3 h-3" /> : `${milestone.req}`}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* Continue Your Journey (HIDES in Overwhelmed) */}
              {user.currentMood !== "Overwhelmed" && (
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Continue Your Journey</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { id: "koipond", title: "Zen Koi Pond", color: "from-cyan-900/40 via-cyan-950/20 to-transparent", border: "hover:border-cyan-500/30", icon: "🌊" },
                      { id: "bloommaze", title: "Bloom Maze", color: "from-pink-900/40 via-pink-950/20 to-transparent", border: "hover:border-pink-500/30", icon: "🌸" },
                      { id: "constellation", title: "Constellation Puzzle", color: "from-indigo-900/40 via-indigo-950/20 to-transparent", border: "hover:border-indigo-500/30", icon: "🌌" }
                    ].map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handlePlayGame(item.id)}
                        className={`glass-premium rounded-2xl p-5 border border-white/5 bg-gradient-to-tr ${item.color} flex items-center justify-between shadow-md cursor-pointer transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-xl ${item.border}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{item.icon}</span>
                          <div className="text-left">
                            <h4 className="text-xs font-extrabold text-foreground">{item.title}</h4>
                            <p className="text-[9px] text-muted-foreground/60">Tap to resume</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB 2: GAMES SELECTION */}
          {activeTab === "games" && !activeGame && (
            <motion.div
              key="games-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-8"
            >
              <div>
                <span className="text-xs uppercase tracking-widest text-primary font-bold">Wellness Activities</span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1 text-gradient-lavender">
                  Calming Experiences
                </h2>
                <p className="text-xs text-muted-foreground/75 font-light mt-1">
                  Choose a sanctuary space to align your mind and grow your garden.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    id: "cozyroom",
                    title: "Cozy Room",
                    icon: "🏠",
                    desc: "Rather than winning, slowly organize a cozy room by placing books, lighting candles, petting a cat, and listening to procedural lo-fi record synthesizer notes.",
                    theme: "from-amber-950/20 to-transparent hover:border-amber-500/20"
                  },
                  {
                    id: "koipond",
                    title: "Zen Koi Pond",
                    icon: "🐟",
                    desc: "Step into a peaceful Japanese pond at sunset. Feed the koi, grow lotus flowers, float lanterns, and toggle soundscapes to relax.",
                    theme: "from-cyan-950/20 to-transparent hover:border-cyan-500/20"
                  },
                  {
                    id: "constellation",
                    title: "Constellation Puzzle",
                    icon: "✨",
                    desc: "Explore the silent night sky. Connect shimmering stars to outline celestial animals and unlock calming reflections.",
                    theme: "from-indigo-950/20 to-transparent hover:border-indigo-500/20"
                  },
                  {
                    id: "colorflow",
                    title: "Color Flow",
                    icon: "🎨",
                    desc: "Nudge semi-transparent fluid blobs of color towards matching border streams using soft gravitational cursor pulls.",
                    theme: "from-violet-950/20 to-transparent hover:border-violet-500/20"
                  },
                  {
                    id: "windchimes",
                    title: "Wind Chimes",
                    icon: "🔔",
                    desc: "Hang, adjust, and arrange custom wind chimes. Listen to peaceful melodies composed by passing gusts of wind.",
                    theme: "from-emerald-950/20 to-transparent hover:border-emerald-500/20"
                  },
                  {
                    id: "bloommaze",
                    title: "Bloom Maze",
                    icon: "🌸",
                    desc: "Tilt and guide a glowing marble along soft grassy stone paths to sprout seeds and help cherry blossoms bloom.",
                    theme: "from-rose-950/20 to-transparent hover:border-rose-500/20"
                  }
                ].map((game) => (
                  <div 
                    key={game.id}
                    className={`glass-premium rounded-[2rem] overflow-hidden flex flex-col justify-between p-6 h-[22.5rem] group shadow-lg cursor-pointer transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-xl bg-gradient-to-tr ${game.theme}`}
                    onClick={() => handlePlayGame(game.id)}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="w-full h-32 bg-[#05060d]/80 rounded-2xl flex items-center justify-center border border-white/5 overflow-hidden relative shadow-inner">
                        <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{game.icon}</span>
                      </div>
                      <h3 className="text-md font-bold mt-1 text-foreground">{game.title}</h3>
                      <p className="text-[11px] font-light text-muted-foreground/80 leading-relaxed text-left">
                        {game.desc}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayGame(game.id);
                      }}
                      className="w-full h-9 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-bold flex items-center justify-center gap-1 text-[11px] transition-all mt-4 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" /> Play Session
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 3: GARDEN PREVIEW */}
          {activeTab === "garden" && (
            <motion.div
              key="garden-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              <div>
                <span className="text-xs uppercase tracking-widest text-accent font-bold">Personal Sanctuary</span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1 text-gradient-mint">
                  Your Digital Garden
                </h2>
                <p className="text-xs text-muted-foreground/75 font-light mt-1">
                  Your zen garden evolves as you complete your wellness activities. Watch your sanctuary take shape.
                </p>
              </div>

              <DigitalGarden sessionsCompleted={user.sessionsCompleted} />
            </motion.div>
          )}

          {/* TAB 4: MILESTONES (PROGRESS) */}
          {activeTab === "progress" && (
            <motion.div
              key="progress-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-8"
            >
              <div>
                <span className="text-xs uppercase tracking-widest text-primary font-bold">Sanctuary Rewards</span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1 text-gradient-lavender">
                  Traveler Achievements
                </h2>
                <p className="text-xs text-muted-foreground/75 font-light mt-1">
                  Track the growth of your mind and the artifacts unlocked.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                
                {/* Visual Unlocks Progress */}
                <div className="glass-premium rounded-[2.5rem] p-6 flex flex-col justify-between h-80 shadow-lg relative overflow-hidden text-left">
                  <div>
                    <span className="text-[10px] text-primary/70 uppercase tracking-widest font-extrabold">Progression</span>
                    <h3 className="text-md font-bold mt-1 text-foreground">Garden Cultivations</h3>
                  </div>

                  <div className="flex flex-col gap-3 my-4">
                    {[
                      { name: "Cherry Sprout", goal: 1 },
                      { name: "Golden Butterfly", goal: 3 },
                      { name: "Moonlight Lotus", goal: 5 },
                      { name: "Rare koi Discovered", goal: 8 }
                    ].map((step, idx) => {
                      const completed = user.gardenSize >= step.goal;
                      return (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className={`${completed ? "text-foreground font-semibold" : "text-muted-foreground/50"}`}>{step.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] ${completed ? "bg-accent/20 text-accent font-bold" : "bg-white/5 text-muted-foreground/40"}`}>
                            {completed ? "Cultivated" : `Requires ${step.goal} Sprouts`}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-end border-t border-white/5 pt-4 text-xs text-muted-foreground/60">
                    <span>Current Garden Sprouts:</span>
                    <span className="text-sm font-bold text-primary">{user.gardenSize} / 12</span>
                  </div>
                </div>

                {/* Resilience Journey Summary */}
                <div className="glass-premium rounded-[2.5rem] p-6 flex flex-col justify-between h-80 shadow-lg relative overflow-hidden text-left">
                  <div>
                    <span className="text-[10px] text-accent/70 uppercase tracking-widest font-extrabold font-sans">Journey Log</span>
                    <h3 className="text-md font-bold mt-1 text-foreground">Mindfulness Milestones</h3>
                  </div>
                  
                  <div className="flex flex-col gap-4 my-2 text-xs">
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-muted-foreground/80">Completed Sessions</span>
                      <span className="font-bold text-foreground">{user.sessionsCompleted} sessions</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-muted-foreground/80">Active Cycle Streak</span>
                      <span className="font-bold text-foreground">{user.streak} Days</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-muted-foreground/80">Current Inner State</span>
                      <span className="font-bold text-accent">{user.currentMood || "Calm"} State</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-white/5 pt-4 text-xs text-muted-foreground/60">
                    <span>Next Milestone Unlock:</span>
                    <span className="text-sm font-bold text-accent">12 Sprouts</span>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 5: INSIGHTS */}
          {activeTab === "insights" && (
            <motion.div
              key="insights-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-8 text-left"
            >
              <div>
                <span className="text-xs uppercase tracking-widest text-[#ebb09d] font-bold">Mindfulness Library</span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mt-1 text-gradient-lavender">
                  Quiet Reflections
                </h2>
                <p className="text-xs text-muted-foreground/75 font-light mt-1">
                  Gentle scientific explanations regarding how CalmPlay experiences affect the nervous system.
                </p>
              </div>

              <div className="flex flex-col gap-6">
                {[
                  {
                    title: "The Vagus Nerve & Calm Play",
                    excerpt: "Sensory mini-games help down-regulate sympathetic nervous states (fight/flight) by focusing attention on small, repetitive physical interactions rather than intellectual issues.",
                    color: "border-primary/20 bg-primary/3"
                  },
                  {
                    title: "The 4-2-4 Box Breathing Method",
                    excerpt: "A simple rhythm (Inhale 4s, Hold 2s, Exhale 4s) mimics natural sleep respiration cycles. This shifts cognitive load, helping clear adrenaline and cortisol.",
                    color: "border-accent/20 bg-accent/3"
                  },
                  {
                    title: "Visual Growth vs. Percentages",
                    excerpt: "Standard SaaS templates utilize percentages and streak counts to induce daily productivity anxiety. CalmPlay replaces numbers with visual sanctuary milestones that patiently await your next visit without penalty.",
                    color: "border-secondary/20 bg-secondary/3"
                  }
                ].map((insight, i) => (
                  <div key={i} className={`p-6 rounded-[2rem] border ${insight.color} flex flex-col gap-2 shadow-md hover:border-white/10 transition-all`}>
                    <h3 className="text-sm font-extrabold text-foreground">{insight.title}</h3>
                    <p className="text-xs font-light text-muted-foreground/80 leading-relaxed">{insight.excerpt}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ACTIVE INLINE GAME SESSION */}
          {activeGame && (
            <motion.div
              key={`active-game-${activeGame}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col gap-6"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-primary font-bold">Active Activity</span>
                  <h2 className="text-2xl font-bold text-foreground">
                    {activeGame === "bubble" 
                      ? "Pop Breathing" 
                      : activeGame === "cozyroom" 
                      ? "Cozy Room Sanctuary" 
                      : activeGame === "koipond"
                      ? "Zen Koi Pond"
                      : activeGame === "constellation"
                      ? "Constellation Puzzle"
                      : activeGame === "colorflow"
                      ? "Color Flow Sanctuary"
                      : activeGame === "bloommaze"
                      ? "Bloom Maze"
                      : "Wind Chimes Garden"}
                  </h2>
                </div>
                <button
                  onClick={handleCloseGame}
                  className="rounded-full px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-xs font-semibold transition-all cursor-pointer"
                >
                  Exit Game Session
                </button>
              </div>

              {/* Inline Game Render */}
              <div className="w-full max-w-3xl mx-auto rounded-[2.5rem] overflow-hidden shadow-2xl bg-black/60 border border-white/5">
                {activeGame === "bubble" ? (
                  <BubbleBreathing onExit={handleCloseGame} />
                ) : activeGame === "cozyroom" ? (
                  <CozyRoom onExit={handleCloseGame} />
                ) : activeGame === "koipond" ? (
                  <KoiPond onExit={handleCloseGame} />
                ) : activeGame === "constellation" ? (
                  <ConstellationPuzzle onExit={handleCloseGame} />
                ) : activeGame === "colorflow" ? (
                  <ColorFlow onExit={handleCloseGame} />
                ) : activeGame === "bloommaze" ? (
                  <BloomMaze onExit={handleCloseGame} />
                ) : (
                  <WindChimes onExit={handleCloseGame} />
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </section>

      {/* Floating Center Dock Navigation (macOS styled, glassmorphism) */}
      <AnimatePresence>
        {!activeGame && (
          <motion.div 
            initial={{ y: 80, x: "-50%", opacity: 0 }}
            animate={{ y: 0, x: "-50%", opacity: 1 }}
            exit={{ y: 80, x: "-50%", opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed bottom-6 left-1/2 z-40 flex items-center gap-1 px-3 py-2 rounded-full glass-premium bg-black/40 border border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.55)]"
          >
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                  }}
                  className={`flex flex-col items-center justify-center px-4 py-2.5 rounded-full relative cursor-pointer group transition-all`}
                >
                  {/* Background pill slide indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeDockTab"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      className="absolute inset-0 bg-primary/15 border border-primary/20 rounded-full shadow-[0_0_15px_rgba(203,195,255,0.06)]"
                    />
                  )}
                  
                  {/* Icon with glow indicator */}
                  <Icon className={`w-4 h-4 relative z-10 transition-all duration-300 group-hover:scale-110 ${
                    isActive 
                      ? "text-primary drop-shadow-[0_0_8px_rgba(203,195,255,0.5)]" 
                      : "text-muted-foreground group-hover:text-foreground"
                  }`} />
                  
                  {/* Tooltip on hover */}
                  <span className="absolute -top-8 bg-black/80 border border-white/5 text-[9px] px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none tracking-wider uppercase font-semibold text-foreground whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
