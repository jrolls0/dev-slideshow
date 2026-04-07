/**
 * Animation utilities: typewriter effect, count-up numbers, staggered reveals, fade-in.
 * All animations are triggered when a slide becomes active and reset when it leaves.
 */

// ─── Typewriter Effect ───────────────────────────────────────────────────────
// Reveals pre-built HTML character by character inside a target element.
// Returns a cancel function so we can stop it when navigating away.

export function typewriter(
  container: HTMLElement,
  htmlContent: string,
  charDelay: number = 18
): { cancel: () => void; promise: Promise<void> } {
  let cancelled = false;
  let timeoutId: number | undefined;

  // We'll insert characters by building a text node stream.
  // To preserve HTML tags, we parse the content and reveal it chunk by chunk.
  const plainChars = htmlToPlainSegments(htmlContent);
  let charIndex = 0;

  const promise = new Promise<void>((resolve) => {
    function tick() {
      if (cancelled || charIndex >= plainChars.length) {
        // Show full content when done or cancelled
        container.innerHTML = htmlContent;
        // Add cursor at the end briefly, then remove
        const cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        container.appendChild(cursor);
        setTimeout(() => cursor.remove(), 2000);
        resolve();
        return;
      }

      // Reveal up to current charIndex
      container.innerHTML = buildPartialHtml(htmlContent, charIndex);
      // Add blinking cursor
      const cursor = document.createElement('span');
      cursor.className = 'typewriter-cursor';
      container.appendChild(cursor);

      charIndex++;
      timeoutId = window.setTimeout(tick, charDelay);
    }

    tick();
  });

  return {
    cancel: () => {
      cancelled = true;
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      container.innerHTML = htmlContent;
    },
    promise,
  };
}

// Extracts visible characters from HTML (skips tags)
function htmlToPlainSegments(html: string): string[] {
  const chars: string[] = [];
  let inTag = false;
  for (const ch of html) {
    if (ch === '<') { inTag = true; continue; }
    if (ch === '>') { inTag = false; continue; }
    if (!inTag) chars.push(ch);
  }
  return chars;
}

// Builds partial HTML showing only the first `count` visible characters
function buildPartialHtml(html: string, count: number): string {
  let result = '';
  let visibleCount = 0;
  let inTag = false;
  let tagBuffer = '';

  for (let i = 0; i < html.length; i++) {
    const ch = html[i];

    if (ch === '<') {
      inTag = true;
      tagBuffer = '<';
      continue;
    }

    if (inTag) {
      tagBuffer += ch;
      if (ch === '>') {
        inTag = false;
        result += tagBuffer;
        tagBuffer = '';
      }
      continue;
    }

    // Visible character
    if (visibleCount <= count) {
      result += ch;
      visibleCount++;
    }
  }

  // Close any unclosed tags (simplified — works for span-only markup)
  const openTags = (result.match(/<span[^>]*>/g) || []).length;
  const closeTags = (result.match(/<\/span>/g) || []).length;
  for (let i = 0; i < openTags - closeTags; i++) {
    result += '</span>';
  }

  return result;
}


// ─── Count-Up Animation ─────────────────────────────────────────────────────
// Animates a number from 0 to `target` over `duration` ms.

export function countUp(
  element: HTMLElement,
  target: number,
  duration: number = 1500,
  suffix: string = '',
  prefix: string = ''
): { cancel: () => void } {
  let cancelled = false;
  const start = performance.now();

  function update(now: number) {
    if (cancelled) return;
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    element.textContent = `${prefix}${current.toLocaleString()}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);

  return {
    cancel: () => {
      cancelled = true;
      element.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
    },
  };
}


// ─── Staggered Reveal ────────────────────────────────────────────────────────
// Adds 'visible' class to a list of elements with a stagger delay.

export function staggerReveal(
  elements: HTMLElement[],
  staggerDelay: number = 120,
  initialDelay: number = 200
): { cancel: () => void } {
  const timeouts: number[] = [];
  let cancelled = false;

  elements.forEach((el, i) => {
    el.classList.remove('visible');
    const tid = window.setTimeout(() => {
      if (!cancelled) el.classList.add('visible');
    }, initialDelay + i * staggerDelay);
    timeouts.push(tid);
  });

  return {
    cancel: () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
      elements.forEach((el) => el.classList.remove('visible'));
    },
  };
}


// ─── Fade-In Utility ─────────────────────────────────────────────────────────
// Triggers CSS fade-in animation class after a delay.

export function fadeIn(
  element: HTMLElement,
  delay: number = 0
): { cancel: () => void } {
  element.style.opacity = '0';
  element.style.transform = 'translateY(20px)';

  const tid = window.setTimeout(() => {
    element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    element.style.opacity = '1';
    element.style.transform = 'translateY(0)';
  }, delay);

  return {
    cancel: () => {
      clearTimeout(tid);
      element.style.transition = 'none';
      element.style.opacity = '1';
      element.style.transform = 'translateY(0)';
    },
  };
}
