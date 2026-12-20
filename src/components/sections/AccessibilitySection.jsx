import a11y from '../../data/accessibility.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

/** @param {{ reducedMotion: boolean, onOpenPanel: () => void, onReadAloud: () => void }} props */
export function AccessibilitySection({ reducedMotion, onOpenPanel, onReadAloud }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="accessibility" ref={ref} aria-labelledby="a11y-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <div className="a11y-banner">
          <div>
            <SectionHeader eyebrow={a11y.eyebrow} title={a11y.title} id="a11y-h" />
            <p>WCAG 2.1 AA is built in from the start. Try it on this page.</p>
          </div>
          <div className="a11y-banner-actions">
            <button type="button" onClick={onOpenPanel} className="btn btn-primary">
              <Icon name="settings-2" size={15} />
              Accessibility preferences
            </button>
            <button type="button" onClick={onReadAloud} className="btn btn-outline">
              <Icon name="volume-2" size={15} />
              Read the summary aloud
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
