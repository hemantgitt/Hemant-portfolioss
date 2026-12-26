import { useCallback, useEffect, useState } from 'react';
import { PREFS_STORAGE_KEY } from '../constants/config.js';
import { themeTransition } from '../utils/themeTransition.js';

function readStoredPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREFS_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

/**
 * Dark/light theme state, persisted to localStorage. First-time visitors
 * (no saved preference) always start on `defaultTheme` (dark) regardless of
 * the OS's `prefers-color-scheme` — the site has an explicit in-page toggle,
 * so it doesn't need to guess from system settings. Applies `data-theme` on
 * <html> so CSS custom properties can react to it.
 *
 * @param {'dark'|'light'} [defaultTheme]
 */
export function useTheme(defaultTheme = 'dark') {
  const [theme, setTheme] = useState(() => {
    const saved = readStoredPrefs();
    if (saved && saved.theme) return saved.theme;
    return defaultTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // The phone's status bar matches the header background.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#fafafa' : '#0a0a0d');
    const saved = readStoredPrefs() || {};
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ ...saved, theme }));
    } catch {
      /* localStorage unavailable (private mode, quota) — theme still applies for this session */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    themeTransition(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')));
  }, []);

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' };
}
