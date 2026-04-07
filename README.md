# Cloudflare Developer Platform — Pitch Slideshow

A locally-served, animated presentation for pitching the Cloudflare Developer Platform.

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Navigation

| Control | Action |
|---------|--------|
| `→` / `↓` / `Space` | Next slide |
| `←` / `↑` | Previous slide |
| Click nav dots | Jump to slide |
| Click `‹` / `›` buttons | Prev / next |

## Slides

1. **Title / Hook** — "20% of the Internet — yours by default" + stat badge
2. **Region: Earth** — SVG world map with 330+ animated data center dots + stat counters
3. **Integrated Primitives** — Card grid: Workers, R2, D1, Workers AI, Durable Objects, Queues/KV
4. **Bindings vs. AWS** — Split-screen typewriter code comparison
5. **Closing** — "Developers develop. We handle the plumbing."

## Tech Stack

- **TypeScript** + **Vite** (vanilla-ts)
- CSS animations (no external animation libraries)
- Google Fonts (Inter)

## Deploying to Workers (later)

This project is structured for easy migration to Cloudflare Workers when ready.
