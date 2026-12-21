import { SwipeHint } from '../SwipeHint.jsx';
import { useCallback, useEffect, useState } from 'react';
import projects from '../../data/projects.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { ProjectCard } from '../ProjectCard.jsx';
import { CaseStudyModal } from '../CaseStudyModal.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';
import { Presence } from '../Presence.jsx';

export function ProjectsSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  const [openId, setOpenId] = useState(null);
  const openProject = useCallback((id) => {
    history.pushState(null, '', `/projects/${id}`);
    setOpenId(id);
  }, []);
  const closeProject = useCallback(() => {
    history.pushState(null, '', '/');
    setOpenId(null);
  }, []);
  const current = projects.items.find((p) => p.id === openId);

  // Back button while the overlay is open closes it instead of leaving the
  // page, matching how the browser's own history would behave for a real
  // route transition.
  useEffect(() => {
    const onPopState = () => {
      const match = window.location.pathname.match(/^\/projects\/([^/]+)/);
      setOpenId(match ? match[1] : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <section id="projects" ref={ref} aria-labelledby="proj-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: 'var(--space-section) 20px' }}>
        <SectionHeader eyebrow={projects.eyebrow} title={projects.title} id="proj-h" subtitle={projects.intro} style={{ marginBottom: 24 }} />
        <ul className="swipe-row projects-grid" style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))' }}>
          {projects.items.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={openProject} />
          ))}
        </ul>
        <SwipeHint />
      </div>
      <Presence show={Boolean(current)}>{current && <CaseStudyModal project={current} onClose={closeProject} />}</Presence>
    </section>
  );
}
