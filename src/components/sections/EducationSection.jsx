import edu from '../../data/education.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function EducationSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="education" ref={ref} aria-labelledby="edu-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="split" style={{ maxWidth: 1180, margin: '0 auto', padding: 'var(--space-section) 20px', display: 'grid', gap: 36, '--sa': '0.6fr', '--sb': '1.4fr' }}>
        <SectionHeader eyebrow={edu.eyebrow} title={edu.title} id="edu-h" />
        <div style={{ display: 'grid', gap: 16 }}>
          <div className={`feature-card${visible ? ' card-reveal-in' : ''}`} style={{ padding: 20, ...(visible ? { animationDelay: '0ms' } : { opacity: 0 }) }}>
            <span className="icon-chip" style={{ marginBottom: 10 }}>
              <Icon name="graduation-cap" size={15} />
            </span>
            <h3 style={{ margin: '0 0 4px', fontFamily: 'var(--font-h)', fontWeight: 600, fontSize: '1.1rem' }}>{edu.degree.title}</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>{edu.degree.note}</p>
          </div>
          {[edu.certification, edu.learning].map((cert, i) => (
            <div key={cert.title} className={`feature-card${visible ? ' card-reveal-in' : ''}`} style={{ padding: 20, ...(visible ? { animationDelay: `${(i + 1) * 80}ms` } : { opacity: 0 }) }}>
              <span className="icon-chip" style={{ marginBottom: 10 }}>
                <Icon name={i === 0 ? 'award' : 'bot'} size={15} />
              </span>
              <h3 style={{ margin: '0 0 4px', fontFamily: 'var(--font-h)', fontWeight: 600, fontSize: '1.1rem' }}>{cert.title}</h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--muted)' }}>{cert.note}</p>
              <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {cert.topics.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
