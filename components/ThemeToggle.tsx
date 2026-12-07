'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

function subscribe(callback: () => void) {
  window.addEventListener('lelong-theme-change', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('lelong-theme-change', callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot(): 'light' | 'dark' {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerSnapshot(): 'light' | 'dark' | null {
  return null;
}

interface ThemeToggleProps {
  lightLabel?: string;
  darkLabel?: string;
}

export default function ThemeToggle({
  lightLabel = 'Switch to light mode',
  darkLabel = 'Switch to dark mode',
}: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleToggle = () => {
    const current = getSnapshot();
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('lelong-theme', next);
    } catch {
      // Ignore storage errors in restricted environments
    }
    window.dispatchEvent(new Event('lelong-theme-change'));
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={theme === 'dark' ? lightLabel : darkLabel}
      title={theme === 'dark' ? lightLabel : darkLabel}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
    >
      {theme === null ? (
        <span className="h-4 w-4" aria-hidden="true" />
      ) : theme === 'dark' ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
