import { useEffect, useState } from 'react';
import impact from '../../data/impact.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

// Just the headline numbers; the story behind each is in the case studies.
const HIGHLIGHTS = ['Largest Contentful Paint', 'Initial bundle size', 'Accessibility defects', 'Faster feature delivery'].map((label) =>
  impact.items.find((item) => item.label === label)
);

// Counts every number in the value up once; "3.8s → 2.6s" runs from the old figure to the new one.
function CountUp({ value, run, instant }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!run || instant) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min((now - start) / 1400, 1);
      setProgress(1 - (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, instant]);

  const p = instant ? 1 : progress;
  const number = /\d+(\.\d+)?/g;
  const format = (n, like) => n.toFixed(like.split('.')[1]?.length ?? 0);
  const [from, to] = value.split(' → ');
  const text = to
    ? `${from} → ${to.replace(number, (n) => format(parseFloat(from) + (n - parseFloat(from)) * p, n))}`
    : value.replace(number, (n) => format(n * p, n));

  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export function ImpactSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="impact" ref={ref} aria-labelledby="impact-h" data-readable="Engineering impact" className={`desk-only${visible ? ' reveal-in' : ' reveal-init'}`} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={impact.eyebrow} title={impact.title} id="impact-h" style={{ marginBottom: 28 }} />
        <dl className="impact-band">
          {HIGHLIGHTS.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>
                <CountUp value={m.value} run={visible} instant={reducedMotion} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
