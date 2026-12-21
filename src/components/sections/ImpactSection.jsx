import { useEffect, useState } from 'react';
import impact from '../../data/impact.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { CaseStudyModal } from '../CaseStudyModal.jsx';
import { Presence } from '../Presence.jsx';
import projects from '../../data/projects.json';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

// Headline numbers in plain words, each linked to its case study where there is one.
const HIGHLIGHTS = [
  { label: 'Largest Contentful Paint', title: 'Pages load faster', project: 'quivio' },
  { label: 'Initial bundle size', title: 'Lighter first download', project: 'quivio' },
  { label: 'Accessibility defects', title: 'Fewer usability issues', project: 'cwc' },
  { label: 'Faster feature delivery', title: 'Features shipped sooner' },
].map((h) => ({ ...h, ...impact.items.find((item) => item.label === h.label), title: h.title, slug: h.project }));

// Counts every number in the value up once; "3.8s → 2.6s" runs from the old figure to the new one.
function CountUp({ value, run, instant }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!run || instant) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min((now - start) / 1400, 1);
      setProgress(1 - (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, instant]);

  const p = instant ? 1 : progress;
  const number = /\d+(\.\d+)?/g;
  const format = (n, like) => n.toFixed(like.split('.')[1]?.length ?? 0);
  const [from, to] = value.split(' → ');
  const text = to
    ? `${from} → ${to.replace(number, (n) => format(parseFloat(from) + (n - parseFloat(from)) * p, n))}`
    : value.replace(number, (n) => format(n * p, n));

  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export function ImpactSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  // The case study opens over the page, so closing it (or pressing Back) leaves you on this card.
  const [openId, setOpenId] = useState(null);
  const current = projects.items.find((p) => p.id === openId);
  const openProject = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // keep "open in new tab"
    e.preventDefault();
    history.pushState(null, '', `/projects/${id}`);
    setOpenId(id);
  };
  useEffect(() => {
    const onPopState = () => setOpenId(null);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  return (
    <section id="impact" ref={ref} aria-labelledby="impact-h" data-readable="Engineering impact" className={`desk-only${visible ? ' reveal-in' : ' reveal-init'}`} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={impact.eyebrow} title={impact.title} id="impact-h" style={{ marginBottom: 28 }} />
        <ul className={`impact-cards${visible ? ' is-in' : ''}`}>
          {HIGHLIGHTS.map((m, i) => (
            <li key={m.label} style={{ '--i': i }}>
              <strong>
                <CountUp value={m.value} run={visible} instant={reducedMotion} />
              </strong>
              <h3>{m.title}</h3>
              <p>{m.label}</p>
              {m.slug ? (
                <a href={`/projects/${m.slug}`} onClick={(e) => openProject(e, m.slug)}>
                  {m.project.split(' - ')[0]}
                  <Icon name="arrow-down-right" size={14} />
                </a>
              ) : (
                <span>{m.project}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <Presence show={Boolean(current)}>{current && <CaseStudyModal project={current} onClose={() => history.back()} />}</Presence>
    </section>
  );
}
