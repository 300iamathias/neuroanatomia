'use client'

import { motion } from 'framer-motion'
import {
  Brain,
  ChartColumn,
  ClipboardList,
  Compass,
  Flame,
  Layers,
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Share2,
  Stethoscope,
  Trophy,
} from 'lucide-react'
import { getLevelInfo } from '@/lib/gamification'

export type TabId = 'explorar' | 'tarjetas' | 'quiz' | 'banco' | 'practico' | 'estadisticas'

interface NavItem {
  id: TabId
  label: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  /** clase de color del acento (tono fuerte del pastel del modo) */
  accent: string
}

/** Grupo ESTUDIO: aprender repasando · Grupo PRÁCTICA: poner a prueba */
const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Estudio',
    items: [
      { id: 'explorar', label: 'Explorar', icon: Compass, accent: 'text-topic-medula-strong' },
      { id: 'tarjetas', label: 'Tarjetas', icon: Layers, accent: 'text-topic-surcos-strong' },
      { id: 'banco', label: 'Banco de preguntas', icon: Library, accent: 'text-topic-lobulos-strong' },
    ],
  },
  {
    title: 'Práctica',
    items: [
      { id: 'quiz', label: 'Quiz', icon: ClipboardList, accent: 'text-topic-limbico-strong' },
      { id: 'practico', label: 'Práctica', icon: Stethoscope, accent: 'text-topic-pares-strong' },
    ],
  },
  {
    title: 'Análisis',
    items: [{ id: 'estadisticas', label: 'Estadísticas', icon: ChartColumn, accent: 'text-topic-lobulos-strong' }],
  },
]

const ALL_ITEMS = GROUPS.flatMap((g) => g.items)

/** Clase de acento para el título de la topbar según el modo activo */
export function itemAccentClass(id: TabId): string {
  return ALL_ITEMS.find((i) => i.id === id)?.accent ?? 'text-topic-medula-strong'
}

/* ══════════════ SIDEBAR DE ESCRITORIO (clara, fija, colapsable) ══════════════ */

export function AppSidebar({
  tab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  xp,
  streak,
  unlockedCount,
  studied,
  total,
  onOpenAchievements,
  onShare,
}: {
  tab: TabId
  onTabChange: (id: TabId) => void
  collapsed: boolean
  onToggleCollapse: () => void
  xp: number
  streak: number
  unlockedCount: number
  studied: number
  total: number
  onOpenAchievements: () => void
  onShare: () => void
}) {
  const level = getLevelInfo(xp)
  const pct = Math.round((studied / total) * 100)

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 lg:flex ${
        collapsed ? 'w-[76px]' : 'w-[248px]'
      }`}
      aria-label="Navegación principal"
    >
      {/* ── Logo + colapsar ── */}
      <div className={`flex h-[68px] items-center gap-3 border-b border-sidebar-border ${collapsed ? 'justify-center px-2' : 'px-4'}`}>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-soft">
          <Brain className="h-5.5 w-5.5 text-primary-foreground" strokeWidth={2.2} />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-extrabold leading-tight tracking-tight text-foreground">NeuroAtlas</p>
            <p className="truncate text-[11px] text-muted-foreground">Neuroanatomía interactiva</p>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          className={`flex shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-section hover:text-foreground ${
            collapsed ? 'absolute right-2 top-3 h-8 w-8' : 'h-11 w-11'
          }`}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* ── Navegación ── */}
      <nav className="nice-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-4 last:mb-0">
            <p
              className={`mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70 ${
                collapsed ? 'text-center' : ''
              }`}
            >
              {collapsed ? '·' : group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map(({ id, label, icon: Icon, accent }) => {
                const active = tab === id
                return (
                  <li key={id}>
                    <button
                      onClick={() => onTabChange(id)}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? label : undefined}
                      className={`group relative flex w-full items-center rounded-xl text-sm font-semibold transition-all duration-200 ${
                        collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'
                      } ${
                        active
                          ? 'bg-primary-soft text-accent-foreground shadow-soft'
                          : 'text-muted-foreground hover:bg-section hover:text-foreground'
                      }`}
                    >
                      {/* barra lateral de color en el activo */}
                      {active && <span className={`absolute left-0 top-2 bottom-2 w-1 rounded-full bg-primary ${collapsed ? 'left-1' : ''}`} />}
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${active ? accent : ''}`}>
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      {!collapsed && <span className="truncate">{label}</span>}
                      {!collapsed && active && <motion.span layoutId="sidebar-dot" className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Mini-perfil de nivel ── */}
      <div className="border-t border-sidebar-border p-3">
        <div
          className={`rounded-2xl border border-border bg-card shadow-soft ${collapsed ? 'p-2' : 'p-3'}`}
          title={level.next ? `${level.current.name} · ${level.toNext} XP para ${level.next.name}` : `${level.current.name} · ¡nivel máximo!`}
        >
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg leading-none">{level.current.emoji}</span>
              <span className="text-[10px] font-bold text-lavender-foreground">Lv {level.index + 1}</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-lg leading-none">{level.current.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-foreground">
                    Lv {level.index + 1} · {level.current.name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">{xp} XP</p>
                </div>
                <span
                  className="flex items-center gap-0.5 rounded-full bg-warning-soft px-1.5 py-0.5 text-[10px] font-bold text-warning-foreground"
                  title={`Racha: ${streak} ${streak === 1 ? 'día' : 'días'}`}
                >
                  <Flame className="h-3 w-3" />
                  {streak}
                </span>
              </div>
              {/* barra de nivel */}
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-section">
                <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${level.pct}%` }} />
              </div>
            </>
          )}
        </div>

        {/* acciones rápidas: logros + compartir */}
        <div className={`mt-2 flex gap-2 ${collapsed ? 'flex-col' : ''}`}>
          <button
            onClick={onOpenAchievements}
            aria-label={`Ver logros: ${unlockedCount} desbloqueados`}
            title="Ver logros 🏆"
            className="flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-1.5 text-[11px] font-bold text-warning-foreground shadow-soft transition-all hover:border-warning/60 hover:bg-warning-soft"
          >
            <Trophy className="h-3.5 w-3.5" />
            {!collapsed && <span>{unlockedCount} logros</span>}
          </button>
          <button
            onClick={onShare}
            aria-label="Compartir mi progreso"
            title="Comparte tu progreso 📤 (+10 XP)"
            className="flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-1.5 text-[11px] font-bold text-primary shadow-soft transition-all hover:border-primary/50 hover:bg-primary-soft"
          >
            <Share2 className="h-3.5 w-3.5" />
            {!collapsed && <span>Compartir</span>}
          </button>
        </div>

        {/* progreso del atlas */}
        <div className="mt-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <div className="h-1.5 w-8 overflow-hidden rounded-full bg-section">
                <div className="h-full rounded-full bg-success" style={{ height: '100%', width: `${Math.max(pct, 4)}%` }} />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground">{pct}%</span>
            </div>
          ) : (
            <>
              <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted-foreground">
                <span>Progreso del atlas</span>
                <span>
                  {studied}/{total}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-section">
                <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

/* ══════════════ DRAWER DE MÓVIL ══════════════ */

export function SidebarDrawer({
  open,
  onClose,
  tab,
  onTabChange,
  xp,
  streak,
  unlockedCount,
  studied,
  total,
  onOpenAchievements,
  onShare,
}: {
  open: boolean
  onClose: () => void
  tab: TabId
  onTabChange: (id: TabId) => void
  xp: number
  streak: number
  unlockedCount: number
  studied: number
  total: number
  onOpenAchievements: () => void
  onShare: () => void
}) {
  const level = getLevelInfo(xp)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
      {/* overlay */}
      <button
        aria-label="Cerrar menú"
        onClick={onClose}
        className="absolute inset-0 h-full w-full bg-foreground/25 backdrop-blur-[2px]"
      />
      {/* panel */}
      <motion.aside
        initial={{ x: -290 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar"
      >
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-soft">
            <Brain className="h-5 w-5 text-primary-foreground" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="text-[17px] font-extrabold leading-tight tracking-tight text-foreground">NeuroAtlas</p>
            <p className="truncate text-[11px] text-muted-foreground">Neuroanatomía interactiva</p>
          </div>
        </div>

        <nav className="nice-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {GROUPS.map((group) => (
            <div key={group.title} className="mb-4 last:mb-0">
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">{group.title}</p>
              <ul className="space-y-1">
                {group.items.map(({ id, label, icon: Icon, accent }) => {
                  const active = tab === id
                  return (
                    <li key={id}>
                      <button
                        onClick={() => {
                          onTabChange(id)
                          onClose()
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                          active
                            ? 'bg-primary-soft text-accent-foreground shadow-soft'
                            : 'text-muted-foreground hover:bg-section hover:text-foreground'
                        }`}
                      >
                        {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-primary" />}
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${active ? accent : ''}`}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="truncate">{label}</span>
                        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* pie: nivel + acciones */}
        <div className="border-t border-sidebar-border p-3">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="text-lg leading-none">{level.current.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground">
                  Lv {level.index + 1} · {level.current.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {xp} XP · racha {streak} 🔥
                </p>
              </div>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-section">
              <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${level.pct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-semibold text-muted-foreground">
              <span>Progreso del atlas</span>
              <span>
                {studied}/{total}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-section">
              <div className="h-full rounded-full bg-success" style={{ width: `${Math.round((studied / total) * 100)}%` }} />
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                onOpenAchievements()
                onClose()
              }}
              className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-2 text-[11px] font-bold text-warning-foreground shadow-soft"
            >
              <Trophy className="h-3.5 w-3.5" /> {unlockedCount} logros
            </button>
            <button
              onClick={onShare}
              className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-2 text-[11px] font-bold text-primary shadow-soft"
            >
              <Share2 className="h-3.5 w-3.5" /> Compartir
            </button>
          </div>
        </div>
      </motion.aside>
    </div>
  )
}

/* ══════════════ NAV INFERIOR DE MÓVIL (estilo app nativa) ══════════════ */

const MOBILE_ITEMS: NavItem[] = [
  { id: 'explorar', label: 'Explorar', icon: Compass, accent: 'text-topic-medula-strong' },
  { id: 'tarjetas', label: 'Tarjetas', icon: Layers, accent: 'text-topic-surcos-strong' },
  { id: 'quiz', label: 'Quiz', icon: ClipboardList, accent: 'text-topic-limbico-strong' },
  { id: 'practico', label: 'Práctica', icon: Stethoscope, accent: 'text-topic-pares-strong' },
  { id: 'estadisticas', label: 'Más', icon: ChartColumn, accent: 'text-topic-lobulos-strong' },
]

export function MobileTabBar({ tab, onTabChange }: { tab: TabId; onTabChange: (id: TabId) => void }) {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 shadow-[0_-4px_20px_rgba(30,41,59,0.06)] backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {MOBILE_ITEMS.map(({ id, label, icon: Icon, accent }) => {
          // «Más» agrupa Banco y Estadísticas
          const isMore = id === 'estadisticas'
          const active = isMore ? tab === 'banco' || tab === 'estadisticas' : tab === id
          const target: TabId = isMore ? (tab === 'banco' || tab === 'estadisticas' ? tab : 'banco') : id
          return (
            <button
              key={id}
              onClick={() => onTabChange(target)}
              aria-current={active ? 'page' : undefined}
              className="relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 py-2"
            >
              {active && <motion.span layoutId="mobile-tab-indicator" className="absolute top-0 h-[3px] w-10 rounded-b-full bg-primary" />}
              <Icon className="h-[20px] w-[20px]" />
              <span className={`text-[10.5px] font-semibold ${active ? accent : 'text-muted-foreground'}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export { GROUPS as SIDEBAR_GROUPS }
