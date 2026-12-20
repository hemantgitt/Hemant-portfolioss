import { flushSync } from 'react-dom';

let fadeTimer;

/**
 * Runs a theme or accent change so the new colours spread out in a circle
 * from the control that was used. Browsers without the View Transitions API
 * fade the colours instead; visitors who turned motion off get an instant change.
 * @param {() => void} update a React state update
 */
export function themeTransition(update) {
  const root = document.documentElement;
  const still = root.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    update();
    return;
  }
  if (!document.startViewTransition) {
    root.classList.add('theme-fading');
    update();
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove('theme-fading'), 600);
    return;
  }
  const box = document.activeElement?.getBoundingClientRect();
  // Safari doesn't focus a clicked button, so activeElement can be <body>.
  const fromControl = box && document.activeElement !== document.body;
  const x = fromControl ? box.left + box.width / 2 : window.innerWidth / 2;
  const y = fromControl ? box.top + box.height / 2 : 0;
  // Stop the circle exactly at the farthest corner, so the whole duration is visible.
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-r', `${r}px`);
  // flushSync so the DOM (and its data-theme effect) is updated before the new snapshot.
  document.startViewTransition(() => flushSync(update));
}
