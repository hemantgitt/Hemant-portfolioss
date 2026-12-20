import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';

/** Success / error toast. The live region stays mounted so it is announced.
 * @param {{ type: string, message: string, onClose: () => void }} props */
export function Toast({ type, message, onClose }) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => closeRef.current(), 8000);
    return () => clearTimeout(timer);
  }, [message]);

  // Portal: the contact card is animated, which would otherwise trap position: fixed.
  return createPortal(
    <div className="toast-region" role="status">
      {message && (
        <div className={`toast toast-${type}`}>
          <Icon name={type === 'success' ? 'check' : 'shield-alert'} size={16} />
          <span>{message}</span>
          <button type="button" onClick={onClose} aria-label="Dismiss notification">
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}
