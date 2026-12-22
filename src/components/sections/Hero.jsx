import { useState } from 'react';
import hero from '../../data/hero.json';
import site from '../../data/site.json';
import { BrandIcon } from '../BrandIcon.jsx';
import { Icon } from '../Icon.jsx';
import { QuickStatsModal } from '../QuickStatsModal.jsx';
import { Presence } from '../Presence.jsx';

// Bump when public/images/hero-cutout.webp is replaced, so caches refetch it.
const HERO_PHOTO_VERSION = 1;

const STACK = ['react', 'nextdotjs', 'typescript', 'nodedotjs', 'postgresql', 'aws'];

const STATS = [
  { value: '6+', unit: 'yrs', label: 'In production' },
  { value: '6', unit: '', label: 'Industry sectors' },
  { value: '1', unit: '', label: 'Developer, start to finish' },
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
            Complete web apps, built end to end
          </h1>
          <p className="hero-summary">{hero.summary}</p>
          <div className="hero-actions">
            <a href="#contact" className="btn btn-primary start-btn">
              Start a project
              <Icon name="arrow-down-right" size={15} />
            </a>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline resume-btn">
              <span aria-hidden="true" className="resume-eye">
                <Icon name="eye-closed" size={16} />
                <Icon name="eye" size={16} />
              </span>
              View resume
            </a>
          </div>
        </div>

        <div className="hero-open">
          <span aria-hidden="true" className="hero-open-step" />
          <div className="hero-stack" aria-label="React, Next.js, TypeScript, Node.js, PostgreSQL and AWS" role="img">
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
            srcSet={`/images/hero-cutout-720.webp?v=${HERO_PHOTO_VERSION} 720w, /images/hero-cutout.webp?v=${HERO_PHOTO_VERSION} 882w`}
            sizes="(max-width: 600px) 94vw, 700px"
            alt={`${hero.name}, ${hero.title}`}
            width={882}
            height={890}
            fetchPriority="high"
          />
          <ul className="hero-board" aria-label="What you get">
            {['Frontend', 'Backend', 'Deployment'].map((g) => (
              <li key={g}>
                <Icon name="check" size={14} />
                {g}
              </li>
            ))}
          </ul>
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
