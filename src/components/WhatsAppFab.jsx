import site from '../data/site.json';
import { Icon } from './Icon.jsx';

/** The WhatsApp mark: a speech bubble with a handset inside. */
export function WhatsAppGlyph({ size = 24 }) {
  return (
    <span className="wa-glyph" aria-hidden="true" style={{ width: size, height: size }}>
      <Icon name="message-circle" size={size} />
      <Icon name="phone" size={Math.round(size * 0.44)} />
    </span>
  );
}

export function WhatsAppFab({ className = 'fab', size = 26 }) {
  return (
    <a className={`${className} whatsapp-btn`} href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp (opens in a new tab)" title="WhatsApp">
      <WhatsAppGlyph size={size} />
    </a>
  );
}
