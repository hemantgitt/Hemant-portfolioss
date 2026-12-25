import { useCallback, useEffect, useRef, useState } from 'react';
import { BACK_TO_TOP_THRESHOLD_PX } from '../constants/config.js';

/**
 * Follows the section on screen with an IntersectionObserver: highlights its nav
 * link and puts its id in the URL hash (replaceState, so no history entries).
 * `suppress` pauses updates while a nav click is still scrolling.
 *
 * @param {string[]} sectionIds in page order
 * @param {string[]} navIds sections that have a nav link
 */
export function useScrollSpy(sectionIds, navIds) {
  const [active, setActive] = useState(sectionIds[0] || '');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const suppressUntilRef = useRef(0);
  const timerRef = useRef(null);
  const applyRef = useRef(() => {});

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return undefined;

    let current = sections[0].id;
    let atBottom = false;
    const apply = () => {
      if (Date.now() < suppressUntilRef.current) return;
      const id = atBottom ? sections.at(-1).id : current;
      // Sections without a nav link highlight the nearest one above them.
      const navId = sectionIds.slice(0, sectionIds.indexOf(id) + 1).findLast((x) => navIds.includes(x));
      setActive(navId ?? sectionIds[0]);
      // Not on /projects/:id (the case study overlay owns the URL then).
      if (window.location.pathname !== '/') return;
      const hash = id === sectionIds[0] ? '' : `#${id}`;
      if (window.location.hash !== hash) history.replaceState(history.state, '', window.location.pathname + window.location.search + hash);
    };
    applyRef.current = apply;

    // A thin band a quarter of the way down the screen: the section crossing it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        current = hit.target.id;
        apply();
      },
      { rootMargin: '-25% 0px -74% 0px' }
    );
    sections.forEach((s) => observer.observe(s));

    // The last section may be too short to reach the band.
    const onScroll = () => {
      setShowBackToTop(window.scrollY > BACK_TO_TOP_THRESHOLD_PX);
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (bottom === atBottom) return;
      atBottom = bottom;
      apply();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timerRef.current);
    };
  }, [sectionIds, navIds]);

  const suppress = useCallback((ms) => {
    suppressUntilRef.current = Date.now() + ms;
    clearTimeout(timerRef.current);
    // Catch up once the scroll has finished.
    timerRef.current = setTimeout(() => applyRef.current(), ms + 50);
  }, []);

  return { active, setActive, showBackToTop, suppress };
}
