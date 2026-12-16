# Saurav Chakraborty Portfolio

Astro + React + React Three Fiber (Three.js) + GSAP + Lucide + TypeScript.

## Run
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in ./dist
npm run preview
```

## How the 3D scroll works
After the About section the page becomes one pinned "workspace" (`Stage.astro`, 1000vh tall).
- `src/lib/stage.ts` holds the camera path (`KEYS`) and panel timings (`PANELS`). Tweak these to change pacing.
- `Workspace3D.tsx` flies the camera: wide shot, zoom into the laptop screen, pull out, zoom into the monitor, tablet, final wide shot.
- The content windows are plain HTML in `Stage.astro`; a small script scales them out of the active screen.
- With JavaScript off or `prefers-reduced-motion`, the windows simply stack as normal sections.

## Edit content
All text lives in `src/data/portfolio.ts`.

## Structure
- `src/layouts/Layout.astro`: SEO, fonts, JSON-LD, GSAP scroll reveals
- `src/components/Hero3D.tsx`: the only file that loads three.js (client-only island)
- `src/components/Nav.tsx`, `Skills.tsx`: React islands
- `Hero / About / Experience / Education / Contact .astro`: static HTML, zero JS
- `src/styles/global.css`: design tokens + breakpoints (mobile, tablet, laptop, desktop, 1920px+, 2560px+)

## Deploy to GitHub Pages
Set `site` and `base` in `astro.config.mjs`, then use the official Astro GitHub Pages action.
