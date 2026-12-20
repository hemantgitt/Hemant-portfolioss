import { useState } from 'react';
import hero from '../../data/hero.json';
import site from '../../data/site.json';
import { BrandIcon } from '../BrandIcon.jsx';
import { Icon } from '../Icon.jsx';
import { QuickStatsModal } from '../QuickStatsModal.jsx';
import { Presence } from '../Presence.jsx';

// Bump when public/images/hero-cutout.webp is replaced, so caches refetch it.
const HERO_PHOTO_VERSION = 1;

const STACK = ['react', 'nextdotjs', 'typescript'];

const STATS = [
  { value: '6', unit: 'yrs', label: 'In production' },
  { value: '4', unit: '', label: 'Industry sectors' },
  { value: '4', unit: '', label: 'Engineers mentored' },
];

export function Hero() {
  const [statsOpen, setStatsOpen] = useState(false);

  return (
    <section id="home" aria-labelledby="hero-h" className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-intro">
            {hero.name}, {hero.title}
          </p>
          <h1 id="hero-h" className="hero-title hero-title-in">
            Fast, accessible web apps, built to last
          </h1>
          <p className="hero-summary">{hero.summary}</p>
          <div className="hero-actions">
            <a href="#contact" className="btn btn-primary">
              Hire me
              <Icon name="arrow-down-right" size={15} />
            </a>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <Icon name="eye" size={15} />
              View resume
            </a>
          </div>
        </div>

        <div className="hero-open">
          <span aria-hidden="true" className="hero-open-step" />
          <div className="hero-stack" aria-label="React, Next.js and TypeScript" role="img">
            {STACK.map((slug) => (
              <span key={slug}>
                <BrandIcon slug={slug} size={18} />
              </span>
            ))}
          </div>
          <p>
            <span aria-hidden="true" className="status-dot" />
            {hero.availabilityText}
          </p>
        </div>

        <div className="hero-visual">
          <div className="hero-panel">
            <a href="#projects" className="hero-notch" aria-label="See my projects">
              <Icon name="arrow-down-right" size={24} />
            </a>
          </div>
          <img
            className="hero-cutout"
            src={`/images/hero-cutout.webp?v=${HERO_PHOTO_VERSION}`}
            alt={`${hero.name}, ${hero.title}`}
            width={882}
            height={890}
            fetchPriority="high"
          />
          <div className="hero-board">
            <p className="hero-board-title">Faster page load</p>
            <p className="hero-speed">
              <strong>31%</strong>
              <small>quicker main content (LCP)</small>
            </p>
            <div className="hero-bars" role="img" aria-label="Load time went from 3.8 seconds to 2.6 seconds">
              <span style={{ width: '100%' }}>3.8s before</span>
              <span style={{ width: '68%' }}>2.6s now</span>
            </div>
            <dl>
              <div>
                <dt>Bundle size</dt>
                <dd>−25%</dd>
              </div>
              <div>
                <dt>Accessibility bugs</dt>
                <dd>−20%</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* The key numbers; a click opens the full quick stats. */}
        <button type="button" onClick={() => setStatsOpen(true)} aria-haspopup="dialog" className="hero-stats">
          {STATS.map((stat) => (
            <span key={stat.label}>
              <strong>
                {stat.value}
                {stat.unit && <sup>{stat.unit}</sup>}
              </strong>
              <small>{stat.label}</small>
            </span>
          ))}
        </button>
      </div>
      <Presence show={statsOpen}>
        <QuickStatsModal facts={hero.facts} onClose={() => setStatsOpen(false)} />
      </Presence>
    </section>
  );
}
