/**
 * Slide content generators and per-slide animation controllers.
 * Each slide has: buildHTML() to generate markup, activate() to trigger animations,
 * and deactivate() to clean up running animations.
 */

import { typewriter, countUp, staggerReveal, fadeIn } from './animations';
import { createMapHTML, startMapAnimation } from './map';

// ─── Types ───────────────────────────────────────────────────────────────────

interface SlideController {
  activate: () => void;
  deactivate: () => void;
}

// Tracks active animation cancellers per slide so we can clean up on navigate
const activeAnimations: Map<number, Array<{ cancel: () => void }>> = new Map();

function registerAnimation(slideIndex: number, anim: { cancel: () => void }) {
  if (!activeAnimations.has(slideIndex)) activeAnimations.set(slideIndex, []);
  activeAnimations.get(slideIndex)!.push(anim);
}

function cancelAnimations(slideIndex: number) {
  const anims = activeAnimations.get(slideIndex);
  if (anims) {
    anims.forEach((a) => a.cancel());
    activeAnimations.set(slideIndex, []);
  }
}

// ─── Cloudflare Logo SVG ─────────────────────────────────────────────────────

const CF_LOGO_HTML = `<img class="cf-logo" src="/cloudflare-logo.png" alt="Cloudflare" />`;

const CF_LOGO_SMALL = `<div class="cf-wordmark cf-wordmark-small">cloudflare</div>`;


// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 1 — Title / Hook
// ═══════════════════════════════════════════════════════════════════════════════

function buildSlide1(): string {
  return `
    <div class="slide slide-title-bg" data-slide="0">
      <canvas id="s1-particles" class="s1-particles"></canvas>

      <div class="s1-content">
        ${CF_LOGO_HTML}

        <h1 class="s1-title" style="opacity:0">
          Cloudflare <span class="gradient-text">Developer Platform</span>
        </h1>

        <div class="s1-value-props" style="opacity:0">
          <div class="s1-card">
            <div class="s1-card-icon">🚀</div>
            <div class="s1-card-title">Innovate faster</div>
            <div class="s1-card-desc">Ship quality code without managing infrastructure</div>
          </div>
          <div class="s1-card">
            <div class="s1-card-icon">💰</div>
            <div class="s1-card-title">Lower costs</div>
            <div class="s1-card-desc">Zero egress fees, no surprise bills, pay for what you use</div>
          </div>
          <div class="s1-card">
            <div class="s1-card-icon">📈</div>
            <div class="s1-card-title">Scale effortlessly</div>
            <div class="s1-card-desc">Auto-scaling on a global serverless foundation</div>
          </div>
        </div>

        <p class="s1-sub" style="opacity:0">
          Build and deploy full-stack and AI applications on a globally distributed serverless foundation — no infrastructure to manage.
        </p>
      </div>
    </div>
  `;
}

// Animated particle network background for slide 1
function startS1Particles(canvas: HTMLCanvasElement): { cancel: () => void } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { cancel: () => {} };

  const dpr = window.devicePixelRatio || 1;
  let w = 0, h = 0;
  let cancelled = false;
  let frameId: number;

  interface Particle { x: number; y: number; vx: number; vy: number; r: number; alpha: number; }
  const particles: Particle[] = [];
  const PARTICLE_COUNT = 50;
  const CONNECT_DIST = 120;

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    w = parent.clientWidth;
    h = parent.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx!.scale(dpr, dpr);
  }

  function init() {
    resize();
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.3 + 0.1,
      });
    }
  }

  function draw() {
    if (cancelled) return;
    ctx!.clearRect(0, 0, w, h);

    // Draw connection lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const lineAlpha = (1 - dist / CONNECT_DIST) * 0.08;
          ctx!.beginPath();
          ctx!.moveTo(particles[i].x, particles[i].y);
          ctx!.lineTo(particles[j].x, particles[j].y);
          ctx!.strokeStyle = `rgba(246, 130, 31, ${lineAlpha})`;
          ctx!.lineWidth = 0.5;
          ctx!.stroke();
        }
      }
    }

    // Draw and move particles
    for (const p of particles) {
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(246, 130, 31, ${p.alpha})`;
      ctx!.fill();

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }

    frameId = requestAnimationFrame(draw);
  }

  init();
  draw();

  return {
    cancel: () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
    },
  };
}

function controlSlide1(): SlideController {
  return {
    activate: () => {
      const title = document.querySelector('.s1-title') as HTMLElement;
      const valueProps = document.querySelector('.s1-value-props') as HTMLElement;
      const sub = document.querySelector('.s1-sub') as HTMLElement;
      const canvas = document.querySelector('#s1-particles') as HTMLCanvasElement;

      if (canvas) {
        const particleAnim = startS1Particles(canvas);
        registerAnimation(0, particleAnim);
      }
      if (title) registerAnimation(0, fadeIn(title, 200));
      if (valueProps) registerAnimation(0, fadeIn(valueProps, 500));
      if (sub) registerAnimation(0, fadeIn(sub, 800));
    },
    deactivate: () => cancelAnimations(0),
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 2 — Region: Earth (Global Network)
// ═══════════════════════════════════════════════════════════════════════════════

function buildSlide2(): string {
  return `
    <div class="slide slide-map-bg" data-slide="1">
      <h1 class="slide-headline s2-headline" style="opacity:0; margin-bottom: 8px;">
        Region: <span class="gradient-text">Earth</span>
      </h1>
      <p class="slide-subheadline s2-sub" style="opacity:0; margin-bottom: 16px;">
        Deploy once — live everywhere, instantly. Auto-scaling included.
      </p>

      <div class="map-container s2-map" style="opacity:0">
        ${createMapHTML()}
      </div>

      <div class="stats-row s2-stats">
        <div class="stat-item">
          <div class="stat-number" data-count="335" data-suffix="+">0</div>
          <div class="stat-label">Cities worldwide</div>
        </div>
        <div class="stat-item">
          <div class="stat-number" data-count="50" data-suffix="ms" data-prefix="<">0</div>
          <div class="stat-label">From 95% of users</div>
        </div>
        <div class="stat-item">
          <div class="stat-number" data-count="200" data-suffix="+">0</div>
          <div class="stat-label">Cities with GPUs</div>
        </div>
        <div class="stat-item">
          <div class="stat-number s2-zero-cold" style="color: var(--cf-orange);">Zero</div>
          <div class="stat-label">Cold starts</div>
        </div>
      </div>
    </div>
  `;
}

function controlSlide2(): SlideController {
  return {
    activate: () => {
      const headline = document.querySelector('.s2-headline') as HTMLElement;
      const sub = document.querySelector('.s2-sub') as HTMLElement;
      const mapContainer = document.querySelector('.s2-map') as HTMLElement;
      const statItems = Array.from(document.querySelectorAll('.s2-stats .stat-item')) as HTMLElement[];
      const statNumbers = document.querySelectorAll('.s2-stats .stat-number[data-count]');

      if (headline) registerAnimation(1, fadeIn(headline, 100));
      if (sub) registerAnimation(1, fadeIn(sub, 300));
      if (mapContainer) registerAnimation(1, fadeIn(mapContainer, 500));

      // Start canvas map animation (PoP dots fade in + user→PoP connections)
      if (mapContainer) {
        const mapAnimTimer = setTimeout(() => {
          const mapAnim = startMapAnimation(mapContainer);
          registerAnimation(1, mapAnim);
        }, 600);
        registerAnimation(1, { cancel: () => clearTimeout(mapAnimTimer) });
      }

      // Stagger stats
      if (statItems.length) {
        registerAnimation(1, staggerReveal(statItems, 150, 800));
      }

      // Count up numbers
      statNumbers.forEach((el) => {
        const target = parseInt(el.getAttribute('data-count') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const prefix = el.getAttribute('data-prefix') || '';
        const timer = setTimeout(() => {
          registerAnimation(1, countUp(el as HTMLElement, target, 1800, suffix, prefix));
        }, 1000);
        registerAnimation(1, { cancel: () => clearTimeout(timer) });
      });
    },
    deactivate: () => {
      cancelAnimations(1);
      // Reset stat items
      document.querySelectorAll('.s2-stats .stat-item').forEach((el) => {
        el.classList.remove('visible');
      });
      // Reset map
      const mapContainer = document.querySelector('.s2-map') as HTMLElement;
      if (mapContainer) {
        mapContainer.style.opacity = '0';
        mapContainer.style.transform = 'translateY(20px)';
      }
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 3 — Integrated Primitives
// ═══════════════════════════════════════════════════════════════════════════════

// 4-pillar ecosystem data
interface PillarProduct { name: string; desc: string; icon: string; }
interface Pillar { title: string; color: string; products: PillarProduct[]; }

// Small inline SVG icons for each product (18x18, currentColor stroke)
const svgI = (d: string) => `<svg class="s3-prod-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const ICO = {
  workers:   svgI('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'),
  containers: svgI('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v3"/><line x1="12" y1="11" x2="12" y2="17"/>'),
  durable:   svgI('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  browser:   svgI('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="9"/>'),
  workflows: svgI('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
  r2:        svgI('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'),
  hyperdrive: svgI('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
  d1:        svgI('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>'),
  kv:        svgI('<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>'),
  queues:    svgI('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
  workersAi: svgI('<path d="M12 2a4 4 0 0 1 4 4c0 1.95-1.4 3.58-3.25 3.93L12 22"/><path d="M12 2a4 4 0 0 0-4 4c0 1.95 1.4 3.58 3.25 3.93"/><line x1="4.5" y1="16.5" x2="19.5" y2="16.5"/>'),
  aiGateway: svgI('<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/><circle cx="7" cy="7" r="1"/><circle cx="11" cy="7" r="1"/>'),
  vectorize: svgI('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
  aiSearch:  svgI('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
  agentsSdk: svgI('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  images:    svgI('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
  stream:    svgI('<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>'),
  realtime:  svgI('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>'),
  turn:      svgI('<path d="M5.636 18.364a9 9 0 0 1 0-12.728"/><path d="M18.364 5.636a9 9 0 0 1 0 12.728"/><circle cx="12" cy="12" r="2"/>'),
};

const PILLARS: Pillar[] = [
  {
    title: 'Compute', color: '#F6821F',
    products: [
      { name: 'Workers', desc: 'Global serverless functions', icon: ICO.workers },
      { name: 'Containers', desc: 'Any language, anywhere', icon: ICO.containers },
      { name: 'Durable Objects', desc: 'Stateful compute', icon: ICO.durable },
      { name: 'Browser Rendering', desc: 'Automated browsers', icon: ICO.browser },
      { name: 'Workflows', desc: 'Process orchestration', icon: ICO.workflows },
    ],
  },
  {
    title: 'Storage', color: '#36B8F5',
    products: [
      { name: 'R2', desc: 'Egress-free storage', icon: ICO.r2 },
      { name: 'Hyperdrive', desc: 'Global databases', icon: ICO.hyperdrive },
      { name: 'D1', desc: 'Serverless SQL', icon: ICO.d1 },
      { name: 'KV', desc: 'Key-value speed', icon: ICO.kv },
      { name: 'Queues', desc: 'Message processing', icon: ICO.queues },
    ],
  },
  {
    title: 'AI', color: '#A855F7',
    products: [
      { name: 'Workers AI', desc: 'Edge AI models', icon: ICO.workersAi },
      { name: 'AI Gateway', desc: 'AI observability', icon: ICO.aiGateway },
      { name: 'Vectorize', desc: 'Vector database', icon: ICO.vectorize },
      { name: 'AI Search', desc: 'Instant retrieval', icon: ICO.aiSearch },
      { name: 'Agents SDK', desc: 'Agentic frameworks', icon: ICO.agentsSdk },
    ],
  },
  {
    title: 'Media', color: '#EC4899',
    products: [
      { name: 'Images', desc: 'Image optimization', icon: ICO.images },
      { name: 'Stream', desc: 'Video streaming', icon: ICO.stream },
      { name: 'RealtimeKit', desc: 'Live comms', icon: ICO.realtime },
      { name: 'TURN / SFU', desc: 'Real-time infra', icon: ICO.turn },
    ],
  },
];

function buildSlide3(): string {
  const pillarCols = PILLARS.map((pillar, pi) => {
    const productRows = pillar.products.map((prod, ri) => `
      <div class="s3-product" data-pillar="${pi}" data-row="${ri}">
        <span class="s3-prod-icon-wrap">${prod.icon}</span>
        <div class="s3-product-text">
          <span class="s3-product-name">${prod.name}</span>
          <span class="s3-product-desc">${prod.desc}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="s3-pillar" data-pillar-index="${pi}">
        <div class="s3-pillar-header" style="--pillar-color: ${pillar.color}">
          <span class="s3-pillar-title">${pillar.title}</span>
        </div>
        <div class="s3-pillar-products">
          ${productRows}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="slide slide-dark-bg" data-slide="2">
      <h1 class="slide-headline s3-headline" style="opacity:0">
        A complete, <span class="gradient-text">native ecosystem</span>
      </h1>
      <p class="slide-subheadline s3-sub" style="opacity:0">
        Opinionated, integrated primitives — everything from compute to AI — designed to work together.
      </p>

      <div class="s3-pillars" style="opacity:0">
        ${pillarCols}
      </div>
    </div>
  `;
}

function controlSlide3(): SlideController {
  return {
    activate: () => {
      const headline = document.querySelector('.s3-headline') as HTMLElement;
      const sub = document.querySelector('.s3-sub') as HTMLElement;
      const pillarsContainer = document.querySelector('.s3-pillars') as HTMLElement;
      const pillarCols = Array.from(document.querySelectorAll('.s3-pillar')) as HTMLElement[];
      const products = Array.from(document.querySelectorAll('.s3-product')) as HTMLElement[];

      if (headline) registerAnimation(2, fadeIn(headline, 100));
      if (sub) registerAnimation(2, fadeIn(sub, 300));
      if (pillarsContainer) registerAnimation(2, fadeIn(pillarsContainer, 500));
      // Stagger each pillar column
      if (pillarCols.length) registerAnimation(2, staggerReveal(pillarCols, 120, 600));
      // Stagger individual product rows
      if (products.length) registerAnimation(2, staggerReveal(products, 50, 800));
    },
    deactivate: () => {
      cancelAnimations(2);
      document.querySelectorAll('.s3-pillar').forEach((el) => el.classList.remove('visible'));
      document.querySelectorAll('.s3-product').forEach((el) => el.classList.remove('visible'));
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 4 — Bindings vs. AWS Boilerplate
// ═══════════════════════════════════════════════════════════════════════════════

// Syntax-highlighted code strings using span classes
const AWS_CODE = `<span class="comment">// Step 1: IAM Role Policy (JSON)</span>
{
  <span class="property">"Version"</span>: <span class="string">"2012-10-17"</span>,
  <span class="property">"Statement"</span>: [{
    <span class="property">"Effect"</span>: <span class="string">"Allow"</span>,
    <span class="property">"Action"</span>: [
      <span class="string">"s3:GetObject"</span>,
      <span class="string">"s3:PutObject"</span>
    ],
    <span class="property">"Resource"</span>: <span class="string">"arn:aws:s3:::my-bucket/*"</span>
  }]
}
<span class="comment">// Step 2: VPC + Security Group config...</span>
<span class="comment">// Step 3: SDK Setup</span>
<span class="keyword">import</span> { S3Client } <span class="keyword">from</span> <span class="string">"@aws-sdk/client-s3"</span>;
<span class="keyword">const</span> client = <span class="keyword">new</span> <span class="type">S3Client</span>({
  region: <span class="string">"us-east-1"</span>,
  credentials: {
    accessKeyId: process.env.<span class="property">AWS_KEY</span>,
    secretAccessKey: process.env.<span class="property">AWS_SECRET</span>,
  }
});`;

const CF_CODE = `<span class="comment"># wrangler.toml</span>
<span class="bracket">[[</span><span class="property">r2_buckets</span><span class="bracket">]]</span>
<span class="property">binding</span> = <span class="string">"STORAGE"</span>
<span class="property">bucket_name</span> = <span class="string">"my-bucket"</span>


<span class="comment">// worker.ts — that's it!</span>
<span class="keyword">export default</span> {
  <span class="keyword">async</span> <span class="function">fetch</span>(req, env) {
    <span class="keyword">const</span> file = <span class="keyword">await</span> env.<span class="property">STORAGE</span>.<span class="function">get</span>(<span class="string">"hello.txt"</span>);
    <span class="keyword">return new</span> <span class="type">Response</span>(file.body);
  }
};`;

const STRIKE_LABELS = ['IAM roles', 'VPC peering', 'Region selection', 'SDK boilerplate'];

function buildSlide4(): string {
  const strikes = STRIKE_LABELS.map((label, i) =>
    `<span class="strike-label s4-strike" data-strike-index="${i}">${label}</span>`
  ).join('');

  return `
    <div class="slide slide-dark-bg" data-slide="3">
      <h1 class="slide-headline s4-headline" style="opacity:0; font-size: 2.6rem;">
        Traditional cloud <span style="color: #f87171;">complexity</span> vs.
        Cloudflare <span class="gradient-text">simplicity</span>
      </h1>

      <div class="code-comparison">
        <div class="code-panel aws">
          <div class="code-panel-header">
            <div class="dot-row">
              <span style="background:#f87171;"></span>
              <span style="background:#fbbf24;"></span>
              <span style="background:#34d399;"></span>
            </div>
            AWS — Connect to storage
          </div>
          <div class="code-content s4-aws-code"></div>
        </div>

        <div class="code-panel cf">
          <div class="code-panel-header">
            <div class="dot-row">
              <span style="background:#f87171;"></span>
              <span style="background:#fbbf24;"></span>
              <span style="background:#34d399;"></span>
            </div>
            Cloudflare — Connect to storage
          </div>
          <div class="code-content s4-cf-code"></div>
        </div>
      </div>

      <div class="strikethrough-labels s4-strikes">
        ${strikes}
      </div>

      <p class="s4-tagline" style="opacity:0; margin-top: 20px; font-size: 1.1rem; font-weight: 600; color: var(--cf-orange-light);">
        Declare it. Use it. Done.
      </p>
    </div>
  `;
}

function controlSlide4(): SlideController {
  return {
    activate: () => {
      const headline = document.querySelector('.s4-headline') as HTMLElement;
      const awsCode = document.querySelector('.s4-aws-code') as HTMLElement;
      const cfCode = document.querySelector('.s4-cf-code') as HTMLElement;
      const strikes = Array.from(document.querySelectorAll('.s4-strike')) as HTMLElement[];
      const tagline = document.querySelector('.s4-tagline') as HTMLElement;

      if (headline) registerAnimation(3, fadeIn(headline, 100));

      // Start typewriter for AWS code
      if (awsCode) {
        const timer1 = setTimeout(() => {
          registerAnimation(3, typewriter(awsCode, AWS_CODE, 12));
        }, 400);
        registerAnimation(3, { cancel: () => clearTimeout(timer1) });
      }

      // Start typewriter for CF code (slightly delayed)
      if (cfCode) {
        const timer2 = setTimeout(() => {
          registerAnimation(3, typewriter(cfCode, CF_CODE, 22));
        }, 600);
        registerAnimation(3, { cancel: () => clearTimeout(timer2) });
      }

      // Strikethrough labels appear after code finishes typing
      if (strikes.length) {
        registerAnimation(3, staggerReveal(strikes, 200, 3500));
      }

      if (tagline) registerAnimation(3, fadeIn(tagline, 4500));
    },
    deactivate: () => {
      cancelAnimations(3);
      // Clear code content
      const awsCode = document.querySelector('.s4-aws-code') as HTMLElement;
      const cfCode = document.querySelector('.s4-cf-code') as HTMLElement;
      if (awsCode) awsCode.innerHTML = '';
      if (cfCode) cfCode.innerHTML = '';
      document.querySelectorAll('.s4-strike').forEach((el) => el.classList.remove('visible'));
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 5 — Closing / CTA
// ═══════════════════════════════════════════════════════════════════════════════

const RECAP_ITEMS = [
  { icon: '🚀', label: 'Speed' },
  { icon: '🌍', label: 'Global' },
  { icon: '🧩', label: 'Integrated' },
  { icon: '✨', label: 'Simple' },
];

function buildSlide5(): string {
  const recaps = RECAP_ITEMS.map((r, i) => `
    <div class="recap-item s5-recap" data-recap-index="${i}">
      <div class="recap-icon">${r.icon}</div>
      <div class="recap-label">${r.label}</div>
    </div>
  `).join('');

  return `
    <div class="slide slide-closing-bg" data-slide="4">
      ${CF_LOGO_HTML}

      <h1 class="slide-headline s5-headline" style="opacity:0; font-size: 3rem;">
        Developers <span class="gradient-text">develop</span>.<br/>
        We handle the plumbing.
      </h1>

      <div class="recap-row s5-recaps">
        ${recaps}
      </div>

      <p class="s5-secondary" style="opacity:0; margin-top: 36px; font-size: 1.05rem; color: var(--text-secondary); text-align: center; max-width: 500px;">
        No DevOps. No cold starts. No surprise bills.
      </p>

      <button class="s5-explore-btn" id="explore-platform-btn" style="opacity:0; margin-top: 24px;">
        Explore the Platform →
      </button>
    </div>
  `;
}

function controlSlide5(): SlideController {
  return {
    activate: () => {
      const logo = document.querySelector('[data-slide="4"] .cf-logo') as HTMLElement;
      const headline = document.querySelector('.s5-headline') as HTMLElement;
      const recaps = Array.from(document.querySelectorAll('.s5-recap')) as HTMLElement[];
      const secondary = document.querySelector('.s5-secondary') as HTMLElement;
      if (logo) registerAnimation(4, fadeIn(logo, 100));
      if (headline) registerAnimation(4, fadeIn(headline, 300));
      if (recaps.length) registerAnimation(4, staggerReveal(recaps, 120, 600));
      if (secondary) registerAnimation(4, fadeIn(secondary, 600 + recaps.length * 120 + 200));

      const exploreBtn = document.getElementById('explore-platform-btn') as HTMLElement;
      if (exploreBtn) registerAnimation(4, fadeIn(exploreBtn, 600 + recaps.length * 120 + 500));
    },
    deactivate: () => {
      cancelAnimations(4);
      document.querySelectorAll('.s5-recap').forEach((el) => el.classList.remove('visible'));
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC API — used by index.ts
// ═══════════════════════════════════════════════════════════════════════════════

const slideBuilders = [buildSlide1, buildSlide2, buildSlide3, buildSlide4, buildSlide5];
const slideControllers = [controlSlide1, controlSlide2, controlSlide3, controlSlide4, controlSlide5];

export const TOTAL_SLIDES = slideBuilders.length;

// Renders all slide HTML into the #slideshow container
export function renderSlides(): void {
  const container = document.getElementById('slideshow');
  if (!container) return;

  container.innerHTML = slideBuilders.map((build) => build()).join('');

  // Set first slide as active
  const firstSlide = container.querySelector('.slide') as HTMLElement;
  if (firstSlide) firstSlide.classList.add('active');
}

// Returns controller for a specific slide index
export function getSlideController(index: number): SlideController {
  return slideControllers[index]();
}
