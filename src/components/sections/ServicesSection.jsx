import { useState } from 'react';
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
  const [openFaq, setOpenFaq] = useState(0); // one answer open at a time; -1 = none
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
              {s.image ? (
                <img className="service-image" src={s.image} alt="" width="720" height="480" loading="lazy" decoding="async" />
              ) : (
                <span className="icon-chip">
                  <Icon name={s.icon} size={16} />
                </span>
              )}
              {s.badge && <span className="service-badge">{s.badge}</span>}
              <Heading>{s.title}</Heading>
              <p className="service-desc">{s.description}</p>
              {isPage && (
                <ul className="service-deliverables">
                  {s.deliverables.map((d) => (
                    <li key={d}>
                      <Icon name="check" size={14} />
                      {d}
                    </li>
                  ))}
                </ul>
              )}
              {isPage && <p className="service-price">{s.startingFrom ? `Starting from ₹${s.startingFrom}` : 'Contact for pricing'}</p>}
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

        <div className="process">
          <div className="process-head">
            <Heading>How a project runs</Heading>
            <p>Five steps from your first message to a live site. You see and approve the work along the way.</p>
          </div>
          <ol ref={stepsRef} className={`process-strip${stepsVisible ? ' is-in' : ''}`}>
            {PROCESS_STEPS.map((step, i) => (
              <li key={step.title} style={{ '--i': i }}>
                <span aria-hidden="true" className="process-number">{i + 1}</span>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
                <p className="process-get">
                  <Icon name="check" size={14} />
                  <span className="sr-only">You get: </span>
                  {step.get}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="faq-wrap">
          <div className="faq-aside">
            <Heading>Common questions</Heading>
            <p>Not answered here? Tell me about your project and ask me directly.</p>
            <a href="/#contact" className="btn">
              Ask a question
              <Icon name="arrow-down-right" size={15} />
            </a>
          </div>
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div key={f.q} className={`faq-item${openFaq === i ? ' is-open' : ''}`}>
                <button type="button" id={`faq-q${i}`} aria-expanded={openFaq === i} aria-controls={`faq-a${i}`} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {f.q}
                  <span aria-hidden="true">
                    <Icon name="chevron-down" size={18} />
                  </span>
                </button>
                <div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} className="faq-answer">
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
