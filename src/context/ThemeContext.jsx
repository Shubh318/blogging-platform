import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Enforce a one-time theme reset to 'dark' for the Midnight Ink theme release
    const hasReset = localStorage.getItem('bv_midnight_reset_v5');
    if (!hasReset) {
      localStorage.setItem('bv_midnight_reset_v5', 'true');
      localStorage.setItem('bv_theme', 'dark');
      return 'dark';
    }
    const savedTheme = localStorage.getItem('bv_theme');
    if (savedTheme) return savedTheme;
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bv_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
