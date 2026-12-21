import contact from '../../data/contact.json';
import site from '../../data/site.json';
import { SectionHeader } from '../SectionHeader.jsx';
import { Icon } from '../Icon.jsx';
import { LinkedInIcon } from '../LinkedInIcon.jsx';
import { ContactForm } from '../ContactForm.jsx';
import { MapView, MAP_URL } from '../MapView.jsx';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.js';

// Every way to reach me, listed once.
const LINKS = [
  { label: 'WhatsApp', value: 'Chat with me', href: site.whatsappUrl, icon: <Icon name="message-circle" size={15} /> },
  { label: 'Call', value: site.phone, href: site.phoneHref, icon: <Icon name="phone" size={15} /> },
  { label: 'Email', value: site.email, href: site.emailHref, icon: <Icon name="mail" size={15} /> },
  { label: 'LinkedIn', value: 'Connect with me', href: site.linkedinUrl, icon: <LinkedInIcon size={15} /> },
  { label: 'GitHub', value: 'See my code', href: site.githubUrl, icon: <Icon name="git-branch" size={15} /> },
  { label: 'Location', value: 'Najafgarh, Delhi 110043', href: MAP_URL, icon: <Icon name="map-pin" size={15} /> },
];

export function ContactSection({ reducedMotion }) {
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion });
  return (
    <section id="contact" ref={ref} aria-labelledby="contact-h" data-readable="Contact details" className={visible ? 'reveal-in' : 'reveal-init'} style={{ borderTop: '1px solid var(--border)' }}>
      <div className="section-inner">
        <SectionHeader eyebrow={contact.eyebrow} title={contact.title} subtitle={contact.body} id="contact-h" style={{ marginBottom: 28 }} />

        <div className={`split contact-card${visible ? ' card-reveal-in' : ''}`} style={{ '--sa': '0.82fr', '--sb': '1.18fr', gap: 0, overflow: 'hidden', border: '1px solid var(--border)', ...(visible ? {} : { opacity: 0 }) }}>
          <div className="contact-card-info">
            <span aria-hidden="true" className="contact-card-blob" />
            <ul className="contact-links">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                    <span className="contact-card-icon">{l.icon}</span>
                    <span>
                      <strong>{l.label}</strong>
                      <small>{l.value}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <MapView className="contact-panel-map" />
          </div>
          <div className="contact-card-form">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
