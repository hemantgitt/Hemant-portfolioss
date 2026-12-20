import { useState } from 'react';
import hero from '../../data/hero.json';
import site from '../../data/site.json';
import { Icon } from '../Icon.jsx';
import { QuickStatsModal } from '../QuickStatsModal.jsx';
import { HeroTechBackground } from './HeroTechBackground.jsx';

// Bump this whenever the hero-photo files in public/images are replaced.
// Browsers (and the Vercel CDN) cache /images/hero-photo.* by URL, so
// overwriting the same filename without a version marker can keep serving
// stale bytes after a redeploy until a hard refresh.
const HERO_PHOTO_VERSION = 2;

function Photo(props) {
  return (
    <picture>
      <source srcSet={`/images/hero-photo.webp?v=${HERO_PHOTO_VERSION}`} type="image/webp" />
      <img src={`/images/hero-photo.jpg?v=${HERO_PHOTO_VERSION}`} alt={`${hero.name}, ${hero.title}`} loading="eager" fetchPriority="high" {...props} />
    </picture>
  );
}

export function Hero() {
  const [statsOpen, setStatsOpen] = useState(false);

  return (
    <section id="home" aria-labelledby="hero-h" className="hero">
      <HeroTechBackground />
      <div className="hero-grid">
        <div className="hero-left">
          <p className="hero-status">
            <span aria-hidden="true" className="status-dot" />
            {hero.availabilityText}
          </p>
          <div className="hero-identity">
            <Photo className="hero-avatar-mobile" width={112} height={112} />
            <div>
              <h1 id="hero-h" className="hero-name hero-name-in font-display">
                {hero.name}
              </h1>
              <p className="hero-role">{hero.title}</p>
            </div>
          </div>
          <p className="hero-headline">{hero.headline}</p>
          <p className="hero-summary">{hero.summary}</p>
          <div className="hero-actions">
            <a href="#contact" className="btn btn-primary">
              Hire me for a project
              <Icon name="arrow-down-right" size={15} />
            </a>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <Icon name="eye" size={15} />
              View resume
            </a>
          </div>
          {/* The key numbers; a click opens the full quick stats. */}
          <button type="button" onClick={() => setStatsOpen(true)} aria-haspopup="dialog" className="hero-stat-tiles">
            {[hero.facts[0], hero.facts[1], hero.facts[3]].map((fact) => (
              <span key={fact.label}>
                <strong>{fact.value}</strong>
                <small>{fact.label}</small>
              </span>
            ))}
          </button>
        </div>
        <div className="hero-right">
          <div className="hero-photo-wrap">
            <span aria-hidden="true" className="hero-photo-grid" />
            <span aria-hidden="true" className="hero-photo-glow" />
            <Photo className="hero-photo" width={400} height={500} />
          </div>
        </div>
      </div>
      {statsOpen && <QuickStatsModal facts={hero.facts} onClose={() => setStatsOpen(false)} />}
    </section>
  );
}
