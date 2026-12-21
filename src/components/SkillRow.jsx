import { useEffect, useRef, useState } from 'react';
import { SkillBadge } from './SkillBadge.jsx';

/** One layer's chips. On phones a slim slider underneath shows there is more to scroll. */
export function SkillRow({ labelledBy, items }) {
  const ref = useRef(null);
  // Share of the row that is visible, and how far along it has been scrolled.
  const [bar, setBar] = useState({ size: 1, at: 0 });

  const measure = () => {
    const el = ref.current;
    const hidden = el.scrollWidth - el.clientWidth;
    setBar({ size: el.clientWidth / el.scrollWidth || 1, at: hidden > 0 ? el.scrollLeft / hidden : 0 });
  };

  useEffect(() => {
    if (!('ResizeObserver' in window)) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <ul ref={ref} onScroll={measure} aria-labelledby={labelledBy}>
        {items.map((s) => (
          <SkillBadge key={s.name} {...s} />
        ))}
      </ul>
      {bar.size < 0.99 && (
        <span className="skill-slider" aria-hidden="true">
          <span style={{ width: `${bar.size * 100}%`, transform: `translateX(${(bar.at * (1 - bar.size) * 100) / bar.size}%)` }} />
        </span>
      )}
    </>
  );
}
