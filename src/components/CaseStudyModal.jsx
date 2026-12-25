import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';
import { CaseStudyBody } from './CaseStudyBody.jsx';
import { useModal } from '../hooks/useModal.js';
import { SHOW_CLIENT_LOGOS } from '../constants/config.js';

/** @param {{ project: import('../data/types.js').Project, onClose: () => void }} props */
export function CaseStudyModal({ closing, project, onClose }) {
  const dialogRef = useModal(true);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Rendered via a portal into document.body rather than in place: this
  // modal is mounted inside sections that have a CSS `transform` animation
  // (the scroll-reveal effect), and any ancestor with a transform becomes
  // the containing block for `position: fixed` descendants — which broke
  // the backdrop, making it cover only part of that ancestor's box instead
  // of the full viewport. Escaping to body sidesteps that entirely.
  return createPortal(
    <div role="presentation" className={`case-study-root${closing ? ' is-closing' : ''}`} style={{ position: 'fixed', inset: 0, zIndex: 80 }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cs-title"
        ref={dialogRef}
        className="case-study-panel"
        style={{ position: 'absolute', inset: 0, background: 'var(--bg)', overflowY: 'auto' }}
      >
        <div className="cs-bar">
          <p>Case study</p>
          <button type="button" onClick={onClose} aria-label="Close case study" className="icon-btn">
            <Icon name="x" size={17} />
          </button>
        </div>

        <div className="cs-content">
          <header className="cs-head">
            {SHOW_CLIENT_LOGOS && (
              <span aria-hidden="true" className="cs-logo" style={{ background: project.imageBg }}>
                <img src={project.image} alt="" width={project.imageWidth} height={project.imageHeight} />
              </span>
            )}
            <div>
              <h2 id="cs-title">{project.name}</h2>
              <p className="project-card-category">{project.category}</p>
            </div>
          </header>
          <CaseStudyBody project={project} />
          <div className="cs-actions">
            <button type="button" onClick={onClose} className="btn btn-outline" style={{ minHeight: 44, paddingInline: 18, fontSize: '0.87rem' }}>
              Close
            </button>
            <a href="#contact" onClick={onClose} className="btn btn-primary" style={{ minHeight: 44, paddingInline: 18, fontSize: '0.87rem' }}>
              Discuss this work
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
