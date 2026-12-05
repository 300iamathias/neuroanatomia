'use client'

import { useEffect } from 'react'

/** Registra el service worker para que la web sea instalable como app (PWA)
 *  y funcione offline con la última copia visitada. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* sin SW: la web funciona igual, solo sin offline */
      })
    }
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, { once: true })
  }, [])

  return null
}
