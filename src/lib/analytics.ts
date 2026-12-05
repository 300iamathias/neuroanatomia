// ─────────────────────────────────────────────────────────────────────────────
// Google Analytics 4 (opcional) · NeuroAtlas v4
//
// Para saber cuánta gente entra al sitio, cuánto tiempo se queda y qué
// pestañas usa, define la variable NEXT_PUBLIC_GA_ID con tu ID de medición
// (formato G-XXXXXXXXXX) al desplegar en Vercel:
//
//   Vercel → tu proyecto → Settings → Environment Variables →
//     Name: NEXT_PUBLIC_GA_ID   Value: G-XXXXXXXXXX   Environments: Production
//
// Sin esa variable la app funciona igual, pero no carga ningún script de
// Google: cero rastreo, cero cookies de terceros.
//
// Eventos que se envían (además de la visita inicial page_view automática):
//   · tab_view  { tab }  → cada vez que alguien abre una pestaña
// Con ellos, en tu panel de GA4 (Informes → Tiempo real / Interacción)
// ves: usuarios activos, sesiones, duración media y qué pestaña usan.
// ─────────────────────────────────────────────────────────────────────────────

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/** ¿GA4 está activo (variable definida y estamos en el navegador)? */
export function gaEnabled(): boolean {
  return Boolean(GA_ID) && typeof window !== 'undefined'
}

/** Envía un evento a GA4 (si está activo). Silencioso si no lo está. */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (!gaEnabled()) return
  try {
    window.gtag?.('event', name, params)
  } catch {
    // no romper nunca la app por analítica
  }
}
