'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Flame, Menu, Trophy, Zap } from 'lucide-react'
import { ExploreView } from '@/components/explore-view'
import { FlashcardsView } from '@/components/flashcards-view'
import { QuizView } from '@/components/quiz-view'
import { QuestionBankView } from '@/components/question-bank-view'
import { UnitsView } from '@/components/units-view'
import { StatsView } from '@/components/stats-view'
import { NeuralBackground } from '@/components/neural-background'
import { AchievementsDialog } from '@/components/achievements-dialog'
import { AppSidebar, MobileTabBar, SidebarDrawer, itemAccent, type TabId } from '@/components/app-sidebar'
import { TOTAL_STRUCTURES, type TopicId } from '@/lib/anatomy-data'
import { EXTRA_TOTAL_STRUCTURES } from '@/lib/neuro-extra-data'
import { buildShareText, getLevelInfo, getStreak, getUnlockedIds, getXp, recordShare, recordStudy } from '@/lib/gamification'
import { confettiBurst, confettiParty } from '@/lib/confetti'
import { endSession, recordHeartbeat, startSession, touchSession } from '@/lib/usage-stats'
import { trackEvent } from '@/lib/analytics'

const STORAGE_KEY = 'neuroatlas-studied'
const TOTAL_ALL = TOTAL_STRUCTURES + EXTRA_TOTAL_STRUCTURES

export default function Home() {
  const [tab, setTab] = useState<TabId>('explorar')
  const [topicId, setTopicId] = useState<TopicId>('limbico')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [studiedIds, setStudiedIds] = useState<Set<string>>(new Set())
  const [hydrated, setHydrated] = useState(false)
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
      setXp(getXp())
      setStreak(getStreak())
      setUnlockedCount(getUnlockedIds().length)
      setHydrated(true)
    }
    queueMicrotask(load)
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
    trackEvent('tab_view', { tab: id }) // Google Analytics (si está activado)
  }, [])

  const markStudied = useCallback((id: string) => {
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
    // ── Gamificación: XP + racha + logros (solo estructura nueva) ──
    const res = recordStudy(next.size, TOTAL_ALL)
    setXp(res.xp)
    setStreak(res.streak)
    if (res.unlocked.length > 0) {
      setUnlockedCount((c) => c + res.unlocked.length)
      if (res.unlocked.some((a) => a.id === 'cerebro-completo')) confettiParty()
      else confettiBurst()
    }
    if (res.leveledUp) confettiParty()
  }, [])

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
  const accent = itemAccent(tab)

  return (
    // el body aporta el fondo índigo + aurora; las neuronas animadas van detrás
    <div className="relative flex min-h-screen flex-col text-foreground">
      {/* ═══ FONDO NEURONAL ANIMADO ═══ */}
      <NeuralBackground />

      {/* ═══ SIDEBAR DE ESCRITORIO (fija a la izquierda) ═══ */}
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

      {/* ═══ COLUMNA PRINCIPAL (desplazada a la derecha de la sidebar en escritorio) ═══ */}
      <div
        className={`relative z-10 flex min-h-screen flex-col transition-[padding] duration-300 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'
        }`}
      >
        {/* ── Topbar compacta ── */}
        <header className="sticky top-0 z-20 border-b border-white/15 bg-[#141833]/85 shadow-[0_1px_0_rgba(0,0,0,0.25)] backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            {/* hamburguesa (solo móvil) */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all hover:border-fuchsia-400/50 hover:text-fuchsia-300 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* logo compacto en móvil (la sidebar ya lo tiene en escritorio) */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-amber-400 shadow-[0_0_16px_rgba(217,70,239,0.3)]">
                <Brain className="h-4.5 w-4.5 text-white" />
              </div>
              <p className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-amber-200 bg-clip-text text-base font-extrabold tracking-tight text-transparent">
                NeuroAtlas
              </p>
            </div>

            {/* título de la vista actual (escritorio) */}
            <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${accent}22`, color: accent }}>
                <Zap className="h-4 w-4" />
              </span>
              <h1 className="truncate text-lg font-extrabold tracking-tight text-white">{VIEW_TITLES[tab]}</h1>
              <span className="h-1 w-1 rounded-full bg-white/25" aria-hidden />
              <p className="hidden truncate text-xs text-muted-foreground xl:inline">{VIEW_SUBTITLES[tab]}</p>
            </div>

            {/* en escritorio el estado vive en el sidebar; en móvil, chips compactos */}
            <div className="ml-auto flex items-center gap-2 lg:hidden" aria-label={`Progreso: ${pct}% estudiado`}>
              <span
                title={streak > 0 ? `Racha de estudio: ${streak} ${streak === 1 ? 'día' : 'días'} seguidos 🔥` : 'Estudia hoy para empezar tu racha 🔥'}
                className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300"
              >
                <Flame className="h-3.5 w-3.5" />
                {streak}
              </span>
              <span
                title={level.next ? `${level.current.name} · ${level.toNext} XP para ${level.next.name}` : `${level.current.name} · ¡nivel máximo!`}
                className="flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-bold text-violet-300"
              >
                <Zap className="h-3.5 w-3.5" /> Lv {level.index + 1}
              </span>
              <button
                onClick={() => setAchOpen(true)}
                aria-label={`Ver logros: ${unlockedCount} desbloqueados`}
                title="Ver logros 🏆"
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-amber-300 transition-all hover:border-amber-400/50 hover:bg-amber-500/10"
              >
                <Trophy className="h-4 w-4" />
                {unlockedCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold text-black">
                    {unlockedCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* ═══ CONTENIDO ═══ */}
        <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pb-10 sm:pt-7">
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
        <footer className="relative z-10 mt-auto hidden border-t border-white/10 bg-[#141833]/60 lg:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <p className="text-sm text-muted-foreground">
              🧠 Estudia un poco cada día: tu hipocampo consolida los recuerdos mientras duermes.
            </p>
            <p className="text-sm font-semibold text-fuchsia-300/80">NeuroAtlas v7.1.0 · Tu laboratorio de neuroanatomía</p>
          </div>
        </footer>
      </div>

      {/* ═══ NAV INFERIOR MÓVIL (estilo app nativa) ═══ */}
      <MobileTabBar tab={tab} onTabChange={switchTab} />

      {/* ═══ DIÁLOGO DE LOGROS ═══ */}
      <AchievementsDialog open={achOpen} onOpenChange={setAchOpen} />
    </div>
  )
}

const VIEW_TITLES: Record<TabId, string> = {
  explorar: 'Explorar',
  tarjetas: 'Tarjetas',
  quiz: 'Quiz',
  banco: 'Banco de preguntas',
  practico: 'Práctico',
  estadisticas: 'Estadísticas',
}

const VIEW_SUBTITLES: Record<TabId, string> = {
  explorar: 'Toca cada estructura del diagrama para estudiarla',
  tarjetas: 'Memoriza con tarjetas que se voltean',
  quiz: 'Simulador de práctica con explicación inmediata',
  banco: 'Las preguntas de estudio, una por una',
  practico: 'Los temas de la parte práctica (Unidades 1 y 2)',
  estadisticas: 'Tu tiempo de estudio y tu evolución',
}
