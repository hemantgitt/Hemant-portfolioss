import { useState } from 'react';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver.js';

// Small coded illustrations for the services that have no photo. --d is each part's turn.
const at = (d) => ({ '--d': d });

const ART = {
  frontend: (
    <span className="sv-browser">
      <span className="sv-dots"><i /><i /><i /></span>
      <span className="sv-block sv-hero sv-in" style={at(1)}>
        <span className="sv-type">Your website</span>
      </span>
      {['Shop', 'Cart', 'Pay'].map((text, i) => (
        <span key={text} className="sv-block sv-in" style={at(2 + i)}>
          {text}
        </span>
      ))}
      <span className="sv-phone sv-in" style={at(6)}>
        <i /><i /><i />
      </span>
    </span>
  ),
  backend: (
    <span className="sv-flow">
      <span className="sv-chip sv-in" style={at(0)}>GET /orders</span>
      <span className="sv-wire"><i /></span>
      <span className="sv-db sv-in" style={at(2)}><i /><i /><i /></span>
      <span className="sv-chip sv-ok sv-in" style={at(6)}>200 OK</span>
    </span>
  ),
  cloud: (
    <span className="sv-terminal">
      <span className="sv-dots"><i /><i /><i /></span>
      <span className="sv-line sv-in" style={at(1)}>$ deploy</span>
      {['Tests passed', 'Secured', 'Live on AWS'].map((text, i) => (
        <span key={text} className="sv-line sv-in" style={at(3 + i * 2)}>
          <b>✓</b> {text}
        </span>
      ))}
    </span>
  ),
};

export const hasServiceVisual = (id) => id in ART;

/** Plays once when it scrolls into view, and again on hover. */
export function ServiceVisual({ id, reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.5 });
  const [run, setRun] = useState(0);
  return (
    <div ref={ref} className="sv" aria-hidden="true" onMouseEnter={() => setRun((n) => n + 1)}>
      <span key={run} className={`sv-stage${visible ? ' is-in' : ''}`}>
        {ART[id]}
      </span>
    </div>
  );
}
