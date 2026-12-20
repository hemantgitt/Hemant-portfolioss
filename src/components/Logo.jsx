/** The HJ mark, drawn inline so its tile follows the chosen accent colour.
 * public/logo-main.svg is the same shape for places CSS can't reach.
 * @param {{ size: number }} props */
export function Logo({ size }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false" style={{ display: 'block', flex: 'none' }}>
      <path fill="var(--accent)" d="M16 0H38A8 8 0 0 1 46 8V10A8 8 0 0 0 54 18H56A8 8 0 0 1 64 26V48A16 16 0 0 1 48 64H16A16 16 0 0 1 0 48V16A16 16 0 0 1 16 0Z" />
      <rect x="50" width="14" height="14" rx="5" fill="var(--accent)" />
      <path fill="none" stroke="var(--accent-contrast)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d="M15 21V47M15 34H29M29 21V47M46 28V40A7 7 0 0 1 36 46" />
    </svg>
  );
}
