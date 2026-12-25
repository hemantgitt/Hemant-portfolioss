import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';
import { useModal } from '../hooks/useModal.js';

/**
 * "Details" popup for a service that has `details` in shared/services.js.
 * Uses the same backdrop and dialog styles as QuickStatsModal.
 * @param {{ service: object, onClose: () => void, onQuote: (e: import('react').MouseEvent) => void, closing?: boolean }} props
 */
export function ServiceModal({ service, onClose, onQuote, closing }) {
  const dialogRef = useModal(true);
  const { intro, features, steps, goodFor, image } = service.details;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab') return undefined;
      const focusables = dialogRef.current?.querySelectorAll('button, a[href]');
      if (!focusables?.length) return undefined;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return undefined;
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, dialogRef]);

  return createPortal(
    <div role="presentation" className={`quick-stats-backdrop service-modal-backdrop${closing ? ' is-closing' : ''}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="service-modal-title" ref={dialogRef} className="quick-stats-dialog service-modal">
        <div className="quick-stats-header">
          <span aria-hidden="true" className="quick-stats-header-glow" />
          <div className="service-modal-head">
            <div>
              {(service.badge || service.category) && <span className="service-badge">{service.badge || service.category}</span>}
              <h2 id="service-modal-title">{service.title}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="icon-btn">
              <Icon name="x" size={15} />
            </button>
          </div>
        </div>

        <div className="service-modal-body">
          <p className="service-desc">{intro}</p>

          {image && !imageFailed && (
            <img className="service-modal-image" src={image.src} alt={image.alt} loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
          )}

          <h3>What you get</h3>
          <ul className="service-modal-features">
            {features.map((f) => (
              <li key={f.title}>
                <span className="icon-chip">
                  <Icon name={f.icon} size={16} />
                </span>
                <strong>{f.title}</strong>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>

          <h3>How it works</h3>
          <ol className="service-modal-steps">
            {steps.map((step, i) => (
              <li key={step}>
                <span aria-hidden="true">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>

          <h3>Good for</h3>
          <ul className="service-modal-tags">
            {goodFor.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="service-modal-bar">
          {service.demo && (
            <a href={service.demo.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary service-modal-action">
              {service.demo.label}
              <Icon name="arrow-up-right" size={15} />
            </a>
          )}
          <a href={`/?service=${service.id}#contact`} className={`btn ${service.demo ? 'btn-outline' : 'btn-primary'} service-modal-action`} onClick={onQuote}>
            <Icon name="wallet" size={15} />
            Get a quote
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
