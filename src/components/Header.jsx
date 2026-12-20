import { useEffect, useRef, useState } from 'react';
import nav from '../data/nav.json';
import site from '../data/site.json';
import { Icon } from './Icon.jsx';
import { Logo } from './Logo.jsx';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { useModal } from '../hooks/useModal.js';
import { NAV_SUPPRESS_MS } from '../constants/config.js';
import { Presence } from './Presence.jsx';

const ACCENT_SWATCHES = [
  { key: 'purple', label: 'Purple', color: '#6e5bf0' },
  { key: 'maroon', label: 'Maroon', color: '#bf3852' },
  { key: 'teal', label: 'Teal', color: '#14b8a6' },
  { key: 'emerald', label: 'Emerald', color: '#10b981' },
];

/**
 * @param {{
 *   active: string, onNavigate: (id: string, suppressMs: number) => void,
 *   isDark: boolean, onToggleTheme: () => void,
 *   accent: 'purple'|'maroon'|'teal'|'emerald', onSetAccent: (accent: string) => void,
 *   onOpenA11yPanel: () => void, panelOpen: boolean,
 * }} props
 */
export function Header({ active, onNavigate, isDark, onToggleTheme, accent = 'purple', onSetAccent, onOpenA11yPanel, panelOpen }) {
  // On a standalone page (e.g. /projects/:id -- see ProjectPage.jsx), nav
  // links point to "/#about" etc, a real cross-page navigation back to the
  // homepage's scroll position, instead of "#about", which on any page
  // other than "/" would just rewrite the URL's hash without scrolling
  // anywhere (no element with that id exists on this page).
  const onStandalonePage = typeof window !== 'undefined' && window.location.pathname !== '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion(typeof document !== 'undefined' && document.documentElement.dataset.motion === 'off');
  // /services has its own "services" section, so that link stays on the page.
  const onServicesPage = typeof window !== 'undefined' && /^\/services\/?$/.test(window.location.pathname);
  const hrefFor = (href) => (!onStandalonePage || (onServicesPage && href === '#services') ? href : `/${href}`);
  const mobileNavRef = useModal(menuOpen);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const appearanceRef = useRef(null);
  const appearanceTriggerRef = useRef(null);
  useEffect(() => {
    if (!appearanceOpen) return undefined;
    const onDocClick = (e) => {
      if (appearanceRef.current?.contains(e.target) || appearanceTriggerRef.current?.contains(e.target)) return;
      setAppearanceOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAppearanceOpen(false);
        appearanceTriggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [appearanceOpen]);

  const pickAccent = (key) => {
    onSetAccent(key);
  };

  const handleNavClick = (e, href) => {
    if (onStandalonePage) {
      setMenuOpen(false);
      return; // Let the browser follow the real "/#id" href -- a normal cross-page navigation.
    }
    const id = href.slice(1);
    if (menuOpen) {
      e.preventDefault();
      history.pushState(null, '', '#' + id);
      setMenuOpen(false);
      onNavigate(id, NAV_SUPPRESS_MS);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        });
      });
    } else {
      onNavigate(id, NAV_SUPPRESS_MS);
    }
  };

  return (
    <header className="site-header" style={{ position: 'sticky', top: 0, zIndex: 60, padding: '0 20px' }}>
      <div
        className="header-bar"
        style={{ maxWidth: 1140, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0' }}
      >
        <a
          href={onStandalonePage ? '/#home' : '#home'}
          onClick={(e) => handleNavClick(e, '#home')}
          className="logo-scale-hover"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'var(--text)', marginRight: 'auto', lineHeight: 1.3 }}
        >
          <Logo size={36} />
          <span className="header-name" style={{ fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: '1.12rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
            {site.logoInitials}
            <span style={{ color: 'var(--accent-text, var(--accent))' }}>{site.logoTag}</span>
          </span>
        </a>

        <nav className="desk-only" aria-label="Primary" style={{ marginRight: 'auto' }}>
          <ul className="nav-list">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={hrefFor(item.href)}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={active === item.href.slice(1) ? 'true' : undefined}
                  className={`nav-link${item.highlight ? ' nav-link-highlight' : ''}`}
                >
                  {item.label}
                  {item.highlight && <span className="nav-badge">New</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <button
              ref={appearanceTriggerRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={appearanceOpen}
              aria-label="Theme and color settings"
              title="Change theme and color"
              onClick={() => setAppearanceOpen((v) => !v)}
              className="icon-btn theme-btn"
            >
              <Icon name="palette" size={16} />
              <span className="theme-btn-label">Theme</span>
            </button>
            <Presence show={appearanceOpen}>
              <div ref={appearanceRef} role="dialog" aria-label="Appearance settings" className="appearance-pop">
                <div className="a11y-group">
                  <h3>Theme</h3>
                  <div className="appearance-row">
                    <button type="button" aria-pressed={!isDark} onClick={() => isDark && onToggleTheme()} className="a11y-size">
                      <Icon name="sun" size={14} />
                      Light
                    </button>
                    <button type="button" aria-pressed={isDark} onClick={() => !isDark && onToggleTheme()} className="a11y-size">
                      <Icon name="moon" size={14} />
                      Dark
                    </button>
                  </div>
                </div>
                <div className="a11y-group">
                  <h3>Accent color</h3>
                  <div className="appearance-row">
                    {ACCENT_SWATCHES.map((a) => (
                      <button
                        key={a.key}
                        type="button"
                        aria-pressed={accent === a.key}
                        aria-label={a.label}
                        title={a.label}
                        onClick={() => pickAccent(a.key)}
                        className="a11y-swatch"
                        style={{ '--swatch': a.color }}
                      >
                        <span aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Presence>
          </div>
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="a11y-panel"
            aria-label="Accessibility preferences"
            title="Accessibility preferences"
            onClick={onOpenA11yPanel}
            className="icon-btn"
          >
            <Icon name="accessibility" size={16} />
          </button>
          <a className="icon-btn desk-flex header-resume" href={site.resumeUrl} download={site.resumeDownloadName} aria-label="Download resume" title="Download resume">
            <Icon name="download" size={16} />
          </a>
          <a className="btn btn-primary header-hire" href={hrefFor('#contact')} onClick={(e) => handleNavClick(e, '#contact')}>
            Hire Me
          </a>
          <button
            className={`mob-only icon-btn hamburger-btn${menuOpen ? ' is-open' : ''}`}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span aria-hidden="true" className="hamburger-lines">
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </span>
          </button>
        </div>
      </div>

      <nav
        ref={mobileNavRef}
        className="mob-only"
        id="mobile-nav"
        aria-label="Primary mobile"
        hidden={!menuOpen}
        style={{ maxWidth: 1180, margin: '8px auto 0', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, boxShadow: 'var(--shadow-md)' }}
      >
        <ul style={{ padding: 8, display: 'grid' }}>
          {nav.map((item, i) => (
            <li key={item.href} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border)' }}>
              <a
                href={hrefFor(item.href)}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={active === item.href.slice(1) ? 'true' : undefined}
                className={`mobile-nav-link${item.highlight ? ' nav-link-highlight' : ''}`}
              >
                {item.label}
                {item.highlight && <span className="nav-badge">New</span>}
              </a>
            </li>
          ))}
          <li style={{ padding: 6, borderTop: '1px solid var(--border)' }}>
            <a href={hrefFor('#contact')} onClick={(e) => handleNavClick(e, '#contact')} className="btn btn-primary" style={{ justifyContent: 'center', minHeight: 44, width: '100%' }}>
              Hire Me
            </a>
          </li>
          <li style={{ padding: 6, borderTop: '1px solid var(--border)' }}>
            <a
              href={site.resumeUrl}
              download={site.resumeDownloadName}
              onClick={() => setMenuOpen(false)}
              className="btn btn-outline"
              style={{ justifyContent: 'center', minHeight: 44, width: '100%' }}
            >
              <Icon name="download" size={14} />
              Download Resume
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
