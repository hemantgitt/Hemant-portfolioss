import about from '../../data/about.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function AboutSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section
      id="about"
      ref={ref}
      aria-labelledby="about-h"
      data-readable="About"
      className={visible ? 'reveal-in' : 'reveal-init'}
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="section-inner about-wrap">
        <div>
          <SectionHeader eyebrow={about.eyebrow} title={about.title} id="about-h" />
          <p className="about-intro">{about.intro}</p>
          <p className="about-detail">{about.detail}</p>
        </div>
        <ul className="about-focus">
          {about.focus.map((f, i) => (
            <li key={f.label} className={`feature-card${visible ? ' card-reveal-in' : ''}`} style={visible ? { animationDelay: `${i * 60}ms` } : { opacity: 0 }}>
              <span aria-hidden="true" className="icon-chip">
                <Icon name={f.icon} size={16} />
              </span>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
