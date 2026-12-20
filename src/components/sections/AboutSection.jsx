import about from '../../data/about.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

export function AboutSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section
      id="about"
      ref={ref}
      aria-labelledby="about-h"
      data-readable="About"
      className={visible ? 'reveal-in' : 'reveal-init'}
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="section-inner">
        <div className="about-head">
          <SectionHeader eyebrow={about.eyebrow} title={about.title} id="about-h" />
          <p className="about-intro">{about.intro}</p>
        </div>
        <ul className="about-bento">
          {about.cards.map((card, i) => (
            <li
              key={card.label}
              className={`about-card${card.tone ? ` about-card-${card.tone}` : ''}${card.wide ? ' about-card-wide' : ''}${visible ? ' card-reveal-in' : ''}`}
              style={visible ? { animationDelay: `${i * 60}ms` } : { opacity: 0 }}
            >
              <h3>
                <Icon name={card.icon} size={16} />
                {card.label}
              </h3>
              <p className="about-value">{card.value}</p>
              <p className="about-note">{card.note}</p>
              {card.bars && (
                <dl className="about-bars">
                  {card.bars.map((bar) => (
                    <div key={bar.label}>
                      <dt>{bar.label}</dt>
                      <dd style={{ width: `${bar.size}%` }}>{bar.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
