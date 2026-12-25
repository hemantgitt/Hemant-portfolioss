import site from '../data/site.json';
import nav from '../data/nav.json';
import { Icon } from './Icon.jsx';
import { Logo } from './Logo.jsx';
import { LinkedInIcon } from './LinkedInIcon.jsx';
import { GitHubIcon } from './GitHubIcon.jsx';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver.js';

// Home is the logo link; Skills is not in the header nav.
const LINKS = [{ label: 'Skills', href: '#skills' }, ...nav.filter((item) => item.href !== '#home')];

/** @param {{ reducedMotion?: boolean }} props */
export function Footer({ reducedMotion } = {}) {
  const year = new Date().getFullYear();
  // On a standalone page (e.g. /projects/:id) the "#skills"-style hrefs need the
  // "/" prefix to navigate back to the homepage's sections.
  const onStandalonePage = typeof window !== 'undefined' && window.location.pathname !== '/';
  const hrefFor = (href) => (onStandalonePage ? `/${href}` : href);
  const [ref, visible] = useIntersectionObserver({ reduced: reducedMotion, threshold: 0.05 });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer ref={ref} className="site-footer">
      <div className={`site-footer-inner ${visible ? 'reveal-in' : 'reveal-init'}`}>
        <div className="site-footer-cta">
          <p>Need a complete web app, end to end?</p>
          <a href={hrefFor('#contact')} className="btn">
            Let’s talk
            <Icon name="arrow-down-right" size={16} />
          </a>
        </div>

        <div className="site-footer-main">
          <a href={hrefFor('#home')} className="site-footer-brand logo-scale-hover">
            <Logo size={40} />
            <span>
              <strong>
                {site.logoInitials}
                <em>{site.logoTag}</em>
              </strong>
            </span>
          </a>

          <ul className="site-footer-socials">
            <li>
              <a href={site.emailHref} aria-label="Email" title="Email">
                <Icon name="mail" size={17} />
              </a>
            </li>
            <li>
              <a href={site.phoneHref} aria-label="Phone" title="Phone">
                <Icon name="phone" size={17} />
              </a>
            </li>
            <li>
              <a href={site.linkedinUrl} rel="noopener" aria-label="LinkedIn" title="LinkedIn">
                <LinkedInIcon size={17} />
              </a>
            </li>
            <li>
              <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
                <GitHubIcon size={17} />
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label="Footer">
          <ul className="site-footer-nav">
            {LINKS.map((item) => (
              <li key={item.href}>
                <a href={hrefFor(item.href)}>{item.label}</a>
              </li>
            ))}
            <li>
              <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
                Resume
              </a>
            </li>
          </ul>
        </nav>

        <div className="site-footer-bottom">
          <p>
            © {year} {site.logoInitials}{site.logoTag}. All rights reserved.
          </p>
          <button type="button" onClick={scrollToTop} className="site-footer-top-btn">
            Back to top
            <span aria-hidden="true">
              <Icon name="arrow-up" size={16} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
