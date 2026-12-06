# GDG on Campus — Cambridge Institute of Technology

Official interactive community website for **Google Developer Groups (GDG) on Campus** at **Cambridge Institute of Technology, Bengaluru** ([gdgcit.in](https://gdgcit.in)).

## Overview

Built as a fast, responsive single-page application, the site showcases the campus developer community, its five specialized technical and creative tracks, student leadership, advisors, events, partners, and ways to get involved.

### Highlights

- **Interactive 3D Hero Stage**: Live Three.js kinetic GDG emblem paired with a continuous `GDG ON CAMPUS · CIT BENGALURU` marquee strip.
- **Revolving 3D Teams Turntable**: Interactive Three.js showcase for all five teams with custom procedural 3D sculptures, smooth constant-speed orbital transitions, and continuous spin:
  - **01 · AI/ML & Robotics** — Standalone 3D robot model
  - **02 · Web Development & DevOps** — HTML `< >` & GitHub Octocat fusion model
  - **03 · Cybersecurity & Blockchain** — Padlock encircled by an interlinked blockchain ring
  - **04 · Marketing & Curation** — Broadcast megaphone & acoustic rings
  - **05 · Social Media & UX Design** — Minimalist smartphone wireframe with geometric UI blocks
- **Terminal-Style Events Explorer**: Interactive command-line showcase featuring hover focus spotlighting and expandable event details.
- **Core Leadership, Advisors & Partners**: Clean profile cards with direct social links, ZYNEX partner showcase, FAQ accordion, and validated contact form.
- **Light & Dark Themes**: Full theme toggle with smooth transitions and accessible contrast.
- **Performance Tuned**: Lazy-loaded 3D canvases, viewport-aware animation pausing when offscreen or idle, code-split vendor chunks, and optimized WebP imagery.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **3D Graphics**: Three.js
- **Animations & Smooth Scroll**: Motion (`motion/react`) + Lenis
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Local Development

```bash
# Install dependencies
npm install

# Start the development server (runs on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npx tsx --test src/utils/*.test.ts` | Runs unit tests for math, state, validation, and 3D sculpture utilities |

## Project Structure

```text
.
├── index.html                  # App entry HTML & metadata
├── public/                     # Static public assets & WebP imagery
├── scripts/
│   └── convert-to-webp.mjs     # Sharp-based WebP image conversion utility
├── src/
│   ├── App.tsx                 # Root layout, theme state, and Lenis scroll setup
│   ├── index.css               # Tailwind v4 theme tokens & keyframe animations
│   ├── components/             # Page sections, UI cards, and Three.js canvases
│   ├── data/
│   │   └── siteData.ts         # Centralized copy, teams, leaders, advisors, events, partners & FAQ
│   └── utils/                  # Pure helpers, math utilities, procedural 3D builders & unit tests
└── vite.config.ts              # Vite build & manual chunking configuration
```

## Updating Content

Most site text, team details, leadership/advisor profiles, social URLs, events, partner links, and FAQs live in `src/data/siteData.ts`. Update entries there and rebuild to reflect changes across the site.

## Deploying to Vercel

This project builds to static files and requires no backend server or environment variables.

1. Push the repository to GitHub (or GitLab / Bitbucket).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Use the default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

Alternatively, deploy directly from your terminal:

```bash
npx vercel --prod
```

## License

Built for Google Developer Groups on Campus — Cambridge Institute of Technology, Bengaluru.
