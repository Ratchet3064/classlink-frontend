import { useSyncExternalStore } from 'react'

/**
 * Light / dark / system theme. The choice is kept in localStorage; "system" follows the OS setting.
 * The page shows dark mode when <html> has the class "dark" (Tailwind's dark: variant and the dark
 * tokens in index.css). index.html runs the same check before the page draws, so there's no flash.
 */
export type ThemeChoice = 'light' | 'dark' | 'system'

const KEY = 'classlink-theme' // also read by the script in index.html
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function readChoice(): ThemeChoice {
  const saved = localStorage.getItem(KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

/** Puts the class on <html> for a choice and tells the components using useTheme(). */
function apply() {
  const choice = readChoice()
  const dark = choice === 'dark' || (choice === 'system' && systemDark.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  listeners.forEach((listener) => listener())
}

export function setTheme(choice: ThemeChoice) {
  if (choice === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, choice)
  apply()
}

/** Is dark mode showing right now (whatever the choice)? */
export function isDark(): boolean {
  return document.documentElement.classList.contains('dark')
}

// While on "system", follow the OS when it switches (e.g. at sunset).
systemDark.addEventListener('change', apply)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The saved choice and what is showing, for the theme menu and the sun/moon button. */
export function useTheme(): { choice: ThemeChoice; dark: boolean } {
  const choice = useSyncExternalStore(subscribe, readChoice)
  const dark = useSyncExternalStore(subscribe, isDark)
  return { choice, dark }
}
