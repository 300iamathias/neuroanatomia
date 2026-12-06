'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, CheckCircle2, Compass, Flame, Menu, Play, Trophy, Zap } from 'lucide-react'
import { ExploreView } from '@/components/explore-view'
import { FlashcardsView } from '@/components/flashcards-view'
import { QuizView } from '@/components/quiz-view'
import { QuestionBankView } from '@/components/question-bank-view'
import { UnitsView } from '@/components/units-view'
import { StatsView } from '@/components/stats-view'
import { AchievementsDialog } from '@/components/achievements-dialog'
import { AppSidebar, MobileTabBar, SidebarDrawer, itemAccentClass, type TabId } from '@/components/app-sidebar'
import { ThemeToggle } from '@/components/theme-toggle'
import { TOTAL_STRUCTURES, type TopicId } from '@/lib/anatomy-data'
import { EXTRA_TOTAL_STRUCTURES } from '@/lib/neuro-extra-data'
import { buildShareText, getLevelInfo, getStreak, getUnlockedIds, getXp, recordShare, recordStudy } from '@/lib/gamification'
import { confettiBurst, confettiParty } from '@/lib/confetti'
import { endSession, recordHeartbeat, startSession, touchSession } from '@/lib/usage-stats'
import { trackEvent } from '@/lib/analytics'

const STORAGE_KEY = 'neuroatlas-studied'
const LAST_KEY = 'neuroatlas-last' // última vista visitada («Continuar donde quedaste»)
const DAILY_KEY = 'neuroatlas-daily' // meta diaria: { date, count }
const DAILY_GOAL = 5
const TOTAL_ALL = TOTAL_STRUCTURES + EXTRA_TOTAL_STRUCTURES

const VIEW_TITLES: Record<TabId, string> = {
  explorar: 'Explorar',
  tarjetas: 'Tarjetas',
  quiz: 'Quiz',
  banco: 'Banco de preguntas',
  practico: 'Práctica',
  estadisticas: 'Estadísticas',
}

const VIEW_SUBTITLES: Record<TabId, string> = {
  explorar: 'Toca cada estructura del diagrama para estudiarla',
  tarjetas: 'Memoriza con tarjetas que se voltean',
  quiz: 'Simulador de práctica con explicación inmediata',
  banco: 'Las preguntas de estudio, una por una',
  practico: '',
  estadisticas: 'Tu tiempo de estudio y tu evolución',
}

type Daily = { date: string; count: number }

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export default function Home() {
  const [tab, setTab] = useState<TabId>('explorar')
  const [topicId, setTopicId] = useState<TopicId>('limbico')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [studiedIds, setStudiedIds] = useState<Set<string>>(new Set())
  const [hydrated, setHydrated] = useState(false)
  // pantalla de bienvenida (se salta si ya estudiaste hoy)
  const [showWelcome, setShowWelcome] = useState(false)
  const [daily, setDaily] = useState<Daily>({ date: '', count: 0 })
  const [lastTab, setLastTab] = useState<TabId | null>(null)
  // gamificación (se carga tras hidratar para evitar mismatch)
  const [xp, setXp] = useState(0)
  const [streak, setStreak] = useState(0)
  const [unlockedCount, setUnlockedCount] = useState(0)
  const [achOpen, setAchOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const studiedRef = useRef<Set<string>>(new Set())
  // pestaña activa para las estadísticas de uso (ref: los listeners no se re-suscriben)
  const tabRef = useRef<TabId>('explorar')

  /** cuántas estructuras estudió hoy (localStorage, seguro en SSR) */
  const dailyCount = () => {
    try {
      const raw = localStorage.getItem(DAILY_KEY)
      if (!raw) return 0
      const d = JSON.parse(raw) as Daily
      return d.date === today() ? d.count : 0
    } catch {
      return 0
    }
  }

  // Cargar progreso + gamificación guardados
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = new Set(JSON.parse(raw) as string[])
          studiedRef.current = parsed
          setStudiedIds(parsed)
        }
      } catch {
        // ignore
      }
      try {
        const rawDaily = localStorage.getItem(DAILY_KEY)
        if (rawDaily) {
          const d = JSON.parse(rawDaily) as Daily
          if (d.date === today()) setDaily(d)
        }
      } catch {
        // ignore
      }
      try {
        const lt = localStorage.getItem(LAST_KEY) as TabId | null
        if (lt && lt in VIEW_TITLES) setLastTab(lt)
      } catch {
        // ignore
      }
      setXp(getXp())
      setStreak(getStreak())
      setUnlockedCount(getUnlockedIds().length)
      setHydrated(true)
      // saluda solo si hoy aún no estudiaste nada
      setShowWelcome(dailyCount() === 0)
    }
    queueMicrotask(load)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const bumpDaily = useCallback(() => {
    setDaily((d) => {
      const next: Daily = d.date === today() ? { ...d, count: d.count + 1 } : { date: today(), count: 1 }
      try {
        localStorage.setItem(DAILY_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  // ── Estadísticas de uso: sesión + latidos + pestaña activa ──
  useEffect(() => {
    startSession()
    trackEvent('tab_view', { tab: 'explorar' })
    const beat = setInterval(() => {
      if (document.visibilityState === 'visible') recordHeartbeat(tabRef.current)
    }, 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') touchSession()
    }
    const onLeave = () => endSession(tabRef.current)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      clearInterval(beat)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('beforeunload', onLeave)
      endSession(tabRef.current)
    }
  }, [])

  const switchTab = useCallback((id: TabId) => {
    recordHeartbeat(tabRef.current) // cierra el tramo de la pestaña anterior
    tabRef.current = id
    setTab(id)
    setShowWelcome(false)
    try {
      localStorage.setItem(LAST_KEY, id)
    } catch {
      // ignore
    }
    trackEvent('tab_view', { tab: id }) // Google Analytics (si está activado)
  }, [])

  const markStudied = useCallback(
    (id: string) => {
      if (studiedRef.current.has(id)) return
      const next = new Set(studiedRef.current)
      next.add(id)
      studiedRef.current = next
      setStudiedIds(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
      } catch {
        // ignore
      }
      bumpDaily()
      // ── Gamificación: XP + racha + logros ──
      const res = recordStudy(next.size, TOTAL_ALL)
      setXp(res.xp)
      setStreak(res.streak)
      if (res.unlocked.length > 0) {
        setUnlockedCount((c) => c + res.unlocked.length)
        if (res.unlocked.some((a) => a.id === 'cerebro-completo')) confettiParty()
        else confettiBurst()
      }
      if (res.leveledUp) confettiParty()
    },
    [bumpDaily]
  )

  const handleStructureSelect = useCallback(
    (id: string | null) => {
      setSelectedId(id)
      if (id) markStudied(id)
    },
    [markStudied]
  )

  const handleShare = useCallback(async () => {
    const text = `${buildShareText(studiedRef.current.size, TOTAL_ALL)}\n${window.location.href}`
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'NeuroAtlas 🧠', text, url: window.location.href })
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
      }
      const res = recordShare()
      setXp(res.xp)
      setStreak(res.streak)
      setUnlockedCount((c) => c + res.unlocked.length)
    } catch {
      // usuario canceló el compartir
    }
  }, [])

  const pct = Math.round((studiedIds.size / TOTAL_ALL) * 100)
  const complete = studiedIds.size >= TOTAL_ALL
  const level = getLevelInfo(xp)
  const dailyPct = Math.min(100, Math.round((daily.count / DAILY_GOAL) * 100))
  const dailyDone = daily.count >= DAILY_GOAL

  return (
    <div className="relative flex min-h-screen flex-col text-foreground">
      {/* ═══ SIDEBAR DE ESCRITORIO (clara, fija) ═══ */}
      <AppSidebar
        tab={tab}
        onTabChange={switchTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        xp={xp}
        streak={streak}
        unlockedCount={unlockedCount}
        studied={studiedIds.size}
        total={TOTAL_ALL}
        onOpenAchievements={() => setAchOpen(true)}
        onShare={handleShare}
      />

      {/* ═══ DRAWER DE MÓVIL ═══ */}
      <SidebarDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        tab={tab}
        onTabChange={switchTab}
        xp={xp}
        streak={streak}
        unlockedCount={unlockedCount}
        studied={studiedIds.size}
        total={TOTAL_ALL}
        onOpenAchievements={() => setAchOpen(true)}
        onShare={handleShare}
      />

      {/* ═══ COLUMNA PRINCIPAL ═══ */}
      <div
        className={`relative z-10 flex min-h-screen flex-col transition-[padding] duration-300 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'
        }`}
      >
        {/* ── Topbar clara y compacta ── */}
        <header className="sticky top-0 z-20 border-b border-border bg-background/85 shadow-[0_1px_0_rgba(30,41,59,0.03)] backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            {/* hamburguesa (solo móvil) */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-soft transition-all hover:text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* logo compacto en móvil */}
            <div className="flex min-w-0 items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary shadow-soft">
                <Brain className="h-4.5 w-4.5 text-primary-foreground" />
              </div>
              <p className="truncate text-base font-extrabold tracking-tight text-foreground">NeuroAtlas</p>
            </div>

            {/* título de la vista actual (escritorio) */}
            <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <h1 className="truncate text-lg font-extrabold tracking-tight text-foreground">{VIEW_TITLES[tab]}</h1>
              {VIEW_SUBTITLES[tab] && (
                <>
                  <span className="h-1 w-1 rounded-full bg-border" aria-hidden />
                  <p className="hidden truncate text-sm text-muted-foreground xl:inline">{VIEW_SUBTITLES[tab]}</p>
                </>
              )}
            </div>

            {/* derecha: chips solo en móvil + interruptor de tema */}
            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden" aria-label={`Progreso: ${pct}% estudiado`}>
                <span
                  title={streak > 0 ? `Racha de estudio: ${streak} ${streak === 1 ? 'día' : 'días'} seguidos 🔥` : 'Estudia hoy para empezar tu racha 🔥'}
                  className="flex h-9 items-center gap-1 rounded-full bg-warning-soft px-2 text-xs font-bold text-warning-foreground"
                >
                  <Flame className="h-3.5 w-3.5" />
                  {streak}
                </span>
                <span
                  title={level.next ? `${level.current.name} · ${level.toNext} XP para ${level.next.name}` : `${level.current.name} · ¡nivel máximo!`}
                  className="flex h-9 items-center gap-1 rounded-full bg-lavender-soft px-2 text-xs font-bold text-lavender-foreground"
                >
                  <Zap className="h-3.5 w-3.5" /> Lv {level.index + 1}
                </span>
                <button
                  onClick={() => setAchOpen(true)}
                  aria-label={`Ver logros: ${unlockedCount} desbloqueados`}
                  title="Ver logros 🏆"
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-warning-foreground shadow-soft transition-all hover:border-warning/60 hover:bg-warning-soft"
                >
                  <Trophy className="h-4 w-4" />
                  {unlockedCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-warning px-1 text-[10px] font-extrabold text-white">
                      {unlockedCount}
                    </span>
                  )}
                </button>
              </div>
              <ThemeToggle className="h-9 w-9" />
            </div>
          </div>
        </header>

        {/* ═══ CONTENIDO ═══ */}
        <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pb-10 sm:pt-7">
          {/* ── Pantalla de bienvenida (calma + retención) ── */}
          {showWelcome && hydrated && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mb-6 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
              aria-label="Bienvenida"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-primary">Hola 👋 ¿listo para aprender hoy?</p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {complete ? '¡Ya completaste todo el atlas!' : 'Un paso al día mantiene tu cerebro en forma'}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    Llevas <strong className="font-bold text-foreground">{studiedIds.size} de {TOTAL_ALL}</strong> estructuras estudiadas
                    {streak > 0 && (
                      <>
                        {' '}y una racha de <strong className="font-bold text-foreground">{streak} {streak === 1 ? 'día' : 'días'}</strong>
                      </>
                    )}
                    . Sin prisa: a tu ritmo.
                  </p>

                  {/* botón grande Continuar donde quedaste */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => switchTab(lastTab ?? 'explorar')}
                      className="flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-primary px-6 text-base font-bold text-primary-foreground shadow-lift transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      Continuar donde quedaste
                      <span className="text-sm font-medium opacity-80">· {lastTab ? VIEW_TITLES[lastTab] : 'Explorar'}</span>
                    </button>
                    <button
                      onClick={() => switchTab('estadisticas')}
                      className="flex min-h-[52px] items-center gap-2 rounded-2xl border border-border bg-card px-5 text-sm font-bold text-foreground shadow-soft transition-all hover:bg-section"
                    >
                      <Compass className="h-4 w-4 text-primary" /> Ver mis estadísticas
                    </button>
                  </div>
                </div>

                {/* meta diaria */}
                <div className="w-full shrink-0 rounded-2xl border border-border bg-section p-5 sm:w-[260px]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Meta de hoy</p>
                    {dailyDone && <CheckCircle2 className="h-5 w-5 text-success" />}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">
                    {dailyDone ? '¡Meta cumplida! 🎉' : `${daily.count} de ${DAILY_GOAL} estructuras hoy`}
                  </p>
                  <div className="mt-3 h-3 overflow-hidden rounded-full border border-border/60 bg-muted">
                    <motion.div
                      className={`h-full rounded-full ${dailyDone ? 'bg-success' : 'bg-warning'}`}
                      animate={{ width: `${dailyPct}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <p className="mt-2 text-xs font-medium text-foreground/70">
                    {dailyDone ? 'Cada repaso extra fortalece tus recuerdos.' : 'Toca una estructura nueva para sumar.'}
                  </p>
                </div>
              </div>
            </motion.section>
          )}

          {tab === 'explorar' && (
            <ExploreView
              topicId={topicId}
              onTopicChange={(t) => {
                setTopicId(t)
                setSelectedId(null)
              }}
              selectedId={selectedId}
              onStructureSelect={handleStructureSelect}
              studiedIds={studiedIds}
            />
          )}
          {tab === 'tarjetas' && <FlashcardsView onStudied={markStudied} />}
          {tab === 'quiz' && <QuizView />}
          {tab === 'banco' && <QuestionBankView />}
          {tab === 'practico' && <UnitsView studiedIds={studiedIds} onStudied={markStudied} />}
          {tab === 'estadisticas' && <StatsView />}
        </main>

        {/* ═══ FOOTER ═══ */}
        <footer className="relative z-10 mt-auto hidden border-t border-border bg-section/60 lg:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <p className="text-sm text-muted-foreground">🧠 Estudia un poco cada día: tu hipocampo consolida los recuerdos mientras duermes.</p>
            <p className="text-sm font-semibold text-primary">NeuroAtlas v7.3.0 · Tu laboratorio de neuroanatomía</p>
          </div>
        </footer>
      </div>

      {/* ═══ NAV INFERIOR MÓVIL ═══ */}
      <MobileTabBar tab={tab} onTabChange={switchTab} />

      {/* ═══ DIÁLOGO DE LOGROS ═══ */}
      <AchievementsDialog open={achOpen} onOpenChange={setAchOpen} />
    </div>
  )
}
