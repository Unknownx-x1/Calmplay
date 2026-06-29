import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Volume2, 
  VolumeX, 
  CloudRain, 
  Trees, 
  Waves, 
  Compass, 
  Moon, 
  Disc,
  Play, 
  Pause,
  ChevronUp,
  ChevronDown
} from "lucide-react";

export type AmbienceType = "rain" | "forest" | "ocean" | "temple" | "night" | "lofi";

interface AmbienceOption {
  id: AmbienceType;
  label: string;
  icon: any;
  color: string;
}

const ambienceOptions: AmbienceOption[] = [
  { id: "rain", label: "Rain", icon: CloudRain, color: "text-blue-400" },
  { id: "forest", label: "Forest", icon: Trees, color: "text-emerald-400" },
  { id: "ocean", label: "Ocean", icon: Waves, color: "text-cyan-400" },
  { id: "temple", label: "Temple Garden", icon: Compass, color: "text-amber-400" },
  { id: "night", label: "Night", icon: Moon, color: "text-indigo-400" },
  { id: "lofi", label: "Lo-fi Beats", icon: Disc, color: "text-rose-400" },
];

interface AmbienceManagerProps {
  mood?: string;
}

export function AmbienceManager({ mood }: AmbienceManagerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAmbience, setCurrentAmbience] = useState<AmbienceType>("temple");
  const [volume, setVolume] = useState(0.5);
  const [isOpen, setIsOpen] = useState(false);

  // Audio nodes and context references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<any[]>([]);
  const intervalsRef = useRef<number[]>([]);

  // Synchronize audio track with selected mood
  useEffect(() => {
    if (!mood) return;

    let targetAmbience: AmbienceType = "temple";
    if (mood === "Calm") targetAmbience = "forest";
    else if (mood === "Anxious") targetAmbience = "rain";
    else if (mood === "Overwhelmed") targetAmbience = "lofi";
    else if (mood === "Exhausted") targetAmbience = "night";

    setCurrentAmbience(targetAmbience);
    localStorage.setItem("calmplay_ambience", targetAmbience);

    // If audio is playing, switch tracks dynamically
    if (isPlaying) {
      playAmbience(targetAmbience);
    }
  }, [mood]);

  // Load saved settings
  useEffect(() => {
    const savedAmbience = localStorage.getItem("calmplay_ambience") as AmbienceType;
    const savedVol = localStorage.getItem("calmplay_ambience_volume");
    if (savedAmbience && !mood) setCurrentAmbience(savedAmbience); // Only restore if mood is not overriding
    if (savedVol) setVolume(parseFloat(savedVol));
  }, []);

  // Update volume
  useEffect(() => {
    if (mainGainRef.current) {
      mainGainRef.current.gain.setValueAtTime(volume * 0.4, mainGainRef.current.context.currentTime);
    }
    localStorage.setItem("calmplay_ambience_volume", volume.toString());
  }, [volume]);

  // Clean up sounds on unmount
  useEffect(() => {
    return () => {
      stopAllSounds();
    };
  }, []);

  const stopAllSounds = () => {
    // Stop intervals
    intervalsRef.current.forEach(clearInterval);
    intervalsRef.current = [];

    // Stop and disconnect nodes
    activeNodesRef.current.forEach(node => {
      try {
        node.stop();
      } catch (e) {}
      try {
        node.disconnect();
      } catch (e) {}
    });
    activeNodesRef.current = [];
  };

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      mainGainRef.current = audioCtxRef.current.createGain();
      mainGainRef.current.gain.setValueAtTime(volume * 0.4, audioCtxRef.current.currentTime);
      mainGainRef.current.connect(audioCtxRef.current.destination);
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  // Noise generator helper
  const createNoiseBuffer = (ctx: AudioContext, type: "white" | "pink") => {
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "pink") {
        // Pink noise filter approximation
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11; // rescue clipping
        b6 = white * 0.115926;
      } else {
        output[i] = white;
      }
    }
    return noiseBuffer;
  };

  const playAmbience = (type: AmbienceType) => {
    initAudio();
    stopAllSounds();

    const ctx = audioCtxRef.current;
    const mainGain = mainGainRef.current;
    if (!ctx || !mainGain) return;

    if (type === "rain") {
      // Pink noise filtered for soft ambient rain
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, "pink");
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, ctx.currentTime);

      noise.connect(filter);
      filter.connect(mainGain);
      noise.start(0);

      activeNodesRef.current.push(noise);

      // Rain crackles
      const crackleInterval = setInterval(() => {
        if (Math.random() > 0.3) {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(700 + Math.random() * 800, ctx.currentTime);
          
          oscGain.gain.setValueAtTime(0.015, ctx.currentTime);
          oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);

          osc.connect(oscGain);
          oscGain.connect(mainGain);
          osc.start();
          osc.stop(ctx.currentTime + 0.07);
        }
      }, 70);
      intervalsRef.current.push(crackleInterval as any);

    } else if (type === "forest") {
      // 1. Continuous warm forest drone pad (Fundamental + Fifth) - highly audible!
      const drone1 = ctx.createOscillator();
      const drone2 = ctx.createOscillator();
      const droneGain = ctx.createGain();
      
      drone1.type = "sine";
      drone1.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
      drone2.type = "triangle";
      drone2.frequency.setValueAtTime(220.00, ctx.currentTime); // A3

      droneGain.gain.setValueAtTime(0.18, ctx.currentTime);

      drone1.connect(droneGain);
      drone2.connect(droneGain);
      droneGain.connect(mainGain);

      drone1.start(0);
      drone2.start(0);

      activeNodesRef.current.push(drone1, drone2);

      // 2. Gentle flute melody (G major pentatonic) - 0% rain static!
      const forestMelodyInterval = setInterval(() => {
        if (Math.random() > 0.3) {
          const now = ctx.currentTime;
          const flute = ctx.createOscillator();
          const fluteGain = ctx.createGain();
          
          flute.type = "sine";
          const notes = [293.66, 329.63, 392.00, 440.00, 523.25, 587.33]; // G major pentatonic (D4, E4, G4, A4, C5, D5)
          const freq = notes[Math.floor(Math.random() * notes.length)];
          flute.frequency.setValueAtTime(freq, now);
          
          const vib = ctx.createOscillator();
          const vibGain = ctx.createGain();
          vib.frequency.setValueAtTime(6.0, now);
          vibGain.gain.setValueAtTime(freq * 0.005, now);
          vib.connect(vibGain);
          vibGain.connect(flute.frequency);
          vib.start(now);
          
          fluteGain.gain.setValueAtTime(0, now);
          fluteGain.gain.linearRampToValueAtTime(0.045, now + 0.15); // soft blow
          fluteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
          
          flute.connect(fluteGain);
          fluteGain.connect(mainGain);
          flute.start(now);
          flute.stop(now + 2.0);
          
          setTimeout(() => {
            try { vib.stop(); } catch(e){}
            try { vib.disconnect(); } catch(e){}
          }, 2000);
        }
      }, 3000);
      intervalsRef.current.push(forestMelodyInterval as any);

      // 3. Periodic bird chirps
      const birdInterval = setInterval(() => {
        if (Math.random() > 0.4) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          const baseFreq = 1600 + Math.random() * 700;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq - 500, now + 0.12);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.03, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

          osc.connect(gain);
          gain.connect(mainGain);
          osc.start(now);
          osc.stop(now + 0.15);
        }
      }, 2500);
      intervalsRef.current.push(birdInterval as any);

    } else if (type === "ocean") {
      // 1. Continuous deep ocean floor hum (A2 + E3)
      const drone1 = ctx.createOscillator();
      const drone2 = ctx.createOscillator();
      const droneGain = ctx.createGain();

      drone1.type = "sine";
      drone1.frequency.setValueAtTime(110.00, ctx.currentTime); // A2
      drone2.type = "triangle";
      drone2.frequency.setValueAtTime(164.81, ctx.currentTime); // E3

      droneGain.gain.setValueAtTime(0.2, ctx.currentTime);

      drone1.connect(droneGain);
      drone2.connect(droneGain);
      droneGain.connect(mainGain);

      drone1.start(0);
      drone2.start(0);

      activeNodesRef.current.push(drone1, drone2);

      // 2. Wave washing: pink noise with deep, slow LFO swell (8s cycle)
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, "pink");
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(300, ctx.currentTime);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.12, ctx.currentTime);

      noise.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(mainGain);
      noise.start(0);

      activeNodesRef.current.push(noise);

      // Wave LFO
      const lfo = ctx.createOscillator();
      const lfoFilterGain = ctx.createGain();
      const lfoAmpGain = ctx.createGain();

      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
      lfoFilterGain.gain.setValueAtTime(150, ctx.currentTime); // sweep filter 200Hz - 450Hz
      lfoAmpGain.gain.setValueAtTime(0.15, ctx.currentTime);   // sweep gain volume clearly (swell)

      lfo.connect(lfoFilterGain);
      lfoFilterGain.connect(filter.frequency);

      lfo.connect(lfoAmpGain);
      lfoAmpGain.connect(waveGain.gain);

      lfo.start();
      activeNodesRef.current.push(lfo);

      // 3. Periodic sea-gull calls
      const gullInterval = setInterval(() => {
        if (Math.random() > 0.6) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(1050, now + 0.1);
          osc.frequency.exponentialRampToValueAtTime(700, now + 0.35);
          
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.015, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
          
          osc.connect(gain);
          gain.connect(mainGain);
          osc.start(now);
          osc.stop(now + 0.45);
        }
      }, 8000);
      intervalsRef.current.push(gullInterval as any);

    } else if (type === "temple") {
      // 1. Continuous clean singing-bowl drone pad (D3 + A3 + D4 + A4) - 0% rain static!
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const droneGain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(220.00, ctx.currentTime); // A3
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(293.66, ctx.currentTime); // D4

      droneGain.gain.setValueAtTime(0.24, ctx.currentTime);

      osc1.connect(droneGain);
      osc2.connect(droneGain);
      osc3.connect(droneGain);
      droneGain.connect(mainGain);

      osc1.start(0);
      osc2.start(0);
      osc3.start(0);

      activeNodesRef.current.push(osc1, osc2, osc3);

      // 2. Periodic crystal wind chimes
      const chimeInterval = setInterval(() => {
        if (Math.random() > 0.3) {
          const now = ctx.currentTime;
          const carrier = ctx.createOscillator();
          const modulator = ctx.createOscillator();
          const modGain = ctx.createGain();
          const chimeGain = ctx.createGain();

          const notes = [587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66]; // D5 pentatonic scale
          const pitch = notes[Math.floor(Math.random() * notes.length)];

          carrier.type = "sine";
          carrier.frequency.setValueAtTime(pitch, now);

          modulator.type = "sine";
          modulator.frequency.setValueAtTime(pitch * 1.4, now);

          modGain.gain.setValueAtTime(pitch * 1.5, now);
          modGain.gain.exponentialRampToValueAtTime(0.1, now + 2.0);

          chimeGain.gain.setValueAtTime(0, now);
          chimeGain.gain.linearRampToValueAtTime(0.06, now + 0.04);
          chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

          modulator.connect(modGain);
          modGain.connect(carrier.frequency);

          carrier.connect(chimeGain);
          chimeGain.connect(mainGain);

          modulator.start(now);
          carrier.start(now);

          modulator.stop(now + 2.8);
          carrier.stop(now + 2.8);
        }
      }, 3500);
      intervalsRef.current.push(chimeInterval as any);

    } else if (type === "night") {
      // 1. Warm dark violet night drone pad (C3 + G3)
      const drone1 = ctx.createOscillator();
      const drone2 = ctx.createOscillator();
      const droneGain = ctx.createGain();

      drone1.type = "sine";
      drone1.frequency.setValueAtTime(130.81, ctx.currentTime); // C3
      drone2.type = "triangle";
      drone2.frequency.setValueAtTime(196.00, ctx.currentTime); // G3

      droneGain.gain.setValueAtTime(0.24, ctx.currentTime);

      drone1.connect(droneGain);
      drone2.connect(droneGain);
      droneGain.connect(mainGain);

      drone1.start(0);
      drone2.start(0);

      activeNodesRef.current.push(drone1, drone2);

      // 2. Synthesize steady background cricket chirps - 0% rain static!
      const cricketInterval = setInterval(() => {
        if (Math.random() > 0.2) {
          const now = ctx.currentTime;
          const chirpFreq = 3800 + Math.random() * 400;
          const pulses = 3 + Math.floor(Math.random() * 2);

          for (let p = 0; p < pulses; p++) {
            const start = now + p * 0.04;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = "sine";
            osc.frequency.setValueAtTime(chirpFreq, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.025, start + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.026);

            osc.connect(gain);
            gain.connect(mainGain);
            
            osc.start(start);
            osc.stop(start + 0.035);
          }
        }
      }, 1500);
      intervalsRef.current.push(cricketInterval as any);

    } else if (type === "lofi") {
      // 1. Continuous quiet vinyl crackle (reduced to 0.005 so it's not rain-like)
      const crackle = ctx.createBufferSource();
      crackle.buffer = createNoiseBuffer(ctx, "pink");
      crackle.loop = true;

      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.005, ctx.currentTime);

      crackle.connect(crackleGain);
      crackleGain.connect(mainGain);
      crackle.start(0);
      activeNodesRef.current.push(crackle);

      // 2. Warm repeating electric piano chord pad
      const chords = [
        [130.81, 164.81, 196.00, 246.94], // Cmaj7
        [146.83, 174.61, 220.00, 261.63], // Dmin7
        [164.81, 196.00, 246.94, 293.66], // Emin7
        [110.00, 146.83, 174.61, 220.00], // Amin7
      ];
      let chordIdx = 0;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.connect(mainGain);

      const playNextLofiChord = () => {
        const now = ctx.currentTime;
        const notes = chords[chordIdx];
        chordIdx = (chordIdx + 1) % chords.length;

        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now);

          // Pitch warble vibrato LFO
          const vibrato = ctx.createOscillator();
          const vibratoGain = ctx.createGain();
          vibrato.frequency.setValueAtTime(4.2 + Math.random() * 0.6, now);
          vibratoGain.gain.setValueAtTime(freq * 0.005, now);

          vibrato.connect(vibratoGain);
          vibratoGain.connect(osc.frequency);
          vibrato.start(now);

          // E-Piano strum attack & decay envelope
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.07, now + 0.3 + idx * 0.05); // warm strum
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);

          osc.connect(gain);
          gain.connect(filter);

          osc.start(now);
          osc.stop(now + 5.5);

          setTimeout(() => {
            try { vibrato.stop(); } catch(e){}
            try { vibrato.disconnect(); } catch(e){}
          }, 5500);
        });
      };

      playNextLofiChord();
      const chordInterval = setInterval(playNextLofiChord, 5200);
      intervalsRef.current.push(chordInterval as any);

      // 3. Sequenced Lo-Fi Drum Beat (Kick, Snare, Hi-hat at 120BPM)
      let step = 0;
      const lofiBeatInterval = setInterval(() => {
        const now = ctx.currentTime;

        // Kick drum (pitch sweep sine)
        if (step === 0 || step === 4 || (step === 3 && Math.random() > 0.5)) {
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.type = "sine";
          kickOsc.frequency.setValueAtTime(110, now);
          kickOsc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
          
          kickGain.gain.setValueAtTime(0.12, now);
          kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          
          kickOsc.connect(kickGain);
          kickGain.connect(mainGain);
          kickOsc.start(now);
          kickOsc.stop(now + 0.13);
        }

        // Snare (filtered white noise)
        if (step === 2 || step === 6) {
          const snareNoise = ctx.createBufferSource();
          snareNoise.buffer = createNoiseBuffer(ctx, "white");
          
          const snareFilter = ctx.createBiquadFilter();
          snareFilter.type = "bandpass";
          snareFilter.frequency.setValueAtTime(900, now);
          
          const snareGain = ctx.createGain();
          snareGain.gain.setValueAtTime(0.05, now);
          snareGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          
          snareNoise.connect(snareFilter);
          snareFilter.connect(snareGain);
          snareGain.connect(mainGain);
          snareNoise.start(now);
          snareNoise.stop(now + 0.15);
        }

        // Closed Hi-hat (short click)
        if (step % 2 === 1) {
          const hatNoise = ctx.createBufferSource();
          hatNoise.buffer = createNoiseBuffer(ctx, "white");
          
          const hatFilter = ctx.createBiquadFilter();
          hatFilter.type = "highpass";
          hatFilter.frequency.setValueAtTime(7500, now);
          
          const hatGain = ctx.createGain();
          hatGain.gain.setValueAtTime(0.02, now);
          hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
          
          hatNoise.connect(hatFilter);
          hatFilter.connect(hatGain);
          hatGain.connect(mainGain);
          hatNoise.start(now);
          hatNoise.stop(now + 0.05);
        }

        step = (step + 1) % 8;
      }, 250); // 250ms per step = 120 BPM eighth notes

      intervalsRef.current.push(lofiBeatInterval as any);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAllSounds();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playAmbience(currentAmbience);
    }
  };

  const handleSelectAmbience = (type: AmbienceType) => {
    setCurrentAmbience(type);
    localStorage.setItem("calmplay_ambience", type);
    if (isPlaying) {
      playAmbience(type);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="w-56 glass-premium rounded-2xl p-4 flex flex-col gap-3 shadow-2xl border border-white/10"
          >
            <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground tracking-wider uppercase">
              <span>Ambience Sound</span>
              {isPlaying && (
                <span className="flex gap-0.5 items-end h-2">
                  <span className="w-0.5 h-1 bg-accent animate-pulse" style={{ animationDelay: '0.1s' }} />
                  <span className="w-0.5 h-2 bg-accent animate-pulse" style={{ animationDelay: '0.3s' }} />
                  <span className="w-0.5 h-1.5 bg-accent animate-pulse" style={{ animationDelay: '0.2s' }} />
                </span>
              )}
            </div>

            {/* List of Ambience Options */}
            <div className="flex flex-col gap-1.5">
              {ambienceOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = currentAmbience === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectAmbience(opt.id)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium cursor-pointer transition-all ${
                      isSelected
                        ? "bg-white/10 text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? opt.color : "text-muted-foreground/60"}`} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-2 border-t border-white/5 pt-3 mt-1">
              {volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
              )}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 rounded-full glass-premium border border-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-white/20 transition-all shadow-lg cursor-pointer"
        >
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>

        <button
          onClick={handleTogglePlay}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl cursor-pointer border transition-all ${
            isPlaying
              ? "bg-accent text-accent-foreground border-accent/20 hover:scale-105"
              : "bg-primary text-primary-foreground border-primary/20 hover:scale-105"
          }`}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>
      </div>
    </div>
  );
}
