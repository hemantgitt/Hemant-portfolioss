import eng from '../../data/engineering.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

const ROWS = ['security', 'testing', 'ai'];

export function EngineeringSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="engineering" ref={ref} aria-labelledby="eng-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: 'var(--space-section) 20px' }}>
        <SectionHeader eyebrow={eng.eyebrow} title={eng.title} id="eng-h" style={{ marginBottom: 36 }} />
        <ul className="grid-auto swipe-row info-cards" style={{ gap: 16 }}>
          {ROWS.map((key, i) => (
            <li key={key} className={`feature-card info-card${visible ? ' card-reveal-in' : ''}`} style={visible ? { animationDelay: `${i * 80}ms` } : { opacity: 0 }}>
              <span aria-hidden="true" className="icon-chip">
                <Icon name={eng[key].icon} size={15} />
              </span>
              <h3>{eng[key].title}</h3>
              <p>{eng[key].body}</p>
              {eng[key].tags && (
                <ul className="info-card-tags">
                  {eng[key].tags.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
