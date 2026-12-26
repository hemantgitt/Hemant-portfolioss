import { memo } from 'react';
import { Icon } from './Icon.jsx';
import { SHOW_CLIENT_LOGOS } from '../constants/config.js';

/**
 * @param {{ project: import('../data/types.js').Project, onOpen: (id: string) => void }} props
 */
function ProjectCardBase({ project, onOpen }) {
  return (
    <li className="project-card" style={{ '--logo': project.brand }}>
      <span aria-hidden="true" className="card-shine" />
      <div className="project-card-head">
        {SHOW_CLIENT_LOGOS && (
          <span aria-hidden="true" className="project-card-logo" style={{ background: project.imageBg }}>
            <img src={project.image} alt="" width={project.imageWidth} height={project.imageHeight} loading="lazy" decoding="async" />
          </span>
        )}
        <div>
          <h3>{project.name}</h3>
          <p className="project-card-category">{project.category}</p>
        </div>
      </div>
      <p className="project-card-summary">{project.summary}</p>
      <p className="project-card-stat">
        <strong>{project.stat.value}</strong>
        <span>{project.stat.label}</span>
      </p>
      <a
        href={`/projects/${project.id}`}
        className="project-card-link"
        aria-label={`View ${project.name} case study`}
        onClick={(e) => {
          // Real href so the link is crawlable and can open in a new tab; a
          // plain click opens the case study as an in-page overlay instead.
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          onOpen(project.id);
        }}
      >
        View case study
        <Icon name="arrow-right" size={15} />
      </a>
    </li>
  );
}

export const ProjectCard = memo(ProjectCardBase);
