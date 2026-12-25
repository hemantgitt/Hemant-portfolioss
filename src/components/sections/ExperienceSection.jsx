import { useState } from 'react';
import experience from '../../data/experience.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { ExperienceItem } from '../ExperienceItem.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function ExperienceSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  const [listRef, listVisible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.3 });
  const [openJob, setOpenJob] = useState(experience.items[0].company); // one job open at a time; newest first
  const toggle = (company) => setOpenJob((current) => (current === company ? null : company));
  return (
    <section id="experience" ref={ref} aria-labelledby="work-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={experience.eyebrow} title={experience.title} id="work-h" style={{ marginBottom: 28 }} />
        <ol ref={listRef} className={`jobs${listVisible ? ' is-in' : ''}`}>
          {experience.items.map((job) => (
            <ExperienceItem key={job.company} item={job} open={openJob === job.company} onToggle={toggle} />
          ))}
        </ol>
      </div>
    </section>
  );
}
