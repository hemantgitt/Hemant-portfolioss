import hero from '../../data/hero.json';
import { BrandIcon } from '../BrandIcon.jsx';
import { Icon } from '../Icon.jsx';
import { IntroVideo } from '../IntroVideo.jsx';
import { WhatsAppFab } from '../WhatsAppFab.jsx';
import { BOT_IMAGE, OPEN_CHAT_EVENT } from '../chat/openChat.js';

// Bump when public/images/hero-cutout.webp is replaced, so caches refetch it.
const HERO_PHOTO_VERSION = 1;

const STACK = ['react', 'nextdotjs', 'typescript', 'nodedotjs', 'postgresql', 'aws'];

const STATS = [
  { value: '7', unit: 'yrs', label: 'In production' },
  { value: '6', unit: '', label: 'Industry sectors' },
  { value: '1', unit: '', label: 'Developer, start to finish' },
];

// Phones show only the first sentence of the summary.
const [SUMMARY_LEAD, ...SUMMARY_REST] = hero.summary.split(/(?<=\.) /);

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-h" className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 id="hero-h" className="hero-title hero-title-in">
            Need a web app? I’ll build it, end to end.
          </h1>
          <p className="hero-summary">
            {SUMMARY_LEAD}
            {SUMMARY_REST.length > 0 && <span className="hero-summary-extra"> {SUMMARY_REST.join(' ')}</span>}
          </p>
          <div className="hero-actions">
            <a href="#contact" className="btn btn-primary start-btn">
              Start a project
              <Icon name="arrow-down-right" size={15} />
            </a>
            <a href="#projects" className="btn hero-secondary">
              See my work
              <Icon name="arrow-right" size={15} />
            </a>
          </div>
          <p className="hero-proof">{hero.proof}</p>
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

        <div className="hero-contact">
          <WhatsAppFab className="hero-contact-btn" size={22} />
          <button
            type="button"
            className="hero-contact-btn hero-contact-chat"
            aria-label="Open chat assistant"
            aria-haspopup="dialog"
            onClick={(e) => window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: e.currentTarget }))}
          >
            <img className="chat-bot" src={BOT_IMAGE} alt="" />
          </button>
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
          <IntroVideo />
          <ul className="hero-board" aria-label="What you get">
            {['Frontend', 'Backend', 'Deployment'].map((g) => (
              <li key={g}>
                <Icon name="check" size={14} />
                {g}
              </li>
            ))}
          </ul>
        </div>

        <ul className="hero-stats">
          {STATS.map((stat) => (
            <li key={stat.label}>
              <strong>
                {stat.value}
                {stat.unit && <sup>{stat.unit}</sup>}
              </strong>
              <small>{stat.label}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
