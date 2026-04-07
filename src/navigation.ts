/**
 * Slideshow navigation engine.
 * Handles keyboard (arrow keys, spacebar), click nav buttons, dot indicators, and progress bar.
 */

export type SlideActivateCallback = (slideIndex: number) => void;
export type SlideDeactivateCallback = (slideIndex: number) => void;

interface NavigationConfig {
  totalSlides: number;
  onActivate: SlideActivateCallback;
  onDeactivate: SlideDeactivateCallback;
}

let currentSlide = 0;
let config: NavigationConfig;

export function initNavigation(cfg: NavigationConfig): void {
  config = cfg;

  createDots();
  updateProgressBar();
  updateDots();
  bindKeyboard();
  bindButtons();
}

/** Show or hide all slideshow chrome (slides, dots, arrows, progress bar) */
export function setSlideshowVisible(visible: boolean): void {
  const slideshow = document.getElementById('slideshow');
  const dots = document.getElementById('nav-dots');
  const prev = document.getElementById('nav-prev');
  const next = document.getElementById('nav-next');
  const progress = document.getElementById('progress-bar');

  const els = [slideshow, dots, prev, next, progress];
  els.forEach(el => {
    if (el) el.style.display = visible ? '' : 'none';
  });
}

export function goToSlide(index: number): void {
  if (index < 0 || index >= config.totalSlides || index === currentSlide) return;

  const slides = document.querySelectorAll<HTMLElement>('.slide');
  const oldSlide = slides[currentSlide];
  const newSlide = slides[index];

  // Deactivate current
  config.onDeactivate(currentSlide);

  // Determine direction for transition
  if (index > currentSlide) {
    // Going forward: old slide goes left, new slide comes from right
    oldSlide.classList.remove('active');
    oldSlide.classList.add('prev');
    newSlide.classList.remove('prev');
  } else {
    // Going backward: old slide goes right (default), new starts from left
    oldSlide.classList.remove('active');
    newSlide.classList.remove('prev');
  }

  // Small delay so the browser registers the starting position
  requestAnimationFrame(() => {
    newSlide.classList.add('active');
    currentSlide = index;

    updateProgressBar();
    updateDots();

    // Activate new slide (triggers animations)
    config.onActivate(currentSlide);

    // Clean up prev class after transition
    setTimeout(() => {
      oldSlide.classList.remove('prev');
    }, 650);
  });
}

export function nextSlide(): void {
  goToSlide(currentSlide + 1);
}

export function prevSlide(): void {
  goToSlide(currentSlide - 1);
}

export function getCurrentSlide(): number {
  return currentSlide;
}

// ─── Progress Bar ────────────────────────────────────────────────────────────

function updateProgressBar(): void {
  const fill = document.getElementById('progress-fill');
  if (!fill) return;
  const pct = ((currentSlide + 1) / config.totalSlides) * 100;
  fill.style.width = `${pct}%`;
}

// ─── Dot Indicators ──────────────────────────────────────────────────────────

function createDots(): void {
  const container = document.getElementById('nav-dots');
  if (!container) return;
  container.innerHTML = '';

  for (let i = 0; i < config.totalSlides; i++) {
    const dot = document.createElement('button');
    dot.className = 'nav-dot';
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    container.appendChild(dot);
  }
}

function updateDots(): void {
  const dots = document.querySelectorAll('.nav-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlide);
  });
}

// ─── Keyboard ────────────────────────────────────────────────────────────────

function bindKeyboard(): void {
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevSlide();
        break;
      case 'ArrowDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowUp':
        e.preventDefault();
        prevSlide();
        break;
    }
  });
}

// ─── Button Clicks ───────────────────────────────────────────────────────────

function bindButtons(): void {
  const prevBtn = document.getElementById('nav-prev');
  const nextBtn = document.getElementById('nav-next');

  prevBtn?.addEventListener('click', () => prevSlide());
  nextBtn?.addEventListener('click', () => nextSlide());
}
