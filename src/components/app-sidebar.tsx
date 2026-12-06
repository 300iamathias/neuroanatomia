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
  Zap,
} from 'lucide-react'
import { getLevelInfo } from '@/lib/gamification'

export type TabId = 'explorar' | 'tarjetas' | 'quiz' | 'banco' | 'practico' | 'estadisticas'

interface NavItem {
  id: TabId
  label: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  /** acento del ítem activo (hex) */
  accent: string
}

/** Grupo ESTUDIO: aprender repasando · Grupo PRÁCTICA: poner a prueba */
const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Estudio',
    items: [
      { id: 'explorar', label: 'Explorar', icon: Compass, accent: '#fbbf24' },
      { id: 'tarjetas', label: 'Tarjetas', icon: Layers, accent: '#a78bfa' },
      { id: 'banco', label: 'Banco de preguntas', icon: Library, accent: '#22d3ee' },
    ],
  },
  {
    title: 'Práctica',
    items: [
      { id: 'quiz', label: 'Quiz', icon: ClipboardList, accent: '#e879f9' },
      { id: 'practico', label: 'Práctico', icon: Stethoscope, accent: '#34d399' },
    ],
  },
  {
    title: 'Análisis',
    items: [{ id: 'estadisticas', label: 'Estadísticas', icon: ChartColumn, accent: '#38bdf8' }],
  },
]

const ALL_ITEMS = GROUPS.flatMap((g) => g.items)

export function itemAccent(id: TabId): string {
  return ALL_ITEMS.find((i) => i.id === id)?.accent ?? '#fbbf24'
}

/* ══════════════ SIDEBAR DE ESCRITORIO (fija, colapsable) ══════════════ */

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
      className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-white/10 bg-[#12162e]/95 backdrop-blur-xl transition-[width] duration-300 lg:flex ${
        collapsed ? 'w-[76px]' : 'w-[248px]'
      }`}
      aria-label="Navegación principal"
    >
      {/* ── Logo + colapsar integrado ── */}
      <div className={`flex h-[68px] items-center gap-3 border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'px-4'}`}>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-amber-400 shadow-[0_0_18px_rgba(217,70,239,0.35)]">
          <Brain className="h-5.5 w-5.5 text-white" strokeWidth={2.2} />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-amber-200 bg-clip-text text-[17px] font-extrabold leading-tight tracking-tight text-transparent">
              NeuroAtlas
            </p>
            <p className="truncate text-[10.5px] text-muted-foreground">Laboratorio de neuroanatomía</p>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200 ${collapsed ? 'absolute right-2 top-3' : ''}`}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* ── Navegación ── */}
      <nav className="nice-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-4 last:mb-0">
            <p
              className={`mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 ${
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
                          ? 'bg-white/[0.07] text-white'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                      style={active ? { boxShadow: `inset 3px 0 0 ${accent}` } : undefined}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors"
                        style={{
                          backgroundColor: active ? `${accent}22` : 'transparent',
                          color: active ? accent : undefined,
                        }}
                      >
                        <Icon className="h-[17px] w-[17px]" />
                      </span>
                      {!collapsed && <span className="truncate">{label}</span>}
                      {!collapsed && active && (
                        <motion.span
                          layoutId="sidebar-dot"
                          className="ml-auto h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Mini-perfil de nivel (abajo, como «Cerrar sesión» en la referencia) ── */}
      <div className="border-t border-white/10 p-3">
        <div
          className={`rounded-xl border border-white/10 bg-white/[0.04] ${collapsed ? 'p-2' : 'p-3'}`}
          title={level.next ? `${level.current.name} · ${level.toNext} XP para ${level.next.name}` : `${level.current.name} · ¡nivel máximo!`}
        >
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg leading-none">{level.current.emoji}</span>
              <span className="text-[10px] font-bold text-violet-300">Lv {level.index + 1}</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-lg leading-none">{level.current.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">
                    Lv {level.index + 1} · {level.current.name}
                  </p>
                  <p className="truncate text-[10.5px] text-muted-foreground">{xp} XP</p>
                </div>
                <span className="flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-300" title={`Racha: ${streak} ${streak === 1 ? 'día' : 'días'}`}>
                  <Flame className="h-3 w-3" />
                  {streak}
                </span>
              </div>
              {/* barra de nivel */}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all duration-500"
                  style={{ width: `${level.pct}%` }}
                />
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
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[11px] font-bold text-amber-300 transition-all hover:border-amber-400/40 hover:bg-amber-500/10"
          >
            <Trophy className="h-3.5 w-3.5" />
            {!collapsed && <span>{unlockedCount}</span>}
          </button>
          <button
            onClick={onShare}
            aria-label="Compartir mi progreso"
            title="Comparte tu progreso 📤 (+10 XP)"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[11px] font-bold text-fuchsia-300 transition-all hover:border-fuchsia-400/40 hover:bg-fuchsia-500/10"
          >
            <Share2 className="h-3.5 w-3.5" />
            {!collapsed && <span>Compartir</span>}
          </button>
        </div>

        {/* progreso del atlas */}
        <div className={`mt-3 ${collapsed ? 'px-0.5' : 'px-0.5'}`}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <div className="h-1.5 w-8 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-400"
                  style={{ height: '100%', width: `${Math.max(pct, 4)}%` }}
                />
              </div>
              <span className="text-[9.5px] font-bold text-muted-foreground">{pct}%</span>
            </div>
          ) : (
            <>
              <div className="mb-1 flex justify-between text-[10.5px] font-semibold text-muted-foreground">
                <span>Progreso del atlas</span>
                <span>
                  {studied}/{total}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </>
          )}
        </div>
        </div>
      </aside>
    )
  }

/* ══════════════ DRAWER DE MÓVIL (se abre con la hamburguesa) ══════════════ */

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
        className="absolute inset-0 h-full w-full bg-black/60 backdrop-blur-sm"
      />
      {/* panel */}
      <motion.aside
        initial={{ x: -290 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-white/10 bg-[#12162e]"
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-amber-400 shadow-[0_0_18px_rgba(217,70,239,0.35)]">
            <Brain className="h-5 w-5 text-white" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-amber-200 bg-clip-text text-[17px] font-extrabold leading-tight tracking-tight text-transparent">
              NeuroAtlas
            </p>
            <p className="truncate text-[10.5px] text-muted-foreground">Laboratorio de neuroanatomía</p>
          </div>
        </div>

        <nav className="nice-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {GROUPS.map((group) => (
            <div key={group.title} className="mb-5 last:mb-0">
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{group.title}</p>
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
                        className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                          active ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                        }`}
                        style={active ? { boxShadow: `inset 3px 0 0 ${accent}` } : undefined}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: active ? `${accent}22` : 'transparent',
                            color: active ? accent : undefined,
                          }}
                        >
                          <Icon className="h-[17px] w-[17px]" />
                        </span>
                        <span className="truncate">{label}</span>
                        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* pie: nivel + acciones */}
        <div className="border-t border-white/10 p-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex items-center gap-2">
              <span className="text-lg leading-none">{level.current.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  Lv {level.index + 1} · {level.current.name}
                </p>
                <p className="text-[10.5px] text-muted-foreground">{xp} XP · 🔥 {streak}</p>
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all duration-500"
                style={{ width: `${level.pct}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10.5px] font-semibold text-muted-foreground">
              <span>Progreso del atlas</span>
              <span>
                {studied}/{total}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-400"
                style={{ width: `${Math.round((studied / total) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                onOpenAchievements()
                onClose()
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-2 text-[11px] font-bold text-amber-300"
            >
              <Trophy className="h-3.5 w-3.5" /> {unlockedCount} logros
            </button>
            <button
              onClick={onShare}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-2 text-[11px] font-bold text-fuchsia-300"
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
  { id: 'explorar', label: 'Explorar', icon: Compass, accent: '#fbbf24' },
  { id: 'tarjetas', label: 'Tarjetas', icon: Layers, accent: '#a78bfa' },
  { id: 'quiz', label: 'Quiz', icon: ClipboardList, accent: '#e879f9' },
  { id: 'practico', label: 'Práctico', icon: Stethoscope, accent: '#34d399' },
  { id: 'estadisticas', label: 'Más', icon: ChartColumn, accent: '#38bdf8' },
]

export function MobileTabBar({ tab, onTabChange }: { tab: TabId; onTabChange: (id: TabId) => void }) {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#12162e]/95 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {MOBILE_ITEMS.map(({ id, label, icon: Icon, accent }) => {
          // «Más» abre el drawer con todos los modos cuando no es un tab directo
          const isMore = id === 'estadisticas'
          const active = isMore ? tab === 'banco' || tab === 'estadisticas' : tab === id
          const target: TabId = isMore ? (tab === 'banco' || tab === 'estadisticas' ? tab : 'banco') : id
          return (
            <button
              key={id}
              onClick={() => onTabChange(target)}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center gap-0.5 py-2"
            >
              {active && (
                <motion.span
                  layoutId="mobile-tab-indicator"
                  className="absolute top-0 h-[3px] w-10 rounded-b-full"
                  style={{ backgroundColor: accent }}
                />
              )}
              <Icon className="h-[19px] w-[19px]" style={{ color: active ? accent : '#94a3b8' }} />
              <span className={`text-[10px] font-semibold ${active ? 'text-white' : 'text-slate-400'}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export { GROUPS as SIDEBAR_GROUPS }
