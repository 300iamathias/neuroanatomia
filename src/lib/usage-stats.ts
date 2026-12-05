// ─────────────────────────────────────────────────────────────────────────────
// Estadísticas de uso · NeuroAtlas v4
//
// Mide, de forma 100 % local (localStorage, sin backend ni cookies):
//   · visitas (sesiones): una nueva cada vez que pasan ≥ 30 min sin actividad
//   · tiempo total en la app y el tiempo de la sesión de hoy
//   · tiempo acumulado por pestaña (Explorar, Tarjetas, Quiz, Banco, Práctico…)
//   · días distintos de estudio
//
// Los datos NUNCA salen del navegador: solo tú ves estas cifras. Para métricas
// de visitantes reales (cuánta gente entra, desde dónde, cuánto se queda) la
// app incluye además Google Analytics 4 opcional: se activa solo si defines
// NEXT_PUBLIC_GA_ID al desplegar en Vercel (ver README).
// ─────────────────────────────────────────────────────────────────────────────

export type TabId =
  | 'explorar'
  | 'tarjetas'
  | 'quiz'
  | 'banco'
  | 'practico'
  | 'estadisticas'

export interface UsageStats {
  /** nº total de sesiones (visitas) registradas en este navegador */
  sessions: number
  /** segundos acumulados en toda la historia */
  totalSeconds: number
  /** segundos acumulados hoy (medianoche local) */
  todaySeconds: number
  /** segundos por pestaña, toda la historia */
  perTab: Record<TabId, number>
  /** lista de días (YYYY-MM-DD) con actividad, la más reciente al final */
  activeDays: string[]
  /** fecha ISO del primer uso */
  firstUse: string | null
}

const KEY = 'neuroatlas-usage-stats'
const SESSION_GAP_MS = 30 * 60 * 1000 // 30 min sin actividad → nueva sesión
const MAX_BEAT_MS = 60 * 1000 // latido máximo razonable (descarta PC suspendido)
const TABS: TabId[] = ['explorar', 'tarjetas', 'quiz', 'banco', 'practico', 'estadisticas']

interface Stored {
  sessions: number
  totalSeconds: number
  todayKey: string
  todaySeconds: number
  perTab: Record<TabId, number>
  activeDays: string[]
  firstUse: string | null
  lastActive: number // epoch ms del último latido
}

function todayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function empty(): Stored {
  const zeros = {} as Record<TabId, number>
  for (const t of TABS) zeros[t] = 0
  return {
    sessions: 0,
    totalSeconds: 0,
    todayKey: todayKey(),
    todaySeconds: 0,
    perTab: zeros,
    activeDays: [],
    firstUse: null,
    lastActive: 0,
  }
}

function load(): Stored {
  if (typeof window === 'undefined') return empty()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const s = JSON.parse(raw) as Partial<Stored>
    const base = empty()
    const perTab = { ...base.perTab }
    if (s.perTab) for (const t of TABS) perTab[t] = Number(s.perTab[t]) || 0
    return {
      sessions: Number(s.sessions) || 0,
      totalSeconds: Number(s.totalSeconds) || 0,
      todayKey: typeof s.todayKey === 'string' ? s.todayKey : todayKey(),
      todaySeconds: Number(s.todaySeconds) || 0,
      perTab,
      activeDays: Array.isArray(s.activeDays)
        ? s.activeDays.filter((d) => typeof d === 'string').slice(-400)
        : [],
      firstUse: typeof s.firstUse === 'string' ? s.firstUse : null,
      lastActive: Number(s.lastActive) || 0,
    }
  } catch {
    return empty()
  }
}

function save(s: Stored): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // modo privado / sin espacio: se pierden las estadísticas, no la app
  }
}

/**
 * Arranca el contador de la sesión. Llamar una sola vez al montar la app.
 * Cuenta una sesión nueva si pasaron ≥ 30 min desde la última actividad.
 */
export function startSession(): void {
  if (typeof window === 'undefined') return
  const s = load()
  const now = Date.now()
  if (!s.firstUse) s.firstUse = new Date(now).toISOString()
  if (now - s.lastActive > SESSION_GAP_MS || s.sessions === 0) s.sessions += 1
  const tk = todayKey()
  if (s.todayKey !== tk) {
    s.todayKey = tk
    s.todaySeconds = 0
  }
  if (!s.activeDays.includes(tk)) s.activeDays.push(tk)
  s.lastActive = now
  save(s)
}

/**
 * Registra el tiempo transcurrido desde el último latido en la pestaña dada.
 * Llamar en cada cambio de pestaña y en un intervalo periódico (5 s) mientras
 * la app está visible; los latidos absurdos (> 60 s, PC suspendido) se recortan.
 */
export function recordHeartbeat(tab: TabId): void {
  if (typeof window === 'undefined') return
  const s = load()
  const now = Date.now()
  const elapsed = s.lastActive > 0 ? Math.min(now - s.lastActive, MAX_BEAT_MS) : 0
  if (elapsed > 0) {
    const tk = todayKey()
    if (s.todayKey !== tk) {
      s.todayKey = tk
      s.todaySeconds = 0
    }
    const sec = elapsed / 1000
    s.totalSeconds += sec
    s.todaySeconds += sec
    s.perTab[tab] = (s.perTab[tab] || 0) + sec
    if (!s.activeDays.includes(tk)) s.activeDays.push(tk)
  }
  s.lastActive = now
  save(s)
}

/**
 * Reinicia el reloj sin acumular tiempo. Se usa al volver a la app: así el
 * tiempo con la pestaña en segundo plano no cuenta como tiempo de estudio.
 */
export function touchSession(): void {
  if (typeof window === 'undefined') return
  const s = load()
  s.lastActive = Date.now()
  save(s)
}

/** Cierra la sesión actual volcando el último tramo (beforeunload / desmontaje). */
export function endSession(tab: TabId): void {
  recordHeartbeat(tab)
}

/** Lee las estadísticas actuales (para pintarlas en la pestaña Estadísticas). */
export function getUsageStats(): UsageStats {
  const s = load()
  return {
    sessions: s.sessions,
    totalSeconds: s.totalSeconds,
    todaySeconds: s.todayKey === todayKey() ? s.todaySeconds : 0,
    perTab: { ...s.perTab },
    activeDays: [...s.activeDays],
    firstUse: s.firstUse,
  }
}

/** Borra las estadísticas locales (botón de la pestaña Estadísticas). */
export function resetUsageStats(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

/** Formatea segundos como "2 h 5 min" / "5 min" / "45 s". */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h > 0) return `${h} h ${m} min`
  if (m > 0) return `${m} min`
  return `${s % 60} s`
}
