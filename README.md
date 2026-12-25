# AETHER — Interactive Resume Portfolio

Interactive 3D scroll-driven resume and portfolio for **Jeeva M**.

- **Live site:** https://aether-resume.vercel.app
- **Repository:** https://github.com/Jeevamoorthy/aether-resume

## Chapters

1. **The Entry** — Hero introduction and interactive Three.js scene
2. **The Mind** — Orbitable graph covering recurrence, layers, and rewiring
3. **The Machine** — Hardware and local inference breakdown (CPU, VRAM, GPU cores, quantization, decoding, thermals)
4. **The Laboratory** — Interactive case studies for selected projects
5. **The Thinking Process** — Engineering notes and principles
6. **The Archive** — Benchmarks, architecture notes, and additional repository links
7. **The Connection** — Contact details and resume download (`public/Jeeva.pdf`)

## Featured Projects

- **Paper Voyage** (`Three.js · Vite`) — Ocean wave physics for a folded paper boat
- **Traffic Analysis** (`Video analytics · Tracking`) — Multi-frame vehicle identity tracking and line-crossing counts
- **Path Navigator** (`Path prediction · Graphs`) — Sliding-window path following with junction graph state
- **GraphAudit** (`React · Cytoscape.js`) — Fraud review study over transaction networks
- **Qwen4 Forge** (`Rust · llama.cpp · CUDA`) — Single-executable local coding agent with context compaction

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Three.js** (with `RoomEnvironment` and custom geometry/scenes)
- **GSAP**
- **Manrope** & **IBM Plex Mono** (via `@fontsource`)
- **Playwright** (visual verification scripts)

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Type-checks with `tsc` and builds the static bundle into `dist/`.

## Navigation

- Scroll vertically or use `ArrowDown` / `ArrowRight` and `ArrowUp` / `ArrowLeft` to move between stops.
- Drag horizontally on the 3D canvas to rotate the geometry.
- Press `Esc` to close the chapter index menu.
- Optional Web Audio sound toggle in the top header.
