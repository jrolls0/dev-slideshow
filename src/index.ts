/**
 * Entry point — initializes the slideshow, renders slides, and sets up navigation.
 * The "Explore the Platform" button redirects to the separate Developer Platform hub worker.
 */

import { renderSlides, getSlideController, TOTAL_SLIDES } from './slides';
import { initNavigation } from './navigation';

/** URL of the Developer Platform hub worker */
const PLATFORM_URL = 'https://cf-dev-platform-hub.jeremy-enterprise-account.workers.dev';

// Cache slide controllers so we don't recreate them on every navigate
const controllers: ReturnType<typeof getSlideController>[] = [];

function init(): void {
  // Render all slide HTML into the DOM
  renderSlides();

  // Build controllers for each slide
  for (let i = 0; i < TOTAL_SLIDES; i++) {
    controllers.push(getSlideController(i));
  }

  // Set up navigation (keyboard, buttons, dots, progress bar)
  initNavigation({
    totalSlides: TOTAL_SLIDES,
    onActivate: (index: number) => {
      controllers[index]?.activate();
    },
    onDeactivate: (index: number) => {
      controllers[index]?.deactivate();
    },
  });

  // Bind the "Explore the Platform" button on slide 5 — redirects to platform hub
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('#explore-platform-btn');
    if (btn) {
      e.preventDefault();
      window.location.href = PLATFORM_URL;
    }
  });

  // Activate first slide animations after a brief delay for the DOM to settle
  requestAnimationFrame(() => {
    setTimeout(() => {
      controllers[0]?.activate();
    }, 100);
  });
}

// Boot when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
