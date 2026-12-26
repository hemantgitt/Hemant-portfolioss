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
 * Dark/light theme state. The starting theme is set on <html> by the script in
 * index.html (light on phones, dark on larger screens, or the visitor's own
 * choice). Only a press of the theme button is saved.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // The phone's status bar matches the header background.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#fafafa' : '#0a0a0d');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ ...readStoredPrefs(), themeChoice: next }));
    } catch {
      /* localStorage unavailable (private mode, quota): the theme still applies for this visit */
    }
    themeTransition(() => setTheme(next));
  }, []);

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' };
}
