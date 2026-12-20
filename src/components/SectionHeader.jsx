import { memo } from 'react';

/**
 * @param {{ eyebrow: string, title: string, id: string, subtitle?: string, style?: object, level?: 'h1'|'h2' }} props
 */
function SectionHeaderBase({ eyebrow, title, id, subtitle, style, level: Heading = 'h2' }) {
  return (
    <div style={{ marginBottom: 10, ...style }}>
      <p
        style={{
          margin: '0 0 10px',
          fontSize: '0.76rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--accent-text, var(--accent))',
          fontFamily: 'var(--font-h)',
          fontWeight: 600,
        }}
      >
        {eyebrow}
      </p>
      <Heading
        id={id}
        className="font-display"
        style={{
          margin: 0,
          fontWeight: 600,
          fontSize: 'clamp(2rem, 4.2vw, 3rem)',
          letterSpacing: '-0.03em',
          lineHeight: 1.15,
        }}
      >
        {title}
      </Heading>
      {subtitle ? (
        <p style={{ margin: '12px 0 0', maxWidth: '66ch', lineHeight: 1.6, color: 'var(--muted)' }}>{subtitle}</p>
      ) : null}
    </div>
  );
}

export const SectionHeader = memo(SectionHeaderBase);
