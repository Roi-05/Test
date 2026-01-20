import { create } from 'zustand'

type Theme = 'light' | 'dark'

type ThemeState = {
  theme: Theme
  toggle: () => void
  set: (t: Theme) => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: (localStorage.getItem('theme') as Theme) || 'light',
  toggle: () => {
    const next = get().theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', next)
    set({ theme: next })
    applyTheme(next)
  },
  set: (t: Theme) => {
    localStorage.setItem('theme', t)
    set({ theme: t })
    applyTheme(t)
  },
}))

function applyTheme(theme: Theme) {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

// initialize on load
const initial = (localStorage.getItem('theme') as Theme) || 'light'
if (typeof window !== 'undefined') {
  applyTheme(initial)
}


