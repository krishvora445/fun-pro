<p align="center">
  <h1 align="center">🚀 Antigravity</h1>
  <p align="center">
    <em>An experimental Three.js playground that defies expectations — and gravity.</em>
  </p>
</p>

---

## The Story Behind This Project

This project was born out of a single debate.

Someone told me, *"AI can't do amazing work."*
I disagreed. Strongly.

My argument was simple: **AI can absolutely create amazing things — if you know how to use it and what to use it for.** It's not about the tool replacing the artist; it's about the artist wielding a new kind of brush.

So I set out to prove it. **Antigravity** is a fun, personal exploration project where I push the boundaries of what's possible when human creativity meets AI-assisted development. Every scene, every interaction, every floating particle in this project is a testament to that belief.

This is my laboratory. My playground. My proof of concept — not just of Three.js, but of a new way of building things.

---

## What Is This?

**Antigravity** is a production-quality, interactive 3D website built with **React Three Fiber** and **Three.js**. It features five distinct scenes, each exploring a different aspect of real-time 3D on the web — from scroll-driven animations and dynamic lighting to physics simulations and time-of-day systems.

It's not a template. It's not a tutorial project. It's an experiment that kept growing.

---

## ✨ Scenes & Experiences

| # | Scene | What Happens |
|---|-------|-------------|
| 1 | **Hero** | A scroll-reactive 3D landing page with parallax depth and orbital camera controls |
| 2 | **Light Playground** | Your mouse becomes a light source — toggle between matte, metal, and glass materials in real time |
| 3 | **Glass Experiment** | Physically-based glass rendering with refraction, reflection, and switchable lighting presets |
| 4 | **First-Person Room** | Walk through an enclosed 3D room, click on objects, and trigger interactions via raycasting |
| 5 | **Time Scene** | A living 24-hour sun cycle — drag a slider and watch the world shift from dawn to dusk |

### 🌌 Global Systems

- **Antigravity Mode** — Toggle a subtle upward float on every object in the scene. Because why not defy physics?
- **Performance Optimization** — Dynamic pixel ratio adjustment, conditional rendering, and mobile-aware fallbacks to keep things silky smooth.
- **Responsive Design** — Full mobile support with gracefully reduced complexity where needed.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **UI Framework** | React 19 + TypeScript |
| **3D Engine** | Three.js (r182) via React Three Fiber |
| **3D Utilities** | @react-three/drei |
| **Post-Processing** | @react-three/postprocessing (Bloom, etc.) |
| **Animation** | GSAP + ScrollTrigger |
| **State Management** | Zustand |
| **Build Tool** | Vite 7 |
| **Language** | TypeScript 5.9 |

---

## 📂 Project Structure

```
src/
├── components/
│   ├── scenes/                  # The five core 3D experiences
│   │   ├── HeroScene.tsx        # Scroll-driven parallax landing
│   │   ├── LightPlayground.tsx  # Interactive mouse-light scene
│   │   ├── GlassExperiment.tsx  # PBR glass & refraction lab
│   │   ├── FirstPersonRoom.tsx  # Walkable first-person room
│   │   └── TimeScene.tsx        # Dynamic day/night cycle
│   └── ui/                      # Overlay controls & navigation
│       ├── Navigation.tsx
│       ├── MaterialToggle.tsx
│       ├── LightingPresetToggle.tsx
│       ├── TimeSlider.tsx
│       ├── AntigravityToggle.tsx
│       └── ui.css
├── hooks/
│   ├── useAntigravity.ts        # Floating physics logic
│   ├── useMouseLight.ts         # Mouse-to-3D coordinate mapping
│   └── useTimeOfDay.ts          # Sun position & color temperature
├── store/
│   └── store.ts                 # Zustand global state
├── App.tsx                      # Main app shell & scene router
├── main.tsx                     # Entry point
└── index.css                    # Global styles & design tokens
```

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/your-username/antigravity-website.git
cd antigravity-website

# Install dependencies
npm install

# Fire up the dev server
npm run dev
```

### Other Commands

```bash
npm run build      # Production build (TypeScript check + Vite)
npm run preview    # Preview the production bundle locally
npm run lint       # Run ESLint
```

---

## 🎮 Controls

| Scene | How to Interact |
|-------|----------------|
| **Hero** | Scroll to rotate the camera · Drag to orbit around the scene |
| **Light Playground** | Move your mouse — the light follows · Toggle material types |
| **Glass Experiment** | Orbit controls to inspect · Switch between lighting presets |
| **First-Person Room** | Click to enter pointer lock · Click objects to interact |
| **Time Scene** | Drag the slider to scrub through a full 24-hour cycle |

---

## ⚡ Performance Philosophy

This project doesn't just look good — it *runs* well:

- **Single WebGL Canvas** — All five scenes share one rendering context. No wasted GPU resources.
- **Conditional Rendering** — Only the currently active scene is mounted and rendered.
- **PerformanceMonitor** — Dynamically adjusts device pixel ratio based on real-time FPS.
- **Mobile Fallbacks** — Shadows, anti-aliasing, and post-processing effects are disabled on lower-end devices.
- **Material Caching** — Shared materials are reused across components to avoid unnecessary GPU memory allocation.

---

## 🌐 Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |

---

## 💡 Why "Fun Pro"?

The parent folder is called `fun_pro` for a reason. This isn't client work. This isn't a startup MVP. This is the kind of project you build at 2 AM because an idea won't let you sleep — the kind that starts with *"I wonder if..."* and ends with something you're genuinely proud of.

It's professional in execution, playful in spirit, and relentless in curiosity.

---

## 📜 License

MIT — Do whatever you want with it. Just maybe defy a little gravity along the way.

---

<p align="center">
  <strong>Built with curiosity, caffeine, and the stubborn belief that AI + human creativity = something amazing.</strong>
</p>
