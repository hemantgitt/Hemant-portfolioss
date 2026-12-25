import { useEffect, useRef, useState } from 'react';
import site from '../data/site.json';
import { Icon } from './Icon.jsx';

const OPTIONS = [
  { label: 'WhatsApp', icon: 'message-circle', href: site.whatsappUrl },
  { label: 'Call', icon: 'phone', href: site.phoneHref },
  { label: 'Email', icon: 'mail', href: site.emailHref },
];

/** The "Contact" button above the chat button: WhatsApp, Call and Email. */
export function ContactFab() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="contact-fab">
      <button type="button" className="fab" aria-expanded={open} aria-controls="contact-fab-options" onClick={() => setOpen((v) => !v)}>
        <Icon name={open ? 'x' : 'phone'} size={20} />
        <span className="contact-fab-label">Contact</span>
      </button>
      <ul id="contact-fab-options" hidden={!open}>
        {OPTIONS.map((o) => (
          <li key={o.label}>
            <a href={o.href} target={o.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => setOpen(false)}>
              <Icon name={o.icon} size={16} />
              {o.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
