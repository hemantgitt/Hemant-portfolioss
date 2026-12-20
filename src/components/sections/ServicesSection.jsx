import { SERVICES, PROCESS_STEPS, FAQS } from '../../../shared/services.js';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';
import { selectService } from '../../utils/selectService.js';

/** Services cards, process strip and FAQ. Used on the home page and /services.
 * @param {{ reducedMotion?: boolean, isPage?: boolean }} props */
export function ServicesSection({ reducedMotion, isPage = false }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.01 });
  const [stepsRef, stepsVisible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.3 });
  const Heading = isPage ? 'h2' : 'h3'; // the page title is the h1 on /services
  return (
    <section id="services" ref={ref} aria-labelledby="services-h" data-readable="Services" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: isPage ? 'none' : '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader
          eyebrow={isPage ? 'Freelance services' : '04 — Services'}
          title="How I can help your business"
          id="services-h"
          level={isPage ? 'h1' : 'h2'}
          subtitle="Billing tools, food ordering, chat widgets, web apps, speed and accessibility, delivered by one senior engineer you talk to directly."
          style={{ marginBottom: 32 }}
        />

        <ul className="services-grid swipe-row">
          {SERVICES.map((s) => (
            <li key={s.id} className="feature-card service-card">
              <span className="icon-chip">
                <Icon name={s.icon} size={16} />
              </span>
              {s.badge && <span className="service-badge">{s.badge}</span>}
              <Heading>{s.title}</Heading>
              <p className="service-desc">{s.description}</p>
              <ul className="service-deliverables">
                {s.deliverables.map((d) => (
                  <li key={d}>
                    <Icon name="check" size={14} />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="service-price">{s.startingFrom ? `Starting from ₹${s.startingFrom}` : 'Contact for pricing'}</p>
              <a
                href={`/?service=${s.id}#contact`}
                className="btn btn-outline service-cta"
                aria-label={`Get a quote for ${s.title}`}
                onClick={(e) => selectService(e, s.id)}
              >
                Get a quote
                <Icon name="arrow-right" size={14} />
              </a>
            </li>
          ))}
        </ul>

        <Heading className="services-subhead">How I work</Heading>
        <ol ref={stepsRef} className={`process-strip swipe-row${stepsVisible ? ' is-in' : ''}`}>
          {PROCESS_STEPS.map((step, i) => (
            <li key={step.title} style={{ '--i': i }}>
              <span aria-hidden="true" className="process-number">{i + 1}</span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <Heading className="services-subhead">Common questions</Heading>
        <div className="faq">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <Icon name="chevron-down" size={16} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
