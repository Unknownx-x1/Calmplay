# 🌸 CalmPlay

CalmPlay is a premium, immersive digital sanctuary designed to gently interrupt stress loops and restore focus through whimsical, sensory mini-games and an evolving 3D garden ecosystem. 

Unlike standard wellness applications, CalmPlay avoids anxiety-inducing metrics, streaks, or checklists. It focuses entirely on feelings-first interactions and natural progression.

---

## ✨ Features

### 🌌 Evolving 3D Digital Garden
*   An isometric floating Zen Island that grows in detail alongside the user's sessions.
*   **12-Stage Milestones**: Unlocks visual features (Sprouts, Wildflowers, Swimming Koi, Cherry Trees, Bridges, Waterfalls, Foxes, and a Zen Cabin) based on total completed sessions.
*   **Interactive Controls**: Click to drop fish food, pet the fox to spawn hearts, toggle lanterns, drag/pan the island, and adjust zoom/rotation.
*   **Time & Season Cycles**: Real-time render states for Spring (blossoms), Summer (lush green), Autumn (amber leaves), and Winter (snow, frozen pond), as well as Morning, Afternoon, Sunset, and Night (stars and fireflies).

### 🎶 Procedural Ambience Synthesizer
*   **Pure Web Audio API**: Environment soundscapes (Rain, Forest, Ocean, Temple Garden, Night, Lo-fi Beats) synthesized dynamically in-browser—zero media assets needed.
*   **Interactive Lo-Fi Drum Machine**: Synthesizes a real live kick, snare, and hi-hat hip-hop beat at 120 BPM.
*   **Cozy Woodwinds & Chimes**: Incorporates organic details like pentatonic flute melodies, crystal chimes, crickets, and sea-gull calls.

### 🧩 Tactile Mini-Games
*   **Bubble Pop**: Respiration bubble with expanding breathing prompts and satisfying sound effects.
*   **Koi Pond**: Swipe to guide golden fish and spawn ripples.
*   **Bloom Maze**: Hover-guided marble puzzle that spawns flowers when touched.
*   **Constellation Maker**: Connect glowing stars sequentially to unlock celestial chimes and diagrams.

### 📖 Interactive Science Storytelling
*   Visualizes the neurological mechanism of play using an HTML5 Canvas particle accumulator.
*   Interactive drag bubble that physically dampens background chaos and warms lighting, showing the calming effect in real-time.

---

## 🛠️ Tech Stack
*   **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
*   **Motion & Gestures**: Framer Motion
*   **Icons**: Lucide React
*   **Routing**: Wouter
*   **Audio**: Web Audio API (procedural synthesis)

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### 3. Verify Code Quality & Build
```bash
# Run TypeScript compilation check
npm run typecheck

# Run Production Bundler
npm run build
```

---

## ☁️ Deployment (Vercel)

This project contains a pre-configured `vercel.json` file for Vite single-page application routing redirection.

When deploying to Vercel, it works out-of-the-box with **zero-configuration**:
1.  **Framework Preset**: Vite (detected automatically).
2.  **Build Command**: `npm run build`
3.  **Output Directory**: `dist` (default).
