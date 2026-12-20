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
        <SectionHeader eyebrow={skills.eyebrow} title={skills.title} id="skills-h" style={{ marginBottom: 28 }} />
        <div className="skill-bento">
          {skills.groups.map((g) => (
            <section key={g.id} aria-labelledby={g.id} className={`skill-card skill-card-${g.id}${visible ? ' card-reveal-in' : ''}`} style={visible ? undefined : { opacity: 0 }}>
              <h3 id={g.id}>
                <Icon name={g.icon} size={18} />
                {g.name}
              </h3>
              <ul>
                {g.items.map((s) => (
                  <SkillBadge key={s.name} {...s} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
