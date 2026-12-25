import { useState } from 'react';
import { Presence } from '../Presence.jsx';
import { ServiceModal } from '../ServiceModal.jsx';
import { SERVICES, PROCESS_STEPS, FAQS } from '../../../shared/services.js';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';
import { selectService } from '../../utils/selectService.js';

function ServiceImage({ s }) {
  return (
    <span className="service-thumb">
    <img
      className="service-image"
      style={s.cardCrop && { scale: String(s.cardCrop.scale), transformOrigin: s.cardCrop.origin }}
      src={s.cardImage ?? s.image}
      alt={s.cardImageAlt ?? ''}
      width="720"
      height="480"
      loading="lazy"
      decoding="async"
      onError={(e) => {
        // The project screenshot is missing: use the standard card image.
        if (s.cardImage && !e.currentTarget.src.endsWith(s.image)) e.currentTarget.src = s.image;
      }}
    />
    </span>
  );
}

/** Services cards, process strip and FAQ. Used on the home page and /services.
 * @param {{ reducedMotion?: boolean, isPage?: boolean }} props */
export function ServicesSection({ reducedMotion, isPage = false }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.01 });
  const [stepsRef, stepsVisible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.3 });
  const [faqRef, faqVisible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.3 });
  const [openFaq, setOpenFaq] = useState(0); // one answer open at a time; -1 = none
  const [detailsFor, setDetailsFor] = useState(null);

  // Close the popup before scrolling: on close it hands focus back to "Know more".
  // Without a contact form on the page (/services), the link navigates as usual.
  const quoteFromModal = (e) => {
    if (!document.getElementById('contact') || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const { id } = detailsFor;
    setDetailsFor(null);
    setTimeout(() => selectService({ preventDefault() {} }, id), 250);
  };
  const Heading = isPage ? 'h2' : 'h3'; // the page title is the h1 on /services
  return (
    <section id="services" ref={ref} aria-labelledby="services-h" data-readable="Products" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: isPage ? 'none' : '1px solid var(--border)' }}>
      <div className="section-inner">
        {isPage && (
          <a href="/#services" className="icon-btn" style={{ width: 'fit-content', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', marginBottom: 24, textDecoration: 'none', color: 'var(--text)', fontFamily: 'var(--font-h)', fontWeight: 600, fontSize: '0.85rem' }}>
            <Icon name="arrow-right" size={14} style={{ transform: 'rotate(180deg)' }} />
            Back to home
          </a>
        )}
        <SectionHeader
          eyebrow={isPage ? 'Freelance services' : '01 — Products'}
          title={isPage ? 'Process and questions' : 'Live products you can try'}
          id="services-h"
          level={isPage ? 'h1' : 'h2'}
          subtitle={isPage ? 'How a project runs, and answers to common questions.' : 'Complete applications: frontend, backend, database and deployment, from one developer you talk to directly.'}
          style={{ marginBottom: 32 }}
        />

        {!isPage && (<>
        <ul className="services-grid swipe-row">
          {SERVICES.filter((s) => s.visible !== false).map((s) => (
            <li key={s.id} className="feature-card service-card">
              {s.image ? (
                <ServiceImage s={s} />
              ) : (
                <span className="icon-chip">
                  <Icon name={s.icon} size={16} />
                </span>
              )}
              {s.category ? <span className="service-category">{s.category}</span> : s.badge && <span className="service-badge">{s.badge}</span>}
              <Heading>{s.title}</Heading>
              <p className="service-desc">{s.description}</p>
              {s.result && <p className="service-result">{s.result}</p>}
              {s.tech && (
                <ul className="service-tech" aria-label="Built with">
                  {s.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              <div className="service-actions">
                {s.demo && (
                  <a href={s.demo.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary service-cta service-demo-btn" aria-label={`${s.title}: live demo (opens in a new tab)`}>
                    Live demo
                    <Icon name="external-link" size={14} />
                  </a>
                )}
                {s.details && (
                  <button type="button" className={`btn ${s.demo ? 'btn-outline' : 'btn-primary'} service-cta service-details-btn`} aria-haspopup="dialog" aria-label={`Details about ${s.title}`} onClick={() => setDetailsFor(s)}>
                    Details
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        </>)}

        {!isPage && (
          <p className="services-more">
            <a href="/services" className="btn btn-primary services-more-btn">
              How it works, and your questions answered
              <span aria-hidden="true" className="services-more-arrow">
                <Icon name="arrow-right" size={16} />
              </span>
            </a>
          </p>
        )}

        {isPage && (
          <>
        <div className="process">
          <div className="process-head">
            <Heading>How a project runs</Heading>
            <p>Five steps from your first message to a live site. You see and approve the work along the way.</p>
          </div>
          <ol ref={stepsRef} className={`process-strip${stepsVisible ? ' is-in' : ''}`}>
            {PROCESS_STEPS.map((step, i) => (
              <li key={step.title} style={{ '--i': i }}>
                <span aria-hidden="true" className="process-number">
                  {i + 1}
                  {i === PROCESS_STEPS.length - 1 && Array.from({ length: 12 }, (_, n) => <i key={n} className="confetti" style={{ '--n': n }} />)}
                </span>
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

        <div ref={faqRef} className={`faq-wrap${faqVisible ? ' is-in' : ''}`}>
          <div className="faq-aside">
            {[0, 1, 2].map((n) => (
              <span key={n} aria-hidden="true" className="faq-mark">?</span>
            ))}
            <Heading>Common questions</Heading>
            <p>Not answered here? Tell me about your project and ask me directly.</p>
            <a href="/#contact" className="btn">
              Ask a question
              <Icon name="arrow-down-right" size={15} />
            </a>
          </div>
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div key={f.q} style={{ '--i': i }} className={`faq-item${openFaq === i ? ' is-open' : ''}`}>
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
          </>
        )}
      </div>

      <Presence show={Boolean(detailsFor)}>
        {detailsFor && <ServiceModal service={detailsFor} onClose={() => setDetailsFor(null)} onQuote={quoteFromModal} />}
      </Presence>
    </section>
  );
}
