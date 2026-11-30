import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Device-level preferences. Stored in localStorage (not Supabase) because they
// describe this screen/device rather than learning progress.
const KEY = 'dsa.settings.v1';

export const DEFAULT_SETTINGS = {
  theme: 'system', // 'light' | 'dark' | 'system'
  editor: 'monaco', // 'monaco' | 'plain'
  editorFontSize: 13,
  hintMode: 'adaptive', // 'adaptive' | 'always' | 'minimal'
  dailySections: 2,
  dailyProblems: 1,
  dailyReviews: 3,
  preferredLanguage: 'java', // default workspace tab
};

function readSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function systemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(readSettings);
  const [sys, setSys] = useState(systemTheme);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const fn = () => setSys(mq.matches ? 'dark' : 'light');
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);

  const resolvedTheme = settings.theme === 'system' ? sys : settings.theme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    try {
      localStorage.setItem('dsa.theme', settings.theme);
    } catch {
      /* storage unavailable: theme still applies for this session */
    }
  }, [resolvedTheme, settings.theme]);

  const update = useCallback((patch) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update, resolvedTheme }), [settings, update, resolvedTheme]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
