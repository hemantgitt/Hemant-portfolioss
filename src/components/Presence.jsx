import { cloneElement, useEffect, useState } from 'react';

const EXIT_MS = 200; // matches the pop-out animation in theme.css

/**
 * Keeps a popup on screen long enough to animate out after `show` turns false.
 * The leaving copy gets the `is-closing` class (plain elements) or a `closing`
 * prop (components, which pass it on to their root).
 * @param {{ show: boolean, children: import('react').ReactNode }} props
 */
export function Presence({ show, children }) {
  const [kept, setKept] = useState(null);
  if (show && kept !== children) setKept(children);

  useEffect(() => {
    if (show) return undefined;
    const timer = setTimeout(() => setKept(null), EXIT_MS);
    return () => clearTimeout(timer);
  }, [show]);

  if (show) return children;
  if (!kept) return null;
  return cloneElement(kept, typeof kept.type === 'string' ? { className: `${kept.props.className ?? ''} is-closing` } : { closing: true });
}
