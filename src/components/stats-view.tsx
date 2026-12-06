'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, ChartColumn, Clock, Eye, Flame, RotateCcw, Users } from 'lucide-react'
import {
  formatTime,
  getUsageStats,
  resetUsageStats,
  type UsageStats,
  type TabId,
} from '@/lib/usage-stats'

// Etiquetas y colores de pestaña (paleta v7.3: cada modo con su tono pastel)
const TAB_META: Record<TabId, { label: string; bar: string; chip: string }> = {
  explorar: { label: 'Explorar', bar: 'bg-topic-medula-strong', chip: 'text-topic-medula-strong' },
  tarjetas: { label: 'Tarjetas', bar: 'bg-topic-surcos-strong', chip: 'text-topic-surcos-strong' },
  quiz: { label: 'Quiz', bar: 'bg-topic-limbico-strong', chip: 'text-topic-limbico-strong' },
  banco: { label: 'Banco de preguntas', bar: 'bg-topic-lobulos-strong', chip: 'text-topic-lobulos-strong' },
  practico: { label: 'Práctica', bar: 'bg-topic-pares-strong', chip: 'text-topic-pares-strong' },
  estadisticas: { label: 'Estadísticas', bar: 'bg-primary', chip: 'text-primary' },
}

const DAY_MS = 24 * 60 * 60 * 1000

function last14Days(activeDays: string[]): { key: string; label: string; active: boolean }[] {
  const set = new Set(activeDays)
  const out: { key: string; label: string; active: boolean }[] = []
  const today = new Date()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY_MS)
    const p = (n: number) => String(n).padStart(2, '0')
    const key = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    out.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}`, active: set.has(key) })
  }
  return out
}

function StatCard({
  icon: Icon,
  value,
  label,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>
  value: string
  label: string
  hint?: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" aria-hidden />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function StatsView() {
  const [stats, setStats] = useState<UsageStats | null>(null)

  useEffect(() => {
    // tras hidratar (patrón de page.tsx): evita setState síncrono en el efecto
    queueMicrotask(() => setStats(getUsageStats()))
    // refrescar cada 5 s: el tiempo de la sesión de hoy crece mientras miras
    const id = setInterval(() => setStats(getUsageStats()), 5000)
    return () => clearInterval(id)
  }, [])

  if (!stats) return null

  const tabEntries = (Object.keys(stats.perTab) as TabId[])
    .map((id) => ({ id, ...TAB_META[id], seconds: stats.perTab[id] }))
    .filter((t) => t.id !== 'estadisticas')
    .sort((a, b) => b.seconds - a.seconds)
  const maxSeconds = Math.max(1, ...tabEntries.map((t) => t.seconds))
  const days = last14Days(stats.activeDays)
  const activeCount = days.filter((d) => d.active).length
  const firstDate = stats.firstUse
    ? new Date(stats.firstUse).toLocaleDateString('es', { day: 'numeric', month: 'short' })
    : null

  const handleReset = () => {
    if (window.confirm('¿Borrar tus estadísticas de uso? Tu progreso, XP y logros NO se borran.')) {
      resetUsageStats()
      setStats(getUsageStats())
    }
  }

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-r from-primary-soft via-card to-lavender-soft p-5 shadow-soft sm:p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ChartColumn className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
              Tus estadísticas de estudio
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Cuánto tiempo dedicas a la app, desde cuándo y qué modos usas más. Estos datos se
              guardan solo en tu navegador{firstDate ? ` — estudiando desde el ${firstDate}` : ''}.
            </p>
          </div>
        </div>
      </div>

      {/* Tarjetas principales */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Users}
          value={String(stats.sessions)}
          label="Visitas"
          hint="veces que has entrado"
        />
        <StatCard
          icon={Clock}
          value={formatTime(stats.totalSeconds)}
          label="Tiempo total"
          hint="desde tu primera visita"
        />
        <StatCard
          icon={Flame}
          value={formatTime(stats.todaySeconds)}
          label="Hoy"
          hint="tiempo de la sesión de hoy"
        />
        <StatCard
          icon={CalendarDays}
          value={String(stats.activeDays.length)}
          label="Días activos"
          hint={`${activeCount} en los últimos 14`}
        />
      </div>

      {/* Tiempo por pestaña */}
      <section
        aria-labelledby="stats-per-tab"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <h3 id="stats-per-tab" className="text-base font-bold tracking-tight text-foreground">
          ¿Dónde pasa tu tiempo?
        </h3>
        {stats.totalSeconds < 5 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Aún no hay datos: usa la app un rato y aquí verás cuánto tiempo dedicas a cada modo.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {tabEntries.map((t) => {
              const pct = Math.round((t.seconds / maxSeconds) * 100)
              return (
                <li key={t.id} aria-label={`${t.label}: ${formatTime(t.seconds)}`}>
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <span className={`text-sm font-semibold ${t.chip}`}>{t.label}</span>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {formatTime(t.seconds)}
                      {stats.totalSeconds > 0 && (
                        <span className="ml-1.5 text-muted-foreground/70">
                          {Math.round((t.seconds / stats.totalSeconds) * 100)} %
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-section" role="presentation">
                    <motion.div
                      className={`h-full rounded-full ${t.bar}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, 4)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Constancia */}
      <section
        aria-labelledby="stats-days"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 id="stats-days" className="text-base font-bold tracking-tight text-foreground">
            Tus últimos 14 días
          </h3>
          <span className="text-xs font-semibold text-muted-foreground">{activeCount} con estudio</span>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1.5" role="img" aria-label={`Calendario de los últimos 14 días: ${activeCount} días con estudio`}>
          {days.map((d) => (
            <div
              key={d.key}
              title={`${d.label}${d.active ? ' · día de estudio' : ''}`}
              className={`flex h-8 items-center justify-center rounded-md border text-[10px] font-bold ${
                d.active
                  ? 'border-success/40 bg-success-soft text-success-foreground'
                  : 'border-border bg-section text-muted-foreground/60'
              }`}
            >
              {d.label}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          La constancia gana: media hora al día vale más que cinco horas el domingo.
        </p>
      </section>

      {/* Privacidad + reinicio */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
              Privacidad: estas estadísticas viven solo en tu navegador (localStorage). Si la web
              tiene activado Google Analytics, se mide de forma anónima el número de visitantes
              para mejorar el sitio; nunca se comparten datos personales ni de tus respuestas.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-section px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-all hover:border-red-400/40 hover:text-red-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Borrar estadísticas
          </button>
        </div>
      </section>
    </div>
  )
}
