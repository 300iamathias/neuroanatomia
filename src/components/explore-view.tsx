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
              {studied && <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-label="Ya estudiada" />}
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
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-primary">
                <Zap className="h-4 w-4" /> Función principal
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">{structure.func}</p>
            </section>

            <section aria-label="Características">
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-lavender-foreground">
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
              className="rounded-2xl border border-warning/35 bg-warning-soft p-4"
            >
              <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-warning-foreground">
                <Lightbulb className="h-4 w-4" /> Dato clave
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{structure.keyFact}</p>
              {structure.mnemonic && (
                <p className="mt-2 rounded-xl bg-card/70 px-3 py-2 text-sm font-medium text-warning-foreground">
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

  /** Tarjeta de tema del selector (la de pares agrupa I–XII con subselector) */
  const renderTopicCard = (t: (typeof TOPICS)[number]) => {
    const Icon = TOPIC_ICONS[t.icon] ?? Brain
    const active = t.id === topicId
    const isParesCard = t.id === 'pares16'
    const pares712 = getTopic('pares712')
    const studiedCount = t.structures.filter((s) => studiedIds.has(s.id)).length + (isParesCard ? pares712.structures.filter((s) => studiedIds.has(s.id)).length : 0)
    const totalCount = t.structures.length + (isParesCard ? pares712.structures.length : 0)
    const activePares = active || topicId === 'pares712'
    // paleta pastel por tema (v7.2: fondo pastel + icono en tono fuerte del mismo color)
    const tones =
      t.id === 'limbico'
        ? {
            border: 'border-topic-limbico-strong/40',
            bg: 'bg-topic-limbico',
            icon: 'bg-topic-limbico-strong',
            title: 'text-topic-limbico-strong',
            hover: 'hover:border-topic-limbico-strong/60',
          }
        : t.id === 'lobulos'
          ? {
              border: 'border-topic-lobulos-strong/40',
              bg: 'bg-topic-lobulos',
              icon: 'bg-topic-lobulos-strong',
              title: 'text-topic-lobulos-strong',
              hover: 'hover:border-topic-lobulos-strong/60',
            }
          : t.id === 'surcos'
            ? {
                border: 'border-topic-surcos-strong/40',
                bg: 'bg-topic-surcos',
                icon: 'bg-topic-surcos-strong',
                title: 'text-topic-surcos-strong',
                hover: 'hover:border-topic-surcos-strong/60',
              }
            : t.id === 'pares16'
              ? {
                  border: 'border-topic-pares-strong/40',
                  bg: 'bg-topic-pares',
                  icon: 'bg-topic-pares-strong',
                  title: 'text-topic-pares-strong',
                  hover: 'hover:border-topic-pares-strong/60',
                }
              : {
                  border: 'border-topic-medula-strong/40',
                  bg: 'bg-topic-medula',
                  icon: 'bg-topic-medula-strong',
                  title: 'text-topic-medula-strong',
                  hover: 'hover:border-topic-medula-strong/60',
                }
    const cardActive = isParesCard ? activePares : active
    return (
      <div key={t.id}>
        <button
          onClick={() => onTopicChange(t.id as TopicId)}
          aria-pressed={cardActive}
          className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left shadow-soft transition-all duration-200 ${
            cardActive
              ? `${tones.border} ${tones.bg} shadow-lift`
              : `border-border bg-card ${tones.hover} hover:bg-section`
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                cardActive
                  ? `${tones.icon} text-white`
                  : `${tones.bg} ${tones.title}` /* icono con tinte del tema también en reposo */
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className={`truncate text-sm font-bold sm:text-base ${cardActive ? tones.title : 'text-foreground'}`}>
                {isParesCard ? 'Pares craneales' : t.title}
              </p>
              <p className="truncate text-xs text-muted-foreground">{isParesCard ? 'Los 12 nervios · I–XII' : t.subtitle}</p>
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-card/80">
            <div
              className="h-full rounded-full bg-success transition-all duration-500"
              style={{ width: `${(studiedCount / totalCount) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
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
              className={topicId === 'pares16' ? 'bg-topic-pares-strong text-white hover:bg-topic-pares-strong/90' : 'min-h-[44px]'}
            >
              I–VI
            </Button>
            <Button
              size="sm"
              variant={topicId === 'pares712' ? 'default' : 'outline'}
              onClick={() => onTopicChange('pares712')}
              aria-pressed={topicId === 'pares712'}
              className={topicId === 'pares712' ? 'bg-topic-pares-strong text-white hover:bg-topic-pares-strong/90' : 'min-h-[44px]'}
            >
              VII–XII
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Selector de tema: 3 tarjetas arriba y las 2 de neuroanatomía nueva (pares + médula)
          parten la fila de abajo a mitades exactas — sin huecos muertos */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SELECTOR_TOPICS.slice(0, 3).map((t) => renderTopicCard(t))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{SELECTOR_TOPICS.slice(3).map((t) => renderTopicCard(t))}</div>
      </div>

      {/* Descripción del tema */}
      <p className="text-center text-sm text-muted-foreground">{topic.description}</p>

      {/* Diagrama + panel */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
        <Card className="overflow-hidden border-border bg-card shadow-soft lg:col-span-3">
          <CardContent className="p-3 sm:p-4">
            <DiagramForTopic key={topicId} topic={topicId} selectedId={selectedId} onSelect={onStructureSelect} />
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {structure ? (
            <Card className="border-border bg-card shadow-soft">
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
            <Card className="border-dashed border-border bg-card/60">
              <CardContent className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft">
                  <Target className="h-7 w-7 text-primary" />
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
        <div className="flex flex-wrap gap-2.5">
          {topic.structures.map((s) => {
            const active = s.id === selectedId
            const done = studiedIds.has(s.id)
            return (
              <button
                key={s.id}
                onClick={() => onStructureSelect(s.id)}
                aria-pressed={active}
                className={`group flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 text-[13px] font-semibold transition-all ${
                  active
                    ? 'border-primary bg-primary-soft text-accent-foreground shadow-lift'
                    : 'border-border bg-card text-foreground/80 shadow-soft hover:border-primary/40 hover:bg-section'
                }`}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full transition-transform group-hover:scale-125"
                  style={{ backgroundColor: s.color }}
                />
                <span className={done && !active ? 'text-muted-foreground' : ''}>{s.name}</span>
                {done && <CheckCircle2 className="h-4 w-4 text-success" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
