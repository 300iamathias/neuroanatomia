'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Library,
  ListChecks,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Target,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react'
import {
  BANK_QUESTIONS,
  BANK_TOPICS,
  BANK_TOTAL_QUESTIONS,
  getBankTopic,
  type BankQuestion,
  type BankTopicId,
} from '@/lib/question-bank-data'

// Colores por tema (clases estáticas para que Tailwind las detecte)
const TONES: Record<BankTopicId, string> = {
  general: 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300',
  medula: 'border-success/40 bg-success-soft text-success-foreground',
  vias: 'border-orange-500/40 bg-orange-500/15 text-orange-700 dark:text-orange-300',
  tronco: 'border-lavender/40 bg-lavender-soft text-lavender-foreground',
  meninges: 'border-topic-pares-strong/40 bg-topic-pares/40 text-topic-pares-strong',
  corteza: 'border-topic-limbico-strong/40 bg-topic-limbico/50 text-topic-limbico-strong',
  limbico: 'border-warning/40 bg-warning-soft text-warning-foreground',
}

const MASTERED_KEY = 'neuroatlas-bank-mastered'
const LETTERS = ['A', 'B', 'C', 'D']

/** Lo que hizo el usuario con una pregunta: índice de la opción elegida, o 'reveal' si solo miró la respuesta. */
type Attempt = number | 'reveal'

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// Texto de búsqueda por pregunta (pregunta + opciones + explicación), calculado una sola vez
const HAYSTACK = new Map<string, string>(
  BANK_QUESTIONS.map((q) => [q.id, norm([q.question, ...q.options, q.explanation].join(' '))])
)

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function describePool(pool: BankQuestion[]) {
  const topics = new Set(pool.map((q) => q.topic))
  if (topics.size === 1) return getBankTopic([...topics][0]).title
  if (topics.size === BANK_TOPICS.length) return 'todos los temas'
  return `${topics.size} temas`
}

// ═══════════════ TARJETA DE PREGUNTA (compartida por ambos modos) ═══════════════
function QuestionCard({
  q,
  attempt,
  mastered,
  onPick,
  onReveal,
  onRetry,
}: {
  q: BankQuestion
  attempt: Attempt | undefined
  mastered: boolean
  onPick: (i: number) => void
  /** Si no se pasa, la tarjeta no ofrece "ver respuesta" (modo práctica) */
  onReveal?: () => void
  onRetry?: () => void
}) {
  const answered = attempt !== undefined
  const wasRight = attempt !== undefined && attempt !== 'reveal' && attempt === q.correct

  let headline = `Respuesta correcta: la ${LETTERS[q.correct]}`
  if (attempt !== undefined && attempt !== 'reveal') {
    headline =
      attempt === q.correct ? '¡Correcto! 🎉' : `Casi… la respuesta correcta es la ${LETTERS[q.correct]}`
  }

  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-muted px-2 py-0.5 text-xs font-extrabold text-muted-foreground">
            #{q.number}
          </span>
          <Badge variant="outline" className={TONES[q.topic]}>
            {getBankTopic(q.topic).title}
          </Badge>
          {mastered && (
            <span className="ml-auto flex items-center gap-1 text-xs font-bold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Dominada
            </span>
          )}
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-foreground sm:text-lg">{q.question}</h3>

        <div className="mt-4 grid gap-2.5">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correct
            const isChosen = attempt === i
            let cls =
              'border-border bg-card hover:border-primary/50 hover:bg-primary-soft text-left'
            if (answered) {
              if (isCorrect) cls = 'border-success bg-success-soft text-left'
              else if (isChosen) cls = 'border-destructive bg-destructive-soft text-left'
              else cls = 'border-border bg-card/60 text-left opacity-60'
            }
            return (
              <button
                key={i}
                onClick={() => onPick(i)}
                disabled={answered}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all sm:text-[15px] ${cls}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground">
                  {LETTERS[i]}
                </span>
                <span className="flex-1 pt-1">{opt}</span>
                {answered && isCorrect && <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-success" />}
                {answered && isChosen && !isCorrect && <XCircle className="mt-1 h-5 w-5 shrink-0 text-destructive-foreground" />}
              </button>
            )
          })}
        </div>

        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            aria-live="polite"
            className="mt-4 rounded-xl border border-warning/35 bg-warning-soft p-3.5"
          >
            <p className="text-sm font-bold uppercase tracking-wide text-warning-foreground">{headline}</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/90">{q.explanation}</p>
          </motion.div>
        )}

        {(onReveal || onRetry) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {answered
                ? wasRight
                  ? 'Contestada correctamente: cuenta como dominada.'
                  : attempt === 'reveal'
                    ? 'Vista sin contestar: contesta bien para dominarla.'
                    : 'No cuenta como dominada: vuelve a intentarlo.'
                : mastered
                  ? 'Ya la dominaste. Puedes repetirla cuando quieras.'
                  : 'Elige una opción para comprobar tu respuesta.'}
            </p>
            {!answered && onReveal && (
              <Button variant="ghost" size="sm" onClick={onReveal} className="text-topic-pares-strong hover:bg-topic-pares/40 hover:text-topic-pares-strong">
                <Eye className="h-4 w-4" /> Ver respuesta
              </Button>
            )}
            {answered && onRetry && (
              <Button variant="ghost" size="sm" onClick={onRetry} className="text-muted-foreground hover:text-foreground">
                <RotateCcw className="h-4 w-4" /> Repetir
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ═══════════════ MODO 1 · REPASAR (lista con filtros) ═══════════════
function ReviewMode({
  questions,
  attempts,
  revealAll,
  mastered,
  onPick,
  onReveal,
  onRetry,
  onToggleRevealAll,
  onClearFilters,
  onlyPending,
  scopeTotal,
}: {
  questions: BankQuestion[]
  attempts: Record<string, Attempt>
  revealAll: boolean
  mastered: Set<string>
  onPick: (q: BankQuestion, i: number) => void
  onReveal: (q: BankQuestion) => void
  onRetry: (q: BankQuestion) => void
  onToggleRevealAll: () => void
  onClearFilters: () => void
  onlyPending: boolean
  /** preguntas que coinciden con tema/búsqueda/filtro de falladas, sin contar las dominadas */
  scopeTotal: number
}) {
  if (questions.length === 0) {
    // Con "solo pendientes" activo y preguntas en el alcance, una lista vacía significa que ya están todas dominadas
    const allDone = onlyPending && scopeTotal > 0
    const wholeBank = scopeTotal >= BANK_TOTAL_QUESTIONS
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-dashed border-border bg-card/60">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-topic-pares/40">
              {allDone ? <Trophy className="h-7 w-7 text-topic-pares-strong" /> : <Search className="h-7 w-7 text-topic-pares-strong" />}
            </div>
            <p className="text-base font-semibold text-foreground">
              {allDone ? (wholeBank ? '¡Banco completo! 🎉' : '¡Grupo dominado! 🎉') : 'No hay preguntas con estos filtros'}
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {allDone
                ? 'Ya respondiste correctamente todas las preguntas de este grupo. Quitar el filtro las vuelve a mostrar.'
                : 'Prueba con otra palabra, cambia de tema o quita el filtro de pendientes.'}
            </p>
            <Button variant="outline" onClick={onClearFilters}>
              Quitar filtros
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  // En modo "solo pendientes" las dominadas en esta sesión siguen visibles (para leer su explicación)
  const sessionDone = onlyPending ? questions.filter((q) => mastered.has(q.id)).length : 0
  const pendingCount = questions.length - sessionDone

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          {onlyPending ? (
            <>
              Mostrando <span className="font-bold text-foreground">{pendingCount}</span> pendiente
              {pendingCount === 1 ? '' : 's'} de {BANK_TOTAL_QUESTIONS}
              {sessionDone > 0 && (
                <>
                  {' '}
                  · <span className="font-bold text-success">{sessionDone}</span> dominada
                  {sessionDone === 1 ? '' : 's'} en esta sesión
                </>
              )}
            </>
          ) : (
            <>
              Mostrando <span className="font-bold text-foreground">{questions.length}</span> de{' '}
              {BANK_TOTAL_QUESTIONS} preguntas
            </>
          )}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleRevealAll}
          aria-pressed={revealAll}
          className="text-muted-foreground hover:text-foreground"
        >
          {revealAll ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {revealAll ? 'Ocultar respuestas' : 'Mostrar todas las respuestas'}
        </Button>
      </div>

      {questions.map((q, i) => (
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: Math.min(i * 0.015, 0.25) }}
        >
          <QuestionCard
            q={q}
            attempt={revealAll && attempts[q.id] === undefined ? 'reveal' : attempts[q.id]}
            mastered={mastered.has(q.id)}
            onPick={(idx) => onPick(q, idx)}
            onReveal={() => onReveal(q)}
            onRetry={() => onRetry(q)}
          />
        </motion.div>
      ))}
    </div>
  )
}

// ═══════════════ MODO 2 · PRACTICAR (una por una) ═══════════════
type PractPhase = 'setup' | 'run' | 'resultado'

function PracticeMode({
  pool,
  mastered,
  onMastered,
  onReviewFailed,
}: {
  pool: BankQuestion[]
  mastered: Set<string>
  onMastered: (id: string) => void
  onReviewFailed: (ids: string[]) => void
}) {
  const [phase, setPhase] = useState<PractPhase>('setup')
  const [random, setRandom] = useState(true)
  const [queue, setQueue] = useState<BankQuestion[]>([])
  const [current, setCurrent] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [answers, setAnswers] = useState<number[]>([]) // respuesta elegida por pregunta

  const score = answers.filter((a, i) => a === queue[i]?.correct).length
  const failed = queue.filter((_, i) => answers[i] !== queue[i]?.correct)
  const pct = queue.length > 0 ? Math.round((score / queue.length) * 100) : 0
  const rootRef = useRef<HTMLDivElement>(null)

  // Al cambiar de pregunta o llegar al resultado, lleva la tarjeta al principio (justo bajo la cabecera
  // fija): si no, en móvil la nueva pregunta queda escondida arriba tras pulsar "Siguiente pregunta"
  useEffect(() => {
    if (phase === 'setup') return
    const el = rootRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const offset = (document.querySelector('header')?.getBoundingClientRect().height ?? 0) + 12
    if (r.top >= offset && r.bottom <= window.innerHeight - 8) return // ya se ve entera
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: r.top + window.scrollY - offset, behavior: reduce ? 'auto' : 'smooth' })
  }, [phase, current])

  const start = () => {
    if (pool.length === 0) return
    setQueue(random ? shuffle(pool) : pool)
    setAnswers([])
    setCurrent(0)
    setChosen(null)
    setPhase('run')
  }

  const pick = (i: number) => {
    if (chosen !== null) return
    setChosen(i)
    setAnswers((prev) => {
      const next = [...prev]
      next[current] = i
      return next
    })
    if (i === queue[current]?.correct) onMastered(queue[current].id)
  }

  const next = () => {
    if (current + 1 >= queue.length) {
      setPhase('resultado')
    } else {
      setCurrent((c) => c + 1)
      setChosen(null)
    }
  }

  const gradeMessage = (p: number) => {
    if (p === 100) return { text: '¡Impecable! Dominaste este bloque por completo. 🌟', color: 'text-success' }
    if (p >= 90) return { text: '¡Excelente! Solo quedan unas pocas por repasar. 💪', color: 'text-success' }
    if (p >= 70) return { text: '¡Muy bien! Repasa las que fallaste y quedas listo. 💪', color: 'text-warning-foreground' }
    if (p >= 50) return { text: 'Vas bien, pero dale otra vuelta al banco antes de seguir. 📖', color: 'text-warning-foreground' }
    return { text: 'Tranquilo: vuelve al modo Repasar y lee las explicaciones. 🧠', color: 'text-destructive-foreground' }
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-2xl space-y-4">
      {/* ─── CONFIGURACIÓN ─── */}
      {phase === 'setup' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-border bg-card">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-topic-pares/40">
                <Target className="h-9 w-9 text-topic-pares-strong" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-foreground sm:text-2xl">Práctica del banco</h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  {pool.length === 0
                    ? 'No hay preguntas con el filtro actual. Cambia el tema, la búsqueda o quita el filtro de pendientes.'
                    : `${pool.length} ${pool.length === 1 ? 'pregunta' : 'preguntas'} de ${describePool(pool)}, una por una y con la explicación justo después de responder.`}
                </p>
              </div>
              {pool.length > 0 && (
                <>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      onClick={() => setRandom(true)}
                      aria-pressed={random}
                      className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-[13px] ${
                        random
                          ? 'border-topic-pares-strong/50 bg-topic-pares/40 text-topic-pares-strong'
                          : 'border-border bg-card text-foreground/80 hover:border-topic-pares-strong/40'
                      }`}
                    >
                      <Shuffle className="h-3.5 w-3.5" /> En orden aleatorio
                    </button>
                    <button
                      onClick={() => setRandom(false)}
                      aria-pressed={!random}
                      className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-[13px] ${
                        !random
                          ? 'border-topic-pares-strong/50 bg-topic-pares/40 text-topic-pares-strong'
                          : 'border-border bg-card text-foreground/80 hover:border-topic-pares-strong/40'
                      }`}
                    >
                      <ListChecks className="h-3.5 w-3.5" /> En orden del banco
                    </button>
                  </div>
                  <Button onClick={start} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Play className="h-5 w-5" /> Empezar práctica ({pool.length})
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Las que aciertes quedan marcadas como dominadas y se guardan en este navegador.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ─── EN CURSO ─── */}
      {phase === 'run' && queue.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Progress value={((current + 1) / queue.length) * 100} className="h-2.5 flex-1" />
            <span className="shrink-0 text-sm font-semibold text-muted-foreground">
              {current + 1}/{queue.length}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={queue[current].id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.22 }}
            >
              <QuestionCard
                q={queue[current]}
                attempt={chosen ?? undefined}
                mastered={mastered.has(queue[current].id)}
                onPick={pick}
              />
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="sm" onClick={() => setPhase('setup')}>
              Salir
            </Button>
            <Button onClick={next} disabled={chosen === null} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {current + 1 >= queue.length ? 'Ver resultado' : 'Siguiente pregunta'}
            </Button>
          </div>
        </div>
      )}

      {/* ─── RESULTADO ─── */}
      {phase === 'resultado' && queue.length > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="border-border bg-card">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-topic-pares/40">
                <Trophy className="h-10 w-10 text-topic-pares-strong" />
              </div>
              <div>
                <p className="text-5xl font-extrabold text-foreground">
                  {score}
                  <span className="text-2xl text-muted-foreground">/{queue.length}</span>
                </p>
                <p className={`mt-2 text-base font-semibold ${gradeMessage(pct).color}`}>{gradeMessage(pct).text}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {pct}% de acierto · {describePool(queue)}
                </p>
              </div>

              {/* revisión de las falladas */}
              {failed.length > 0 && (
                <div className="w-full max-w-xl space-y-2 text-left">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    <XCircle className="h-4 w-4 text-destructive-foreground" />{' '}
                    {failed.length} {failed.length === 1 ? 'pregunta para repasar' : 'preguntas para repasar'}
                  </p>
                  {failed.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => onReviewFailed([q.id])}
                      className="flex w-full items-start gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left transition-all hover:border-rose-400/50 hover:bg-destructive-soft"
                    >
                      <span className="mt-0.5 rounded-lg bg-destructive-soft px-2 py-0.5 text-xs font-extrabold text-destructive-foreground">
                        #{q.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-snug text-foreground">{q.question}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          Tema: {getBankTopic(q.topic).title} · Respuesta correcta: la {LETTERS[q.correct]}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={start} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <RotateCcw className="h-4 w-4" /> Intentar de nuevo
                </Button>
                {failed.length > 0 && (
                  <Button variant="outline" onClick={() => onReviewFailed(failed.map((q) => q.id))}>
                    <BookOpen className="h-4 w-4" /> Repasar las {failed.length} falladas
                  </Button>
                )}
                <Button variant="outline" onClick={() => setPhase('setup')}>
                  Cambiar de filtro
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}

// ═══════════════ VISTA PRINCIPAL (pestaña) ═══════════════
export function QuestionBankView() {
  const [mode, setMode] = useState<'repasar' | 'practicar'>('repasar')
  const [topic, setTopic] = useState<BankTopicId | 'todos'>('todos')
  const [query, setQuery] = useState('')
  const [onlyPending, setOnlyPending] = useState(false)
  const [revealAll, setRevealAll] = useState(false)
  const [reviewIds, setReviewIds] = useState<string[] | null>(null)
  const [mastered, setMastered] = useState<Set<string>>(new Set())
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({})
  const masteredRef = useRef<Set<string>>(new Set())
  const chipsRef = useRef<HTMLDivElement>(null)
  const activeChipRef = useRef<HTMLButtonElement>(null)

  // Cargar progreso guardado (tras hidratar para evitar mismatch; mismo patrón que page.tsx)
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(MASTERED_KEY)
        if (!raw) return
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) return
        const valid = new Set(parsed.filter((id): id is string => typeof id === 'string' && HAYSTACK.has(id)))
        masteredRef.current = valid
        setMastered(valid)
      } catch {
        // ignore
      }
    })
  }, [])

  // En móvil los temas forman una fila con scroll: al cambiar de tema, centra el chip activo
  useEffect(() => {
    const scroller = chipsRef.current
    const chip = activeChipRef.current
    if (!scroller || !chip || scroller.scrollWidth <= scroller.clientWidth) return
    const left = chip.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft
    scroller.scrollTo({ left: Math.max(0, left - (scroller.clientWidth - chip.offsetWidth) / 2), behavior: 'smooth' })
  }, [topic])

  const markMastered = useCallback((id: string) => {
    if (masteredRef.current.has(id)) return
    const next = new Set(masteredRef.current)
    next.add(id)
    masteredRef.current = next
    setMastered(next)
    try {
      localStorage.setItem(MASTERED_KEY, JSON.stringify([...next]))
    } catch {
      // ignore
    }
  }, [])

  const resetMastered = () => {
    if (
      !window.confirm(
        '¿Borrar el progreso del banco? Las preguntas marcadas como dominadas volverán a estar pendientes.'
      )
    )
      return
    masteredRef.current = new Set()
    setMastered(new Set())
    setAttempts({})
    try {
      localStorage.removeItem(MASTERED_KEY)
    } catch {
      // ignore
    }
  }

  const reviewSet = useMemo(() => new Set(reviewIds ?? []), [reviewIds])

  // base = tema + búsqueda + filtro "falladas"; filtered = base sin las dominadas (si aplica) → lo que usa la práctica
  // visible = lo que se lista en Repasar (una pregunta recién dominada sigue visible hasta que el usuario la repita)
  const { base, filtered, visible } = useMemo(() => {
    const needle = norm(query)
    const match = BANK_QUESTIONS.filter((q) => {
      if (topic !== 'todos' && q.topic !== topic) return false
      if (reviewIds && !reviewSet.has(q.id)) return false
      if (needle && !(HAYSTACK.get(q.id) ?? '').includes(needle)) return false
      return true
    })
    const pending = match.filter((q) => !mastered.has(q.id))
    return {
      base: match,
      filtered: onlyPending ? pending : match,
      visible: onlyPending ? match.filter((q) => !mastered.has(q.id) || attempts[q.id] !== undefined) : match,
    }
  }, [topic, query, reviewIds, reviewSet, onlyPending, mastered, attempts])

  const topicStats = useMemo(
    () =>
      BANK_TOPICS.map((t) => {
        const total = BANK_QUESTIONS.filter((q) => q.topic === t.id).length
        return { ...t, total, done: BANK_QUESTIONS.filter((q) => q.topic === t.id && mastered.has(q.id)).length }
      }),
    [mastered]
  )

  const clearFilters = () => {
    setTopic('todos')
    setQuery('')
    setOnlyPending(false)
    setReviewIds(null)
  }

  const handleReviewFailed = (ids: string[]) => {
    setReviewIds(ids)
    setOnlyPending(false) // garantiza que las falladas se vean aunque alguna ya estuviera dominada
    setRevealAll(false)
    setMode('repasar')
  }

  const pendingInScope = base.filter((q) => !mastered.has(q.id)).length
  const pct = Math.round((mastered.size / BANK_TOTAL_QUESTIONS) * 100)
  const allDone = mastered.size >= BANK_TOTAL_QUESTIONS

  return (
    <div className="space-y-5">
      {/* banner de presentación */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/10 via-fuchsia-500/10 to-violet-500/10 p-4 sm:p-5">
        {/* En móvil todo va en columna y el conmutador queda bajo el título (ocupa menos alto);
            desde sm es una rejilla: texto a la izquierda y conmutador a la derecha, centrado */}
        <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:gap-y-1">
          <h2 className="order-1 flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl">
            <Library className="h-6 w-6 shrink-0 text-topic-pares-strong" />
            Banco de preguntas
          </h2>

          <div className="order-2 flex gap-2 sm:order-none sm:col-start-2 sm:row-span-2 sm:row-start-1">
            <button
              onClick={() => setMode('repasar')}
              aria-pressed={mode === 'repasar'}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all sm:flex-none ${
                mode === 'repasar'
                  ? 'border-topic-pares-strong/50 bg-cyan-500/20 text-topic-pares-strong shadow-soft'
                  : 'border-border bg-section text-muted-foreground hover:text-foreground'
              }`}
            >
              <BookOpen className="h-4 w-4" /> Repasar
            </button>
            <button
              onClick={() => setMode('practicar')}
              aria-pressed={mode === 'practicar'}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all sm:flex-none ${
                mode === 'practicar'
                  ? 'border-fuchsia-400/70 bg-fuchsia-500/20 text-accent-foreground shadow-soft'
                  : 'border-border bg-section text-muted-foreground hover:text-foreground'
              }`}
            >
              <Target className="h-4 w-4" /> Practicar
            </button>
          </div>

          <div className="order-3 min-w-0 sm:order-none sm:col-start-1 sm:row-start-2">
            <p className="max-w-2xl text-sm text-muted-foreground">
              {/* en móvil, versión corta para no empujar las preguntas hacia abajo */}
              <span className="sm:hidden">
                {BANK_TOTAL_QUESTIONS} preguntas con respuesta correcta y explicación. Tu avance se guarda en este navegador.
              </span>
              <span className="hidden sm:inline">
                {BANK_TOTAL_QUESTIONS} preguntas de opción múltiple con su respuesta correcta y explicación. Repásalas por tema,
                búscalas por palabra clave o ponte a prueba: tu avance se guarda en este navegador.
              </span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full bg-topic-pares/40 px-2.5 py-1 text-topic-pares-strong">{BANK_TOTAL_QUESTIONS} preguntas</span>
              <span className="hidden rounded-full bg-primary-soft px-2.5 py-1 text-primary sm:inline">
                {BANK_TOPICS.length} temas
              </span>
              <span className="hidden rounded-full bg-violet-500/15 px-2.5 py-1 text-lavender-foreground sm:inline">Con explicación</span>
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-success-foreground">
                {allDone ? '¡Banco completo! 🎉' : `${mastered.size} dominadas`}
              </span>
            </div>

            {/* progreso de dominio */}
            <div className="mt-3 max-w-xl">
              <div className="mb-1 flex justify-between text-[11px] font-medium text-muted-foreground">
                <span>Preguntas dominadas</span>
                <span>
                  {mastered.size}/{BANK_TOTAL_QUESTIONS}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-section">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* buscador + filtros (aplican a ambos modos) */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar palabra clave (ej.: médula)…"
              aria-label="Buscar en el banco de preguntas"
              className="bg-section pl-9 text-foreground placeholder:text-muted-foreground/70 focus-visible:border-cyan-400/60 focus-visible:ring-cyan-400/20"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setOnlyPending((v) => !v)}
              aria-pressed={onlyPending}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:py-1.5 sm:text-[13px] ${
                onlyPending
                  ? 'border-emerald-400/70 bg-success-soft text-emerald-200'
                  : 'border-border bg-card text-foreground/80 hover:border-emerald-400/40'
              }`}
            >
              <Target className="h-3.5 w-3.5" /> Solo pendientes{pendingInScope > 0 ? ` (${pendingInScope})` : ''}
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetMastered}
              disabled={mastered.size === 0}
              className="text-muted-foreground hover:text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" /> Borrar progreso
            </Button>
          </div>
        </div>

        {/* Temas: en móvil una sola fila deslizable (para no empujar las preguntas hacia abajo);
            desde sm se reparten en varias líneas */}
        <div
          ref={chipsRef}
          className="nice-scrollbar -mx-3 -my-1 flex gap-2 overflow-x-auto px-3 py-1 sm:mx-0 sm:my-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0"
        >
          <button
            ref={topic === 'todos' ? activeChipRef : undefined}
            onClick={() => setTopic('todos')}
            aria-pressed={topic === 'todos'}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:py-1.5 sm:text-[13px] ${
              topic === 'todos'
                ? 'border-topic-pares-strong/50 bg-topic-pares/40 text-topic-pares-strong shadow-soft'
                : 'border-border bg-card text-foreground/80 hover:border-topic-pares-strong/40 hover:bg-card'
            }`}
          >
            Todos · {BANK_TOTAL_QUESTIONS}
          </button>
          {topicStats.map((t) => {
            const active = topic === t.id
            return (
              <button
                key={t.id}
                ref={active ? activeChipRef : undefined}
                onClick={() => setTopic(t.id)}
                aria-pressed={active}
                title={t.subtitle}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:py-1.5 sm:text-[13px] ${
                  active
                    ? 'border-topic-pares-strong/50 bg-topic-pares/40 text-topic-pares-strong shadow-soft'
                    : 'border-border bg-card text-foreground/80 hover:border-topic-pares-strong/40 hover:bg-card'
                }`}
              >
                {t.title} · {t.total}
                {t.done > 0 && (
                  <span className={t.done === t.total ? 'text-success' : 'text-muted-foreground/70'}>
                    {' '}
                    ✓ {t.done}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {reviewIds && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-destructive-soft px-3.5 py-2">
            <p className="text-sm font-semibold text-destructive-foreground">
              <XCircle className="mr-1.5 inline h-4 w-4 text-destructive-foreground" />
              Mostrando solo {reviewIds.length} {reviewIds.length === 1 ? 'pregunta fallada' : 'preguntas falladas'}
            </p>
            <Button variant="ghost" size="sm" onClick={() => setReviewIds(null)} className="text-destructive-foreground hover:bg-destructive-soft hover:text-destructive-foreground">
              Quitar filtro
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {mode === 'repasar' ? (
          <motion.div key="repasar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            <ReviewMode
              questions={visible}
              attempts={attempts}
              revealAll={revealAll}
              mastered={mastered}
              onPick={(q, i) => {
                setAttempts((prev) => ({ ...prev, [q.id]: i }))
                if (i === q.correct) markMastered(q.id)
              }}
              onReveal={(q) => setAttempts((prev) => ({ ...prev, [q.id]: 'reveal' }))}
              onRetry={(q) => setAttempts((prev) => {
                const next = { ...prev }
                delete next[q.id]
                return next
              })}
              onToggleRevealAll={() => setRevealAll((v) => !v)}
              onClearFilters={clearFilters}
              onlyPending={onlyPending}
              scopeTotal={base.length}
            />
          </motion.div>
        ) : (
          <motion.div key="practicar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            <PracticeMode pool={filtered} mastered={mastered} onMastered={markMastered} onReviewFailed={handleReviewFailed} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
