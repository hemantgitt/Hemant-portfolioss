import { useEffect, useRef, useState } from 'react';
import site from '../data/site.json';
import { Icon } from './Icon.jsx';

const OPTIONS = [
  { label: 'Call', icon: 'phone', href: site.phoneHref },
  { label: 'WhatsApp', icon: 'message-circle', href: site.whatsappUrl },
  { label: 'Email', icon: 'mail', href: site.emailHref },
];

/** A round button above the chat button with Call, WhatsApp and Email. */
export function ContactFab() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="contact-fab">
      {open && (
        <ul id="contact-fab-options">
          {OPTIONS.map((o) => (
            <li key={o.label}>
              <a href={o.href} target={o.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => setOpen(false)}>
                <Icon name={o.icon} size={16} />
                {o.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="fab" aria-label={open ? 'Close contact options' : 'Contact me'} aria-expanded={open} aria-controls="contact-fab-options" onClick={() => setOpen((v) => !v)}>
        <Icon name={open ? 'x' : 'phone'} size={20} />
      </button>
    </div>
  );
}
