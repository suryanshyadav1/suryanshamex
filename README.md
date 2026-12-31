# Suryansh Yadav — Interactive 3D Developer Portfolio

An immersive, scroll-driven 3D space-to-city personal portfolio built with **React**, **TypeScript**, **Three.js**, **React Three Fiber**, **Drei**, **GSAP + ScrollTrigger**, **Framer Motion**, and **Tailwind CSS**.

## Journey Overview

1. **Scene 01 — Deep Space Introduction**: Procedural starfield, Milky Way band, volumetric GLSL nebulae, rotating plasma Sun with corona, and optional spatial Web Audio soundscape.
2. **Scene 02 — Solar System Journey**: Orbiting planets (Mercury, Venus, Earth, Mars, Jupiter, Saturn with concentric rings, Uranus, Neptune) with subtle orbital labels.
3. **Scene 03 — Earth Approach & India Zoom**: Real `world-atlas` (`countries-50m.json`) coastlines with night-side city lights, drifting cloud cover, Rayleigh atmosphere halo, and India (`21°N 79°E`) highlight dive.
4. **Scene 04 — City Landing**: Multi-layered atmospheric cloud descent into a twilight futuristic skyline with moving traffic, reflective streets, and clean metallic skyscraper rooftops.
5. **Scene 05–09 — Interactive Portfolio City**: Five interactive buildings (**About Me**, **Skills** with orbiting 3D tech cards, **Projects**, **Experience**, and **Contact**), building wall portrait displays, glassmorphism panels, and a live embedded `suryanshyaduvanshi.netlify.app` scroll finale.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment (GitHub Pages)

This repository includes `.github/workflows/deploy.yml` and uses `base: './'` in `vite.config.ts`. After pushing to `main`, enable **Settings → Pages → Source: GitHub Actions** to publish automatically.
