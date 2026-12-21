import about from '../../data/about.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

const PARTS = [
  { icon: 'layout-panel-left', label: 'Screens' },
  { icon: 'plug', label: 'Server' },
  { icon: 'database', label: 'Database' },
];

export function AboutSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  const [mapRef, mapVisible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.4 });
  return (
    <section
      id="about"
      ref={ref}
      aria-labelledby="about-h"
      data-readable="About"
      className={visible ? 'reveal-in' : 'reveal-init'}
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="section-inner about">
        <SectionHeader eyebrow={about.eyebrow} title={about.title} subtitle={about.intro} id="about-h" style={{ marginBottom: 0 }} />
        <div ref={mapRef} className={`about-map${mapVisible ? ' is-in' : ''}`} role="img" aria-label="Screens, server and database, built by one developer into your live app">
          <ul>
            {PARTS.map((part, i) => (
              <li key={part.label} style={{ '--i': i }}>
                <Icon name={part.icon} size={18} />
                {part.label}
              </li>
            ))}
          </ul>
          <span className="about-wires">
            <i />
            <i />
            <i />
          </span>
          <p>
            <span aria-hidden="true" className="status-dot" />
            Your live app
          </p>
          <small>Built by one developer</small>
        </div>
        <ul className="about-points">
          {about.points.map((p) => (
            <li key={p.title}>
              <span className="icon-chip">
                <Icon name={p.icon} size={16} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
