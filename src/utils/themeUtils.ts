export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'gdg-cit-theme';

/**
 * Resolves the initial theme from stored user preference or system preference.
 */
export function resolveInitialTheme(
  storedTheme: string | null | undefined,
  systemPrefersDark: boolean
): ThemeMode {
  if (storedTheme === 'dark' || storedTheme === 'light') {
    return storedTheme;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * Returns the opposite theme mode.
 */
export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
