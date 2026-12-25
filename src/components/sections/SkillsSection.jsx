import { useState } from 'react';
import skills from '../../data/skills.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { SkillBadge } from '../SkillBadge.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

const TOP_COUNT = 6;

function SkillGroup({ g }) {
  const [all, setAll] = useState(false);
  const listId = `${g.id}-tools`;
  return (
    <li className="stack-layer">
      <span className="stack-icon">
        <Icon name={g.icon} size={18} />
      </span>
      {/* Plain-language benefit first; the technical name below it. */}
      <div className="stack-head">
        <h3 id={g.id}>{g.tagline}</h3>
        <p>{g.name}</p>
      </div>
      <div className="stack-tools">
        <ul id={listId} aria-labelledby={g.id}>
          {(all ? g.items : g.items.slice(0, TOP_COUNT)).map((s) => (
            <SkillBadge key={s.name} {...s} />
          ))}
        </ul>
        {g.items.length > TOP_COUNT && (
          <button type="button" className="stack-more" aria-expanded={all} aria-controls={listId} onClick={() => setAll((v) => !v)}>
            {all ? 'Show fewer tools' : 'Show all tools'}
            <span className="sr-only"> in {g.name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

export function SkillsSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="skills" ref={ref} aria-labelledby="skills-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={skills.eyebrow} title={skills.title} subtitle={skills.subtitle} id="skills-h" style={{ marginBottom: 28 }} />
        <ol className={`stack${visible ? ' card-reveal-in' : ''}`} style={visible ? undefined : { opacity: 0 }}>
          {skills.groups.map((g) => (
            <SkillGroup key={g.id} g={g} />
          ))}
        </ol>
        <p className="practice-note">
          <Icon name="check-check" size={16} />
          {skills.note}
        </p>
      </div>
    </section>
  );
}
