import a11y from '../../data/accessibility.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

/** @param {{ reducedMotion: boolean, a11y: ReturnType<typeof import('../../hooks/useAccessibilityPreferences.js').useAccessibilityPreferences> }} props */
export function AccessibilitySection({ reducedMotion, a11y: prefs }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  const quick = [
    { label: 'Bigger text', icon: 'a-large-small', on: prefs.fontScale !== 'md', toggle: () => prefs.setFontScale(prefs.fontScale === 'md' ? 'lg' : 'md') },
    { label: 'High contrast', icon: 'contrast', on: prefs.contrast, toggle: prefs.toggleContrast },
    { label: 'Calm motion', icon: 'pause', on: prefs.motionOff, toggle: prefs.toggleMotion },
  ];
  return (
    <section id="accessibility" ref={ref} aria-labelledby="a11y-h" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <div className="a11y-banner">
          <div>
            <SectionHeader eyebrow={a11y.eyebrow} title={a11y.title} id="a11y-h" />
            <p>WCAG 2.1 AA is built in from the start. Try it on this page.</p>
          </div>
          <div className="a11y-banner-actions">
            {quick.map((q) => (
              <button key={q.label} type="button" aria-pressed={q.on} onClick={q.toggle} className="a11y-quick">
                <Icon name={q.icon} size={18} />
                <span>{q.label}</span>
                <i aria-hidden="true" />
              </button>
            ))}
            <button type="button" aria-controls="a11y-panel" onClick={prefs.openPanel} className="a11y-more">
              All settings
              <Icon name="arrow-down-right" size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
