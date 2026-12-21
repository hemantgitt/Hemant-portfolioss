import edu from '../../data/education.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

const ITEMS = [
  { icon: 'graduation-cap', ...edu.degree },
  { icon: 'award', ...edu.certification },
  { icon: 'bot', ...edu.learning },
];

export function EducationSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="education" ref={ref} aria-labelledby="edu-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={edu.eyebrow} title={edu.title} id="edu-h" style={{ marginBottom: 28 }} />
        <ol className={`timeline${visible ? ' card-reveal-in' : ''}`} style={visible ? undefined : { opacity: 0 }}>
          {ITEMS.map((item) => (
            <li key={item.title}>
              <span className="timeline-dot" aria-hidden="true">
                <Icon name={item.icon} size={18} />
              </span>
              <h3>{item.title}</h3>
              <p className="timeline-note">{item.note}</p>
              {item.topics && <p className="timeline-topics">{item.topics.join(' · ')}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
