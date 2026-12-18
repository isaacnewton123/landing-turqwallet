# Turq Wallet Landing

Landing page for **Turq Wallet** — an open-source, self-custody post-quantum web wallet and safe AI-agent MCP interface built for Stellar Protocol 30.

## Tech Stack

- **Vite + React 19 + TypeScript**
- **Three.js** (`turq-quantum-vault.glb` interactive 3D vault disassembly)
- **GSAP + ScrollTrigger** (7-step chapter choreography + reduced-motion support)
- **Tailwind CSS v4**

## Development

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm test` | Run choreography unit tests |

## Project Structure

- `index.html`, `404.html` — Entry HTML pages and metadata/favicons
- `public/` — Static assets (`assets/turq-quantum-vault.glb`, logos, self-hosted fonts, favicons, `manifest.json`)
- `src/` — Application components, 3D scene (`VaultCanvas.tsx`), choreography logic, and copy (`data/site.ts`)
- `DESIGN.md` — Design and art direction specification
