import { memo } from 'react';
import { Icon } from './Icon.jsx';
import { SHOW_CLIENT_LOGOS } from '../constants/config.js';

/** One job as a row that opens for the full points.
 * @param {{ item: import('../data/types.js').ExperienceEntry, open: boolean, onToggle: (company: string) => void }} props */
function ExperienceItemBase({ item, open, onToggle }) {
  const panelId = `job-${item.company.replace(/\W+/g, '-')}`;
  const logo = SHOW_CLIENT_LOGOS ? item.logo : null;
  return (
    <li className={`job${open ? ' is-open' : ''}`}>
      <h3>
        <button type="button" className="job-summary-row" aria-expanded={open} aria-controls={panelId} onClick={() => onToggle(item.company)}>
          <span className={`job-mark${logo ? ' has-logo' : ''}`} aria-hidden="true">
            {logo ? <img src={logo} alt="" width="44" height="44" loading="lazy" /> : item.company[0]}
          </span>
          <span className="job-head">
            <strong>{item.company}</strong>
            <span className="job-role">{item.title}</span>
            <span className="job-meta">{item.meta}</span>
          </span>
          <span className="job-summary">{item.summary}</span>
          <span className="job-toggle" aria-hidden="true">
            <Icon name="chevron-down" size={18} />
          </span>
        </button>
      </h3>
      {/* Always rendered so the height can animate; `inert` keeps it out of reach while closed. */}
      <div id={panelId} className="job-panel" inert={!open}>
        <div>
          <div className="job-body">
            <ul className="job-points">
              {item.points.map((pt) => (
                <li key={pt}>
                  <Icon name="check" size={14} />
                  {pt}
                </li>
              ))}
            </ul>
            <ul className="job-tech">
              {item.tech.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </li>
  );
}

export const ExperienceItem = memo(ExperienceItemBase);
