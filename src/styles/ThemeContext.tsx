import { createContext, useContext, useState, type ReactNode } from 'react';
import { applyTheme } from './theme';

interface ThemeCtx { isDark: boolean; toggleTheme: () => void; }
const ThemeContext = createContext<ThemeCtx>({ isDark: true, toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('cq_theme') : null;
  const [isDark, setIsDark] = useState(saved !== 'light');

  function toggleTheme() {
    const next = !isDark;
    applyTheme(!next);
    setIsDark(next);
    localStorage.setItem('cq_theme', next ? 'dark' : 'light');
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() { return useContext(ThemeContext); }
