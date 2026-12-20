import impact from '../../data/impact.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

// Just the headline numbers; the story behind each is in the case studies.
const HIGHLIGHTS = ['Largest Contentful Paint', 'Initial bundle size', 'Accessibility defects', 'Faster feature delivery'].map((label) =>
  impact.items.find((item) => item.label === label)
);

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
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
