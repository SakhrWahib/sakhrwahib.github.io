# sakhrwahib.github.io

Personal site of **Sakhr Wahib — Senior Backend Developer · E-commerce Systems**.

**Live:** https://sakhrwahib.github.io

## Stack
- **React 19 + TypeScript**, built with **Vite**
- **Three.js** with custom **GLSL shaders**: ~14k GPU-animated particles on orbital rings, a fresnel core and a scrolling grid floor, in a single lazily loaded chunk
- **Tailwind CSS 4**, self-hosted variable fonts
- Deployed by **GitHub Actions** to GitHub Pages on every push to `main`

## Performance choices
- The 3D scene loads after first paint (`requestIdleCallback` + dynamic import), so the page is interactive immediately
- Pixel ratio capped at 1.5, rendering pauses when the tab is hidden, and a single still frame for `prefers-reduced-motion`
- The hero animates with pure CSS; the rest reveals on scroll with `IntersectionObserver`
- Videos use `preload="none"` with posters and `faststart` MP4s

## Run locally
```bash
npm ci
npm run dev
```
