'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, ChevronLeft, ChevronRight, Ear, Eye, HeartPulse, Activity, Lightbulb, Route, Sparkles, Target, Zap, Brain } from 'lucide-react'
import { TOPICS, getTopic, type Structure, type TopicId } from '@/lib/anatomy-data'
import { LimbicDiagram, LobesDiagram, SulciGyriDiagram } from '@/components/brain-diagrams'
import { CranialNervesDiagram, SpinalCordDiagram } from '@/components/new-diagrams'

const TOPIC_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse,
  Brain,
  Route,
  Eye,
  Ear,
  Activity,
}

function DiagramForTopic({
  topic,
  selectedId,
  onSelect,
}: {
  topic: TopicId
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  if (topic === 'limbico') return <LimbicDiagram selectedId={selectedId} onSelect={onSelect} />
  if (topic === 'lobulos') return <LobesDiagram selectedId={selectedId} onSelect={onSelect} />
  if (topic === 'pares16') return <CranialNervesDiagram selectedId={selectedId} onSelect={onSelect} range="1-6" />
  if (topic === 'pares712') return <CranialNervesDiagram selectedId={selectedId} onSelect={onSelect} range="7-12" />
  if (topic === 'medula') return <SpinalCordDiagram selectedId={selectedId} onSelect={onSelect} />
  return <SulciGyriDiagram selectedId={selectedId} onSelect={onSelect} />
}

/** Temas del selector: pares16/pares712 comparten UNA tarjeta con subselector */
const SELECTOR_TOPICS = TOPICS.filter((t) => t.id !== 'pares712')

function DetailPanel({
  structure,
  studied,
  onPrev,
  onNext,
  index,
  total,
}: {
  structure: Structure
  studied: boolean
  onPrev: () => void
  onNext: () => void
  index: number
  total: number
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={structure.id}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22 }}
        className="flex h-full flex-col"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold leading-tight text-foreground sm:text-2xl">{structure.name}</h3>
              {studied && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-label="Ya estudiada" />}
            </div>
            <p className="mt-0.5 text-xs italic text-muted-foreground sm:text-sm">{structure.latin}</p>
          </div>
          <Badge
            className="shrink-0 border-0 text-white"
            style={{ backgroundColor: structure.color }}
          >
            {structure.category}
          </Badge>
        </div>

        <div className="nice-scrollbar mt-3 max-h-[46vh] flex-1 overflow-y-auto pr-2 lg:max-h-[52vh]">
          <div className="space-y-4 pb-2">
            <section aria-label="Función principal">
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-amber-500">
                <Zap className="h-4 w-4" /> Función principal
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">{structure.func}</p>
            </section>

            <section aria-label="Características">
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-fuchsia-500">
                <Sparkles className="h-4 w-4" /> Características
              </h4>
              <ul className="mt-1.5 space-y-1.5">
                {structure.characteristics.map((c, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-foreground/85">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: structure.color }} />
                    {c}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-label="Dato clave"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5"
            >
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-amber-500">
                <Lightbulb className="h-4 w-4" /> Dato clave
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{structure.keyFact}</p>
              {structure.mnemonic && (
                <p className="mt-2 rounded-lg bg-amber-500/15 px-3 py-2 text-sm font-medium text-amber-200/95">
                  💡 {structure.mnemonic}
                </p>
              )}
            </section>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={onPrev} aria-label="Estructura anterior">
            <ChevronLeft className="h-4 w-4" /> Anterior
          </Button>
          <span className="text-xs font-medium text-muted-foreground">
            {index + 1} / {total}
          </span>
          <Button size="sm" onClick={onNext} aria-label="Estructura siguiente">
            Siguiente <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export function ExploreView({
  topicId,
  onTopicChange,
  selectedId,
  onStructureSelect,
  studiedIds,
}: {
  topicId: TopicId
  onTopicChange: (t: TopicId) => void
  selectedId: string | null
  onStructureSelect: (id: string | null) => void
  studiedIds: Set<string>
}) {
  const topic = getTopic(topicId)
  const structure = useMemo(
    () => topic.structures.find((s) => s.id === selectedId),
    [topic, selectedId]
  )
  const idx = structure ? topic.structures.findIndex((s) => s.id === structure.id) : -1

  const goPrev = () => {
    if (idx > 0) onStructureSelect(topic.structures[idx - 1].id)
    else onStructureSelect(topic.structures[topic.structures.length - 1].id)
  }
  const goNext = () => {
    if (idx < topic.structures.length - 1) onStructureSelect(topic.structures[idx + 1].id)
    else onStructureSelect(topic.structures[0].id)
  }

  return (
    <div className="space-y-5">
      {/* Selector de tema: cada tema con su color (fucsia=emociones, violeta=memoria, cian=precisión) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SELECTOR_TOPICS.map((t) => {
          const Icon = TOPIC_ICONS[t.icon] ?? Brain
          const active = t.id === topicId
          // La tarjeta única «Pares craneales» (pares16) agrupa I–VI y VII–XII
          const isParesCard = t.id === 'pares16'
          const pares712 = getTopic('pares712')
          const studiedCount = t.structures.filter((s) => studiedIds.has(s.id)).length + (isParesCard ? pares712.structures.filter((s) => studiedIds.has(s.id)).length : 0)
          const totalCount = t.structures.length + (isParesCard ? pares712.structures.length : 0)
          const activePares = active || topicId === 'pares712'
          // paleta por tema (clases estáticas para que Tailwind las detecte)
          const tones =
            t.id === 'limbico'
              ? {
                  border: 'border-fuchsia-500/70',
                  bg: 'bg-fuchsia-500/10',
                  glow: 'shadow-[0_0_24px_rgba(217,70,239,0.16)]',
                  icon: 'bg-fuchsia-500',
                  title: 'text-fuchsia-300',
                  bar: 'from-fuchsia-500 to-rose-400',
                  hover: 'hover:border-fuchsia-500/40',
                }
              : t.id === 'lobulos'
                ? {
                    border: 'border-violet-500/70',
                    bg: 'bg-violet-500/10',
                    glow: 'shadow-[0_0_24px_rgba(139,92,246,0.16)]',
                    icon: 'bg-violet-500',
                    title: 'text-violet-300',
                    bar: 'from-violet-500 to-indigo-400',
                    hover: 'hover:border-violet-500/40',
                  }
                : {
                    border: 'border-cyan-500/70',
                    bg: 'bg-cyan-500/10',
                    glow: 'shadow-[0_0_24px_rgba(34,211,238,0.16)]',
                    icon: 'bg-cyan-500',
                    title: 'text-cyan-300',
                    bar: 'from-cyan-500 to-sky-400',
                    hover: 'hover:border-cyan-500/40',
                  }
          const cardActive = isParesCard ? activePares : active
          return (
            <div key={t.id} className={isParesCard ? 'sm:col-span-1' : undefined}>
              <button
                onClick={() => onTopicChange(t.id as TopicId)}
                aria-pressed={cardActive}
                className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                  cardActive
                    ? `${tones.border} ${tones.bg} ${tones.glow}`
                    : `border-border bg-card/60 ${tones.hover} hover:bg-card`
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      cardActive ? `${tones.icon} text-white` : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-bold sm:text-base ${cardActive ? tones.title : 'text-foreground'}`}>
                      {isParesCard ? 'Pares craneales' : t.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {isParesCard ? 'Los 12 nervios · I–XII' : t.subtitle}
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${tones.bar} transition-all duration-500`}
                    style={{ width: `${(studiedCount / totalCount) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {studiedCount}/{totalCount} estudiadas
                </p>
              </button>

              {/* Subselector I–VI / VII–XII (solo en la tarjeta de pares craneales activa) */}
              {isParesCard && activePares && (
                <div className="mt-2 flex gap-2" role="group" aria-label="Rango de pares craneales">
                  <Button
                    size="sm"
                    variant={topicId === 'pares16' ? 'default' : 'outline'}
                    onClick={() => onTopicChange('pares16')}
                    aria-pressed={topicId === 'pares16'}
                    className={topicId === 'pares16' ? 'bg-cyan-600 text-white hover:bg-cyan-500' : ''}
                  >
                    I–VI
                  </Button>
                  <Button
                    size="sm"
                    variant={topicId === 'pares712' ? 'default' : 'outline'}
                    onClick={() => onTopicChange('pares712')}
                    aria-pressed={topicId === 'pares712'}
                    className={topicId === 'pares712' ? 'bg-cyan-600 text-white hover:bg-cyan-500' : ''}
                  >
                    VII–XII
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Descripción del tema */}
      <p className="text-center text-sm text-muted-foreground">{topic.description}</p>

      {/* Diagrama + panel */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
        <Card className="overflow-hidden border-border bg-card/70 lg:col-span-3">
          <CardContent className="p-3 sm:p-4">
            <DiagramForTopic key={topicId} topic={topicId} selectedId={selectedId} onSelect={onStructureSelect} />
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {structure ? (
            <Card className="border-border bg-card/70">
              <CardContent className="p-4 sm:p-5">
                <DetailPanel
                  structure={structure}
                  studied={studiedIds.has(structure.id)}
                  onPrev={goPrev}
                  onNext={goNext}
                  index={idx}
                  total={topic.structures.length}
                />
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed border-border bg-card/40">
              <CardContent className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-fuchsia-500/15">
                  <Target className="h-7 w-7 text-fuchsia-400" />
                </div>
                <p className="text-base font-semibold text-foreground">Toca una estructura del cerebro</p>
                <p className="max-w-[280px] text-sm text-muted-foreground">
                  Selecciona cualquier zona del diagrama (o una tarjeta de abajo) y aquí aparecerán su función,
                  características y el dato clave para tu práctica.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Lista de estructuras del tema */}
      <div>
        <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <Target className="h-4 w-4" /> Estructuras de {topic.title}
        </h3>
        <div className="flex flex-wrap gap-2">
          {topic.structures.map((s) => {
            const active = s.id === selectedId
            const done = studiedIds.has(s.id)
            return (
              <button
                key={s.id}
                onClick={() => onStructureSelect(s.id)}
                aria-pressed={active}
                className={`group flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all sm:text-[13px] ${
                  active
                    ? 'border-white/60 bg-white/10 text-white shadow-[0_0_14px_rgba(255,255,255,0.15)]'
                    : 'border-border bg-card/60 text-foreground/80 hover:border-white/30 hover:bg-card'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform group-hover:scale-125"
                  style={{ backgroundColor: s.color }}
                />
                <span className={done && !active ? 'line-through opacity-60' : ''}>{s.name}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
