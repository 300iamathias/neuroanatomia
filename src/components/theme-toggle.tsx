'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

/** Cambia la clase `dark` del <html> y recuerda la elección en localStorage. */
export function useTheme() {
  const [dark, setDark] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // el bloque inline de layout.tsx ya aplicó la clase antes de hidratar
    setDark(document.documentElement.classList.contains('dark'))
    setReady(true)
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('neuroatlas-theme', next ? 'dark' : 'light')
    } catch {
      // sin storage: solo cambia en esta sesión
    }
  }

  return { dark, toggle, ready }
}

/** Botón luna/sol accesible con transición suave. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { dark, toggle, ready } = useTheme()
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={dark ? 'Modo claro ☀️' : 'Modo oscuro 🌙'}
      className={`flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-soft transition-all duration-200 hover:border-ring/50 hover:text-foreground ${className}`}
    >
      {ready && dark ? <Sun className="h-5 w-5 text-warning" /> : <Moon className="h-5 w-5 text-primary" />}
    </button>
  )
}
