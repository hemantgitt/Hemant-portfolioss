import { Icon } from './Icon.jsx';

const Bullets = ({ items }) => (
  <ul className="cs-bullets">
    {items.map((b) => (
      <li key={b}>
        <Icon name="check" size={14} />
        {b}
      </li>
    ))}
  </ul>
);

/** The case-study content shared by the overlay (CaseStudyModal) and the
 * standalone /projects/:id page (ProjectPage). Results come first; the longer
 * write-up is folded into expandable sections.
 * @param {{ project: import('../data/types.js').Project }} props */
export function CaseStudyBody({ project }) {
  const outcome = project.sections.find((s) => s.h === 'Outcome');
  const details = project.sections.filter((s) => s !== outcome);
  return (
    <div className="cs-body">
      <p className="cs-lead">{project.description}</p>

      <dl className="cs-metrics">
        {project.metrics.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>

      <div className="cs-role">
        <p>
          <strong>Role — </strong>
          {project.role}
        </p>
        <ul aria-label="Technologies">
          {project.tech.map((t) => (
            <li key={t} className="tag">
              {t}
            </li>
          ))}
        </ul>
      </div>

      {outcome && (
        <section className="cs-outcome">
          <h3>{outcome.h}</h3>
          <p>{outcome.p}</p>
        </section>
      )}

      <div className="faq cs-details">
        {details.map((sec) => (
          <details key={sec.h} open={sec.h === 'My frontend contribution'}>
            <summary>
              {sec.h}
              <Icon name="chevron-down" size={16} />
            </summary>
            <p>{sec.p}</p>
            {sec.bullets.length > 0 && <Bullets items={sec.bullets} />}
          </details>
        ))}
      </div>
    </div>
  );
}
