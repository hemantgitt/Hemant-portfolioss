import { Icon } from './Icon.jsx';

/** Phones only: shows that the card row above scrolls sideways. */
export function SwipeHint() {
  return (
    <p className="swipe-hint" aria-hidden="true">
      Swipe
      <Icon name="arrow-right" size={14} />
    </p>
  );
}
