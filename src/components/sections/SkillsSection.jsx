import skills from '../../data/skills.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { SkillBadge } from '../SkillBadge.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function SkillsSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="skills" ref={ref} aria-labelledby="skills-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={skills.eyebrow} title={skills.title} subtitle={skills.subtitle} id="skills-h" style={{ marginBottom: 28 }} />
        <ol className={`stack${visible ? ' card-reveal-in' : ''}`} style={visible ? undefined : { opacity: 0 }}>
          {skills.groups.map((g) => (
            <li key={g.id} className="stack-layer">
              <span className="stack-icon">
                <Icon name={g.icon} size={18} />
              </span>
              <div className="stack-head">
                <h3 id={g.id}>{g.name}</h3>
                <p>{g.tagline}</p>
              </div>
              <ul aria-labelledby={g.id}>
                {g.items.map((s) => (
                  <SkillBadge key={s.name} {...s} />
                ))}
              </ul>
              <span className="stack-arrow" aria-hidden="true">
                <Icon name="arrow-right" size={14} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
