import { Icon } from './Icon.jsx';

const FONT_SCALES = [
  { key: 'md', label: 'Default' },
  { key: 'lg', label: 'Large' },
  { key: 'xl', label: 'Largest' },
];

const ACCENT_SWATCHES = [
  { key: 'purple', label: 'Purple', color: '#6e5bf0' },
  { key: 'maroon', label: 'Maroon', color: '#bf3852' },
  { key: 'teal', label: 'Teal', color: '#14b8a6' },
  { key: 'emerald', label: 'Emerald', color: '#10b981' },
];

/**
 * @param {{
 *   onClose: () => void, isDark: boolean, onToggleTheme: () => void,
 *   accent: 'purple'|'maroon'|'teal'|'emerald', onSetAccent: (accent: string) => void,
 *   contrast: boolean, onToggleContrast: () => void,
 *   motionOff: boolean, onToggleMotion: () => void,
 *   fontScale: string, onSetFontScale: (key: string) => void,
 *   readable: {id:string,label:string}[], readTarget: string, onSetReadTarget: (id:string)=>void,
 *   speak: 'idle'|'playing'|'paused', speakStatus: string, onSpeakPlay: () => void, onSpeakStop: () => void,
 * }} props
 */
export function AccessibilityPanel({
  closing,
  onClose,
  isDark,
  onToggleTheme,
  accent,
  onSetAccent,
  contrast,
  onToggleContrast,
  motionOff,
  onToggleMotion,
  fontScale,
  onSetFontScale,
  readable,
  readTarget,
  onSetReadTarget,
  speak,
  speakStatus,
  onSpeakPlay,
  onSpeakStop,
}) {
  const speakLabel = speak === 'playing' ? 'Pause' : speak === 'paused' ? 'Resume' : 'Play';
  const speakIcon = speak === 'playing' ? 'pause' : 'play';

  return (
    <div id="a11y-panel" role="region" aria-label="Accessibility preferences" className={`a11y-panel${closing ? ' is-closing' : ''}`}>
      <div className="a11y-head">
        <h2>Accessibility preferences</h2>
        <button type="button" onClick={onClose} aria-label="Close accessibility preferences" className="icon-btn">
          <Icon name="x" size={15} />
        </button>
      </div>

      <fieldset className="a11y-group">
        <legend>Text size</legend>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FONT_SCALES.map((f) => {
            const active = fontScale === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => onSetFontScale(f.key)}
                className="a11y-size"
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="a11y-toggles">
        <label className="a11y-toggle">
          <input type="checkbox" aria-label="High contrast" checked={contrast} onChange={onToggleContrast} />
          <span>
            <strong>High contrast</strong>
            <span>Pure black/white ground with stronger borders.</span>
          </span>
        </label>
        <label className="a11y-toggle">
          <input type="checkbox" aria-label="Reduce motion" checked={motionOff} onChange={onToggleMotion} />
          <span>
            <strong>Reduce motion</strong>
            <span>Removes reveal and transition animation. Your system setting is respected automatically.</span>
          </span>
        </label>
        <label className="a11y-toggle">
          <input type="checkbox" aria-label="Dark theme" checked={isDark} onChange={onToggleTheme} />
          <span>
            <strong>Dark theme</strong>
            <span>Turn off for the light ground.</span>
          </span>
        </label>
      </div>

      <fieldset className="a11y-group">
        <legend>Accent color</legend>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {ACCENT_SWATCHES.map((a) => {
            const active = accent === a.key;
            return (
              <button
                key={a.key}
                type="button"
                aria-pressed={active}
                aria-label={a.label}
                title={a.label}
                onClick={() => onSetAccent(a.key)}
                className="a11y-swatch"
                style={{ '--swatch': a.color }}
              >
                <span aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="a11y-group">
        <h3>Read aloud</h3>
        <p>Listen to a section. Nothing plays until you press play.</p>
        <div>
          <label htmlFor="read-pick" style={{ display: 'block', fontSize: '0.78rem', marginBottom: 5, color: 'var(--muted)' }}>
            Section
          </label>
          <div style={{ position: 'relative' }}>
            <select
              id="read-pick"
              value={readTarget}
              onChange={(e) => onSetReadTarget(e.target.value)}
              className="a11y-select"
            >
              {readable.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              size={16}
              style={{ position: 'absolute', top: '50%', right: 10, transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" onClick={onSpeakPlay} className="btn btn-primary" style={{ minHeight: 40, flex: 1, justifyContent: 'center', fontSize: '0.82rem' }}>
            <Icon name={speakIcon} size={13} />
            {speakLabel}
          </button>
          <button type="button" onClick={onSpeakStop} disabled={speak === 'idle'} className="btn btn-outline" style={{ minHeight: 40, paddingInline: 12, fontSize: '0.82rem' }}>
            <Icon name="square" size={13} />
            Stop
          </button>
        </div>
        <p role="status" aria-live="polite" style={{ fontSize: '0.78rem', minHeight: '1.1em', color: 'var(--muted)' }}>
          {speakStatus}
        </p>
      </div>

      <div className="a11y-group">
        <h3>Keyboard</h3>
        <ul className="a11y-keys">
          <li>
            <strong>Tab</strong> / <strong>Shift+Tab</strong> — move between controls
          </li>
          <li>
            <strong>Enter</strong> / <strong>Space</strong> — activate
          </li>
          <li>
            <strong>Esc</strong> — close this panel, the menu or a case study
          </li>
        </ul>
      </div>
    </div>
  );
}
