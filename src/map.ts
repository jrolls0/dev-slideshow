/**
 * Canvas-based world map with real GeoJSON data from Natural Earth (via world-atlas).
 * Shows Cloudflare PoP locations as small orange dots and animates user→PoP connections.
 */

import { feature } from 'topojson-client';
// @ts-ignore — world-atlas ships JSON, no TS types
import landTopo from 'world-atlas/land-110m.json';

// ─── Types ───────────────────────────────────────────────────────────────────

interface GeoGeometry {
  type: string;
  coordinates: number[][][] | number[][][][];
}

interface GeoFeature {
  type: string;
  geometry: GeoGeometry;
}

interface GeoFeatureCollection {
  type: string;
  features: GeoFeature[];
}

// ─── Cloudflare PoP Locations (real lat/lon) ─────────────────────────────────
// All 347 Cloudflare data centers sourced from official IATA code list
// Format: [longitude, latitude]

const CF_POPS: [number, number][] = [
  [-3.93, 5.26],[-0.17, 5.61],[38.8, 8.98],[138.53, -34.95],[77.96, 27.16],
  [72.63, 23.08],[57.21, 50.25],[-106.61, 35.04],[3.22, 36.69],[77.04, 43.35],
  [-47.33, -22.74],[35.99, 31.72],[4.76, 52.31],[-150.0, 61.17],[7.81, 36.82],
  [47.48, -18.8],[-50.42, -21.14],[-70.34, -18.35],[-77.46, 38.94],
  [71.47, 51.02],[48.82, 38.75],[-57.52, -25.24],[23.94, 37.94],
  [-84.43, 33.64],[174.79, -37.01],[-97.67, 30.19],[44.23, 33.26],
  [50.05, 40.47],[114.93, 4.94],[77.71, 13.2],[100.75, 13.68],[-68.83, 44.81],
  [108.75, 34.45],[2.08, 41.3],[-74.78, 10.89],[47.66, 30.55],[109.29, 21.54],
  [35.49, 33.82],[20.31, 44.82],[-43.97, -19.62],[-48.48, -1.38],
  [13.29, 52.56],[85.81, 20.25],[74.48, 43.06],[-49.09, -26.83],
  [-74.15, 4.7],[-0.72, 44.83],[-71.01, 42.36],[-47.92, -15.87],
  [17.21, 48.17],[-59.49, 13.07],[153.12, -27.38],[4.48, 50.9],[26.1, 44.57],
  [19.26, 47.44],[-58.54, -34.82],[-78.73, 42.94],[-51.01, -26.78],
  [124.61, 8.42],[31.41, 30.12],[-114.02, 51.11],[-76.38, 3.54],
  [-47.13, -23.01],[-41.3, -21.7],[149.2, -35.31],[18.6, -33.96],
  [123.98, 10.31],[76.79, 30.67],[111.64, 28.92],[113.22, 28.19],
  [119.78, 31.92],[-52.66, -27.13],[-80.94, 35.21],[103.95, 30.56],
  [110.46, 19.93],[80.17, 12.99],[98.96, 18.77],[-87.9, 41.98],
  [91.81, 22.25],[106.65, 29.71],[172.53, -43.49],[-81.85, 41.41],
  [77.04, 11.03],[79.88, 7.18],[-82.89, 40.0],[-73.06, -36.77],
  [6.62, 36.28],[12.66, 55.62],[-8.49, 51.84],[-56.12, -15.65],
  [-49.18, -25.53],[-64.21, -31.32],[108.2, 16.04],[-17.49, 14.74],
  [121.54, 38.97],[-97.04, 32.9],[49.8, 26.47],[39.2, -6.88],
  [115.17, -8.75],[-104.67, 39.86],[-83.35, 42.21],[90.4, 23.84],
  [43.16, 11.55],[51.61, 25.26],[55.36, 25.25],[-6.27, 53.42],
  [31.12, -29.61],[-78.79, 35.88],[6.77, 51.29],[-3.37, 55.95],
  [43.96, 36.24],[-48.55, -27.67],[-38.53, -3.78],[113.07, 23.08],
  [8.54, 50.03],[130.45, 33.59],[119.67, 25.93],[25.92, -24.56],
  [6.11, 46.24],[-58.25, 6.5],[-49.22, -16.63],[12.28, 57.66],
  [-103.31, 20.52],[113.3, 23.39],[-90.53, 14.58],[-79.88, -2.16],
  [106.8, 26.54],[144.8, 13.48],[35.04, 32.81],[-63.51, 44.88],
  [9.99, 53.63],[105.81, 21.22],[31.09, -17.93],[24.96, 60.32],
  [106.65, 10.82],[147.51, -42.84],[113.92, 22.31],[-157.92, 21.32],
  [-95.34, 29.98],[116.98, 31.99],[78.43, 17.23],[-86.29, 39.72],
  [73.1, 33.62],[28.73, 41.26],[-48.82, -26.98],[27.16, 38.29],
  [-81.69, 30.49],[106.66, -6.13],[89.16, 23.18],[39.16, 21.68],
  [120.66, 30.7],[28.25, -26.13],[103.67, 1.64],[-48.8, -26.22],
  [-39.27, -7.22],[32.44, 0.04],[75.55, 11.92],[80.43, 26.4],
  [-94.71, 39.3],[120.35, 22.58],[67.16, 24.91],[85.36, 27.7],
  [30.14, -1.97],[-76.79, 17.94],[15.44, -4.39],[76.4, 10.15],
  [88.45, 22.65],[92.49, 56.17],[101.71, 2.75],[110.35, 1.48],
  [102.94, 25.11],[47.97, 29.23],[30.89, 50.35],[-68.19, -16.51],
  [3.32, 6.58],[74.4, 31.52],[116.41, 39.5],[103.62, 36.52],
  [-115.15, 36.08],[33.78, -13.79],[-77.11, -12.02],[-9.14, 38.78],
  [-0.46, 51.47],[-118.41, 33.94],[13.23, -8.86],[28.45, -15.33],
  [6.21, 49.63],[5.09, 45.73],[113.59, 22.15],[-3.57, 40.49],
  [112.71, -7.93],[73.53, 4.19],[50.63, 26.27],[-60.05, -3.04],
  [-2.27, 53.35],[121.02, 14.51],[32.57, -25.92],[5.22, 43.44],
  [-98.24, 26.18],[-75.42, 6.16],[144.84, -37.67],[-89.98, 35.04],
  [-99.07, 19.44],[-80.29, 25.79],[8.73, 45.63],[-93.22, 44.88],
  [28.03, 53.88],[39.59, -4.03],[-73.74, 45.47],[37.91, 55.41],
  [72.87, 19.09],[11.79, 48.35],[58.28, 23.59],[79.05, 21.09],
  [127.65, 26.2],[36.93, -1.32],[44.4, 31.99],[115.9, 28.86],
  [108.18, 22.6],[-86.68, 36.12],[46.09, 30.94],[-68.16, -38.95],
  [77.1, 28.57],[-74.17, 40.69],[33.62, 34.88],[-76.2, 36.89],
  [166.21, -22.01],[-97.6, 35.39],[-95.89, 41.3],[-0.62, 35.62],
  [135.24, 34.43],[11.1, 60.19],[-75.67, 45.32],[-1.51, 12.35],
  [13.09, 38.18],[-48.36, -10.29],[-79.38, 9.07],[-55.19, 5.45],
  [2.55, 49.01],[85.09, 25.59],[115.97, -31.94],[-75.24, 39.87],
  [104.84, 11.55],[-112.01, 33.43],[-80.23, 40.49],[57.68, -20.43],
  [-61.34, 10.6],[-122.6, 45.59],[-51.17, -29.99],[14.26, 50.1],
  [120.09, 36.36],[-100.19, 20.62],[-78.36, -0.13],[35.02, 32.27],
  [-34.92, -8.13],[-22.61, 63.99],[-47.78, -21.14],[-77.32, 37.51],
  [23.97, 56.92],[-43.25, -22.81],[46.7, 24.96],[12.25, 41.8],
  [55.51, -20.89],[-121.59, 38.7],[30.26, 59.8],[-111.98, 40.79],
  [-45.71, -12.07],[-98.47, 29.53],[-117.19, 32.73],[-122.38, 37.62],
  [-121.93, 37.36],[-84.21, 9.99],[-66.0, 18.44],[-87.92, 15.45],
  [-70.6, 19.41],[-70.79, -33.39],[-69.67, 18.43],[-106.7, 52.17],
  [-122.31, 47.45],[126.45, 37.47],[121.33, 31.2],[120.43, 30.24],
  [113.8, 22.64],[114.7, 38.28],[103.99, 1.35],[-96.74, 43.58],
  [21.62, 41.96],[23.41, 42.7],[-47.49, -23.48],[-61.79, 12.0],
  [-90.37, 38.75],[17.92, 59.65],[9.22, 48.69],[45.32, 35.56],
  [99.14, 9.13],[178.56, -18.04],[151.18, -33.95],[-49.41, -20.82],
  [-45.86, -23.23],[-46.47, -23.44],[-149.61, -17.55],[121.23, 25.08],
  [121.43, 28.56],[-84.35, 30.4],[24.83, 59.41],[-82.53, 27.98],
  [120.56, 15.19],[69.28, 41.26],[44.95, 41.67],[-87.22, 14.06],
  [34.89, 32.01],[22.97, 40.52],[89.42, 27.4],[117.35, 39.12],
  [-48.65, -26.88],[19.72, 41.41],[140.39, 35.76],[109.31, 27.88],
  [-79.63, 43.68],[10.23, 36.85],[-48.23, -18.88],[106.77, 47.84],
  [14.48, 35.86],[-123.18, 49.19],[16.57, 48.11],[102.56, 17.99],
  [25.29, 54.63],[-40.29, -20.26],[20.97, 52.17],[174.81, -41.33],
  [17.47, -22.48],[-97.24, 49.91],[16.89, 51.1],[118.41, 31.39],
  [112.29, 32.15],[104.96, 25.08],[102.04, 36.53],[-5.37, 6.9],
  [112.63, 37.75],[60.8, 56.74],[44.4, 40.15],[110.43, -7.79],
  [16.07, 45.74],[113.85, 34.53],[113.36, 22.52],[117.22, 36.86],
  [8.55, 47.46],
];

// Users placed in truly remote locations far from any PoP for visible connection lines
// [lon, lat, label]
const ANIMATED_USERS: [number, number, string][] = [
  [-100.0, 62.0, 'User'],    // Northern Canada wilderness → Winnipeg PoP
  [8.0, 20.0, 'User'],       // Sahara Desert → Algiers PoP
  [-68.0, -50.0, 'User'],    // Southern Patagonia → Neuquén PoP
  [80.0, 50.0, 'User'],      // Rural Kazakhstan → Astana/Yekaterinburg PoP
];

// ─── Projection ──────────────────────────────────────────────────────────────
// Equirectangular: lon/lat → canvas x/y

interface ProjectionParams {
  width: number;
  height: number;
  padX: number;
  padY: number;
}

function project(lon: number, lat: number, p: ProjectionParams): [number, number] {
  const x = p.padX + ((lon + 180) / 360) * (p.width - 2 * p.padX);
  const y = p.padY + ((90 - lat) / 180) * (p.height - 2 * p.padY);
  return [x, y];
}

// ─── Find nearest PoP to a user location ─────────────────────────────────────

function findNearestPop(lon: number, lat: number): [number, number] {
  let minDist = Infinity;
  let nearest: [number, number] = CF_POPS[0];
  for (const pop of CF_POPS) {
    const d = (pop[0] - lon) ** 2 + (pop[1] - lat) ** 2;
    if (d < minDist) {
      minDist = d;
      nearest = pop;
    }
  }
  return nearest;
}

// ─── Canvas Map Renderer ─────────────────────────────────────────────────────

let landGeoJSON: GeoFeatureCollection | null = null;

function getLandGeoJSON(): GeoFeatureCollection {
  if (!landGeoJSON) {
    // Decode TopoJSON → GeoJSON using topojson-client
    landGeoJSON = feature(landTopo as any, (landTopo as any).objects.land) as unknown as GeoFeatureCollection;
    // If it's a single Feature (not FeatureCollection), wrap it
    if (landGeoJSON.type === 'Feature') {
      landGeoJSON = {
        type: 'FeatureCollection',
        features: [landGeoJSON as unknown as GeoFeature],
      };
    }
  }
  return landGeoJSON;
}

// Draws a GeoJSON polygon ring on canvas
function drawRing(ctx: CanvasRenderingContext2D, coords: number[][], p: ProjectionParams) {
  if (coords.length === 0) return;
  const [sx, sy] = project(coords[0][0], coords[0][1], p);
  ctx.moveTo(sx, sy);
  for (let i = 1; i < coords.length; i++) {
    const [px, py] = project(coords[i][0], coords[i][1], p);
    ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// Draws all land masses
function drawLand(ctx: CanvasRenderingContext2D, p: ProjectionParams) {
  const geo = getLandGeoJSON();
  ctx.beginPath();

  for (const feat of geo.features) {
    const geom = feat.geometry;
    if (geom.type === 'Polygon') {
      for (const ring of geom.coordinates as number[][][]) {
        drawRing(ctx, ring, p);
      }
    } else if (geom.type === 'MultiPolygon') {
      for (const polygon of geom.coordinates as number[][][][]) {
        for (const ring of polygon) {
          drawRing(ctx, ring, p);
        }
      }
    }
  }

  // Fill land
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();

  // Stroke borders
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 0.5;
  ctx.stroke();
}

// Draws subtle grid lines
function drawGrid(ctx: CanvasRenderingContext2D, p: ProjectionParams) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 0.5;

  // Latitude lines every 30 degrees
  for (let lat = -60; lat <= 80; lat += 30) {
    ctx.beginPath();
    const [x0, y0] = project(-180, lat, p);
    const [x1, y1] = project(180, lat, p);
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  // Longitude lines every 30 degrees
  for (let lon = -180; lon <= 180; lon += 30) {
    ctx.beginPath();
    const [x0, y0] = project(lon, -70, p);
    const [x1, y1] = project(lon, 85, p);
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
}

// Draws PoP dots
function drawPops(ctx: CanvasRenderingContext2D, p: ProjectionParams, alpha: number = 1.0) {
  for (const [lon, lat] of CF_POPS) {
    const [x, y] = project(lon, lat, p);

    // Glow
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(246, 130, 31, ${0.15 * alpha})`;
    ctx.fill();

    // Dot
    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(246, 130, 31, ${0.9 * alpha})`;
    ctx.fill();
  }
}

// Draws a clearly visible user icon — white-filled circle with blue border and person silhouette
function drawUserIcon(ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number) {
  const r = 10;

  // Outer glow ring
  ctx.beginPath();
  ctx.arc(x, y, r + 4, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(59, 130, 246, ${0.12 * alpha})`;
  ctx.fill();

  // White-filled circle background
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * alpha})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(59, 130, 246, ${0.9 * alpha})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Person head
  ctx.beginPath();
  ctx.arc(x, y - 2.5, 3, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(59, 130, 246, ${0.95 * alpha})`;
  ctx.fill();

  // Person body (shoulders arc)
  ctx.beginPath();
  ctx.arc(x, y + 5.5, 4.5, Math.PI, 0, false);
  ctx.fillStyle = `rgba(59, 130, 246, ${0.85 * alpha})`;
  ctx.fill();
}

// Draws animated connection line from user to PoP with a traveling dot
function drawConnection(
  ctx: CanvasRenderingContext2D,
  ux: number, uy: number,
  px: number, py: number,
  progress: number,
  alpha: number,
  elapsed: number
) {
  if (progress <= 0) return;

  const clampedProgress = Math.min(progress, 1);
  const ex = ux + (px - ux) * clampedProgress;
  const ey = uy + (py - uy) * clampedProgress;

  // Line glow (wider, semi-transparent underneath)
  ctx.beginPath();
  ctx.moveTo(ux, uy);
  ctx.lineTo(ex, ey);
  ctx.strokeStyle = `rgba(246, 130, 31, ${0.2 * alpha})`;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Solid connection line (drawn portion)
  ctx.beginPath();
  ctx.moveTo(ux, uy);
  ctx.lineTo(ex, ey);
  ctx.strokeStyle = `rgba(246, 130, 31, ${0.8 * alpha})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Traveling dot along the line — moves repeatedly after connection completes
  const dotT = clampedProgress < 1
    ? clampedProgress                       // During initial draw, dot is at leading edge
    : ((elapsed * 0.5) % 1);               // After done, loop dot continuously
  const dotX = ux + (px - ux) * dotT;
  const dotY = uy + (py - uy) * dotT;

  // Bright outer glow on traveling dot
  ctx.beginPath();
  ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(246, 130, 31, ${0.3 * alpha})`;
  ctx.fill();

  // Inner solid traveling dot
  ctx.beginPath();
  ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(246, 130, 31, ${1.0 * alpha})`;
  ctx.fill();

  // White core on traveling dot for extra visibility
  ctx.beginPath();
  ctx.arc(dotX, dotY, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
  ctx.fill();

  // Pulsing ring at target PoP once connection is complete
  if (clampedProgress >= 1) {
    const ringPulse = 0.5 + 0.5 * Math.sin(elapsed * 3);
    ctx.beginPath();
    ctx.arc(px, py, 6 + ringPulse * 4, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(246, 130, 31, ${0.5 * alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

// Creates the canvas element HTML (to be inserted into the slide)
export function createMapHTML(): string {
  return `<canvas id="cf-map-canvas" style="width:100%;height:auto;display:block;"></canvas>`;
}

// Starts the map animation sequence. Returns a cancel function.
export function startMapAnimation(container: HTMLElement): { cancel: () => void } {
  const canvas = container.querySelector<HTMLCanvasElement>('#cf-map-canvas');
  if (!canvas) return { cancel: () => {} };

  // High-DPI support
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = container.clientWidth;
  const cssHeight = Math.round(cssWidth * 0.48); // ~2:1 aspect
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { cancel: () => {} };
  ctx.scale(dpr, dpr);

  const proj: ProjectionParams = {
    width: cssWidth,
    height: cssHeight,
    padX: 20,
    padY: 10,
  };

  // Animation state
  let cancelled = false;
  let startTime: number | null = null;
  let animFrameId: number;

  // Precompute user → nearest PoP mappings
  const userConnections = ANIMATED_USERS.map(([ulon, ulat, label]) => {
    const [plon, plat] = findNearestPop(ulon, ulat);
    const [ux, uy] = project(ulon, ulat, proj);
    const [px, py] = project(plon, plat, proj);
    return { ux, uy, px, py, label };
  });

  function render(timestamp: number) {
    if (cancelled) return;
    if (!startTime) startTime = timestamp;
    const elapsed = (timestamp - startTime) / 1000; // seconds

    ctx!.clearRect(0, 0, cssWidth, cssHeight);

    // Phase 1: Draw land (instant)
    drawGrid(ctx!, proj);
    drawLand(ctx!, proj);

    // Phase 2: Fade in PoP dots (0s → 1.5s)
    const popAlpha = Math.min(1, elapsed / 1.5);
    drawPops(ctx!, proj, popAlpha);

    // Phase 3: Users appear and connect (staggered, starting at 1.5s)
    const userStartDelay = 1.8;
    const userStagger = 0.7;
    const connectionDuration = 1.0;

    for (let i = 0; i < userConnections.length; i++) {
      const conn = userConnections[i];
      const userTime = elapsed - userStartDelay - i * userStagger;

      if (userTime < 0) continue;

      // User fades in over 0.4s
      const userAlpha = Math.min(1, userTime / 0.4);
      drawUserIcon(ctx!, conn.ux, conn.uy, userAlpha);

      // Connection line starts after user is visible (0.3s delay)
      const connTime = userTime - 0.3;
      if (connTime > 0) {
        const connProgress = Math.min(1, connTime / connectionDuration);
        // Ease-out cubic
        const easedProgress = 1 - Math.pow(1 - connProgress, 3);
        drawConnection(ctx!, conn.ux, conn.uy, conn.px, conn.py, easedProgress, userAlpha, connTime);
      }
    }

    // Keep animating indefinitely so traveling dots continue moving
    animFrameId = requestAnimationFrame(render);
  }

  function renderStaticFrame() {
    if (cancelled) return;
    ctx!.clearRect(0, 0, cssWidth, cssHeight);
    drawGrid(ctx!, proj);
    drawLand(ctx!, proj);
    drawPops(ctx!, proj, 1.0);

    // Draw all users and connections at full opacity
    for (const conn of userConnections) {
      drawUserIcon(ctx!, conn.ux, conn.uy, 1.0);
      drawConnection(ctx!, conn.ux, conn.uy, conn.px, conn.py, 1.0, 1.0, 0);
    }
  }

  animFrameId = requestAnimationFrame(render);

  return {
    cancel: () => {
      cancelled = true;
      cancelAnimationFrame(animFrameId);
      ctx!.clearRect(0, 0, cssWidth, cssHeight);
    },
  };
}
