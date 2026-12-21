import { useState } from 'react';
import eng from '../../data/engineering.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function EngineeringSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  const [active, setActive] = useState(0);
  const row = eng.rows[active];
  return (
    <section id="engineering" ref={ref} aria-labelledby="eng-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={eng.eyebrow} title={eng.title} id="eng-h" style={{ marginBottom: 28 }} />
        <div className={visible ? 'card-reveal-in' : ''} style={visible ? undefined : { opacity: 0 }}>
          <div className="tabs" role="group" aria-label="Choose a practice">
            {eng.rows.map((r, i) => (
              <button key={r.title} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
                <Icon name={r.icon} size={16} />
                {r.title}
              </button>
            ))}
          </div>
          {/* The key replays the fade each time the tab changes. */}
          <dl key={row.title} className="flow" aria-live="polite">
            {row.cells.map((cell, i) => (
              <div key={cell}>
                <dt>{eng.areas[i]}</dt>
                <dd>{cell}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="practice-note">
          <Icon name="check-check" size={16} />
          {eng.note}
        </p>
      </div>
    </section>
  );
}
