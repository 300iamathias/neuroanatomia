'use client'

import { useState, type ReactNode } from 'react'

// ════════════════════════════════════════════════════════════
//  Diagramas SVG interactivos nuevos (v4.1)
//  - CranialNervesDiagram  → base del encéfalo (para pares I–VI y VII–XII,
//                            con prop `range` para resaltar los del tema)
//  - SpinalCordDiagram     → médula espinal: morfología + corte transversal
// ════════════════════════════════════════════════════════════

export interface DiagramProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

interface RegionProps {
  id: string
  name: string
  active: boolean
  onSelect: (id: string) => void
  children: ReactNode
}

/** Región interactiva genérica (click + teclado + hover) */
function Region({ id, name, active, onSelect, children }: RegionProps) {
  const [hover, setHover] = useState(false)
  const glow = active || hover
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={name}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(id)
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="cursor-pointer outline-none transition-[filter] duration-150 focus-visible:ring-2"
      style={{ filter: glow ? 'brightness(1.18) drop-shadow(0 0 7px rgba(255,255,255,0.5))' : undefined }}
    >
      <title>{name}</title>
      {children}
    </g>
  )
}

/** Fondo decorativo con gradiente sutil */
function Backdrop() {
  return (
    <defs>
      <radialGradient id="neuroGradNew" cx="50%" cy="35%" r="85%">
        <stop offset="0%" stopColor="#2b2f5c" />
        <stop offset="100%" stopColor="#1a1d40" />
      </radialGradient>
    </defs>
  )
}

/** Pin numerado que marca la salida de un par craneal */
function NervePin({
  n,
  x,
  y,
  color,
  active,
}: {
  n: number | string
  x: number
  y: number
  color: string
  active: boolean
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={active ? 17 : 13} fill={active ? '#ffffff' : color} stroke="#0c0e22" strokeWidth="2.5" />
      <text
        x={x}
        y={y + 5}
        fontSize="15"
        fontWeight={800}
        fill={active ? '#141833' : '#ffffff'}
        textAnchor="middle"
        pointerEvents="none"
      >
        {n}
      </text>
    </g>
  )
}

/* ══════════════ DIAGRAMA · PARES CRANEALES (base del encéfalo) ══════════════ */

const NERVE_PINS: Record<string, { n: string; x: number; y: number }> = {
  'pc1-olfatorio': { n: 'I', x: 100, y: 118 },
  'pc2-optico': { n: 'II', x: 222, y: 158 },
  'pc3-oculomotor': { n: 'III', x: 338, y: 246 },
  'pc4-troclear': { n: 'IV', x: 408, y: 226 },
  'pc5-trigemino': { n: 'V', x: 472, y: 300 },
  'pc6-abducens': { n: 'VI', x: 386, y: 342 },
  'pc7-facial': { n: 'VII', x: 464, y: 356 },
  'pc8-vestibulococlear': { n: 'VIII', x: 540, y: 374 },
  'pc9-glosofaringeo': { n: 'IX', x: 444, y: 408 },
  'pc10-vago': { n: 'X', x: 492, y: 430 },
  'pc11-accesorio': { n: 'XI', x: 570, y: 456 },
  'pc12-hipogloso': { n: 'XII', x: 414, y: 456 },
}

/** Colores por par (los pares tienen colores propios en los datos; aquí una copia) */
const NERVE_COLORS: Record<string, string> = {
  'pc1-olfatorio': '#8b5cf6',
  'pc2-optico': '#f43f5e',
  'pc3-oculomotor': '#10b981',
  'pc4-troclear': '#f97316',
  'pc5-trigemino': '#f59e0b',
  'pc6-abducens': '#06b6d4',
  'pc7-facial': '#d946ef',
  'pc8-vestibulococlear': '#14b8a6',
  'pc9-glosofaringeo': '#84cc16',
  'pc10-vago': '#3b82f6',
  'pc11-accesorio': '#a855f7',
  'pc12-hipogloso': '#ec4899',
}

export function CranialNervesDiagram({ selectedId, onSelect, range }: DiagramProps & { range: '1-6' | '7-12' }) {
  const is = (id: string) => selectedId === id
  const shown = Object.entries(NERVE_PINS).filter(([id]) =>
    range === '1-6' ? id.match(/^pc[1-6]-/) : id.match(/^pc(?:7|8|9|10|11|12)-/)
  )

  return (
    <svg viewBox="0 0 760 560" className="h-auto w-full select-none" role="img" aria-label="Vista de la base del encéfalo con los pares craneales">
      <Backdrop />
      <rect x="0" y="0" width="760" height="560" rx="18" fill="url(#neuroGradNew)" />

      {/* ── Lóbulos frontales (arriba, cara inferior): masas laterales ── */}
      <ellipse cx="190" cy="140" rx="118" ry="86" transform="rotate(-12 190 140)" fill="#8d8294" stroke="#a99fb0" strokeWidth="2.5" />
      <ellipse cx="560" cy="146" rx="108" ry="80" transform="rotate(10 560 146)" fill="#8d8294" stroke="#a99fb0" strokeWidth="2.5" />
      {/* surcos decorativos de la corteza orbitaria */}
      <g fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="2">
        <path d="M120,120 C150,104 180,100 208,108" />
        <path d="M126,158 C158,146 188,144 214,152" />
        <path d="M506,124 C534,110 566,108 594,118" />
        <path d="M512,162 C540,150 570,148 596,156" />
      </g>

      {/* ── Tracto olfatorio hacia el bulbo (I) ── */}
      <path d="M128,132 C160,150 196,168 228,184" fill="none" stroke="#8b5cf6" strokeWidth="5" strokeOpacity="0.55" strokeLinecap="round" />

      {/* ── Quiasma óptico y cintillas (II) ── */}
      <path d="M256,204 C288,216 308,236 320,258" fill="none" stroke="#f43f5e" strokeWidth="5" strokeOpacity="0.55" strokeLinecap="round" />
      <path d="M256,204 C222,220 202,244 194,266" fill="none" stroke="#f43f5e" strokeWidth="5" strokeOpacity="0.55" strokeLinecap="round" />
      <ellipse cx="256" cy="204" rx="34" ry="18" fill="#3d2333" stroke="#f43f5e" strokeWidth="2.5" />

      {/* ── Mesencéfalo (los colículos, forma de corazón) ── */}
      <path
        d="M330,236 C362,228 398,232 414,252 C424,268 418,288 398,294 C378,300 352,298 338,286 C326,274 322,252 330,236 Z"
        fill="#c9976b"
        stroke="#e0b183"
        strokeWidth="2.5"
      />

      {/* ── Protuberancia (puente): banda ancha horizontal ── */}
      <ellipse cx="470" cy="362" rx="112" ry="50" transform="rotate(14 470 362)" fill="#d4a979" stroke="#e8c391" strokeWidth="2.5" />
      {/* líneas transversales del puente (fibras transversales) */}
      <g fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="2.5">
        <path d="M372,334 C410,326 502,330 548,356" />
        <path d="M368,350 C412,342 506,346 552,372" />
        <path d="M376,318 C416,308 494,314 538,338" />
      </g>

      {/* ── Bulbo raquídeo (médula oblonga): cono hacia abajo-izquierda ── */}
      <path
        d="M420,394 C446,398 486,412 512,430 C530,442 546,456 556,470 C546,480 534,482 524,477 C502,464 468,446 436,436 C416,430 408,410 420,394 Z"
        fill="#b08a66"
        stroke="#cfa87e"
        strokeWidth="2.5"
      />
      {/* pirámides del bulbo */}
      <path d="M452,428 C472,440 494,456 510,470" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="3" />
      <path d="M440,414 C462,426 486,442 504,458" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />

      {/* ── Cerebelo (abajo-derecha, parcial) ── */}
      <ellipse cx="628" cy="428" rx="104" ry="64" transform="rotate(-16 628 428)" fill="#6b6070" stroke="#8d8294" strokeWidth="2.5" />
      <g fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="2.5">
        <path d="M552,428 C582,412 618,406 652,414 C674,420 690,430 694,438" />
        <path d="M558,448 C588,434 622,428 658,436 C680,442 692,450 696,456" />
        <path d="M570,466 C600,454 630,450 658,458" />
      </g>

      {/* ── Pines interactivos de los pares (solo los del tema) ── */}
      {shown.map(([id, pin]) => (
        <Region key={id} id={id} name={`Par craneal ${pin.n}`} active={is(id)} onSelect={onSelect}>
          <NervePin n={pin.n} x={pin.x} y={pin.y} color={NERVE_COLORS[id]} active={is(id)} />
        </Region>
      ))}

      {/* ── Referencias anatómicas ── */}
      <g pointerEvents="none">
        <text x="190" y="52" fontSize="14" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Lóbulos frontales
        </text>
        <text x="350" y="290" fontSize="13" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Mesencéfalo
        </text>
        <text x="400" y="404" fontSize="13" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Protuberancia
        </text>
        <text x="452" y="500" fontSize="13" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Bulbo
        </text>
        <text x="650" y="498" fontSize="13" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Cerebelo
        </text>
      </g>
    </svg>
  )
}

/* ══════════════ DIAGRAMA · MÉDULA ESPINAL ══════════════ */

export function SpinalCordDiagram({ selectedId, onSelect }: DiagramProps) {
  const is = (id: string) => selectedId === id

  return (
    <svg viewBox="0 0 760 560" className="h-auto w-full select-none" role="img" aria-label="Médula espinal: morfología y corte transversal">
      <Backdrop />
      <rect x="0" y="0" width="760" height="560" rx="18" fill="url(#neuroGradNew)" />

      {/* ════ ZONA IZQUIERDA: médula en vista anterior (morfología) ════ */}

      {/* canal vertebral sugerido (arco detrás) */}
      <path d="M60,60 C130,50 196,54 250,70 L250,470 C196,486 130,490 60,480 Z" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="5 5" />

      {/* intumescencia cervical */}
      <Region id="med-intumescencias" name="Intumescencias y cono medular" active={is('med-intumescencias')} onSelect={onSelect}>
        <path
          d="M128,86 C142,96 150,116 148,140 C146,158 138,170 130,176 L104,170 C98,150 100,116 108,94 C112,86 120,82 128,86 Z"
          fill={is('med-intumescencias') ? '#ffffff' : '#14b8a6'}
          stroke="#0f766e"
          strokeWidth="2.5"
        />
        {/* cuerpo de la médula */}
        <path
          d="M106,176 C116,220 118,300 114,352 C112,380 114,404 122,424 L138,420 C132,398 132,372 134,344 C138,296 136,220 130,178 Z"
          fill={is('med-intumescencias') ? '#ffffff' : '#2dd4bf'}
          stroke="#0f766e"
          strokeWidth="2.5"
          opacity="0.9"
        />
        {/* intumescencia lumbar + cono */}
        <path
          d="M122,424 C118,456 122,482 134,500 C142,510 148,520 150,530 L164,524 C160,512 154,500 148,488 C140,472 136,452 138,430 Z"
          fill={is('med-intumescencias') ? '#ffffff' : '#14b8a6'}
          stroke="#0f766e"
          strokeWidth="2.5"
        />
        {/* filum terminal */}
        <path d="M150,530 C156,540 162,546 170,552" fill="none" stroke={is('med-intumescencias') ? '#ffffff' : '#f3e9d8'} strokeWidth="3.5" strokeLinecap="round" />
        {/* cauda equina sugerida */}
        <g stroke="rgba(243,233,216,0.6)" strokeWidth="2" fill="none">
          <path d="M136,470 C150,492 168,516 186,540" />
          <path d="M132,478 C140,504 150,528 160,550" />
          <path d="M144,462 C162,484 184,510 202,536" />
        </g>
      </Region>

      {/* raíces nerviosas saliendo (nervio espinal) */}
      <Region id="med-nervios-espinales" name="Nervio espinal y raíces" active={is('med-nervios-espinales')} onSelect={onSelect}>
        <g stroke={is('med-nervios-espinales') ? '#ffffff' : '#f97316'} strokeWidth="2.6" fill="none" strokeLinecap="round">
          <path d="M110,120 L80,112" />
          <path d="M134,120 L164,112" />
          <path d="M104,190 L74,184" />
          <path d="M136,190 L166,184" />
          <path d="M110,260 L80,254" />
          <path d="M132,260 L162,254" />
          <path d="M112,330 L82,324" />
          <path d="M134,330 L164,324" />
        </g>
        {is('med-nervios-espinales') && (
          <g fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.9">
            <path d="M104,190 L74,184" />
            <path d="M136,190 L166,184" />
          </g>
        )}
      </Region>

      {/* etiquetas de la vista morfológica */}
      <g pointerEvents="none">
        <text x="120" y="70" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.8)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Intumescencia cervical
        </text>
        <text x="196" y="462" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.8)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Cono medular
        </text>
        <text x="212" y="534" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.7)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Cauda equina
        </text>
        <text x="58" y="240" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.7)" textAnchor="start" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Raíces
        </text>
      </g>

      {/* ════ ZONA DERECHA: corte transversal ════ */}

      {/* sustancia blanca (periferia, forma ovalada grande) */}
      <Region id="med-sustancia-blanca" name="Sustancia blanca" active={is('med-sustancia-blanca')} onSelect={onSelect}>
        <ellipse cx="540" cy="240" rx="168" ry="130" fill={is('med-sustancia-blanca') ? '#e2f0ff' : '#9db7d8'} stroke="#5f7ba3" strokeWidth="3" />
      </Region>

      {/* sustancia gris (mariposa central) */}
      <Region id="med-sustancia-gris" name="Sustancia gris" active={is('med-sustancia-gris')} onSelect={onSelect}>
        <path
          d="M540,240
             C516,214 496,196 480,192
             C462,188 450,178 444,162
             C438,146 442,132 456,128
             C470,124 484,132 490,146
             C496,162 510,178 524,190
             C534,198 538,214 540,240
             C542,214 546,198 556,190
             C570,178 584,162 590,146
             C596,132 610,124 624,128
             C638,132 642,146 636,162
             C630,178 618,188 600,192
             C584,196 564,214 540,240
             C556,254 570,264 584,268
             C604,274 618,286 622,302
             C626,318 618,332 604,332
             C590,332 580,320 576,306
             C572,292 560,280 548,272
             C544,268 542,258 540,240
             C538,258 536,268 532,272
             C520,280 508,292 504,306
             C500,320 490,332 476,332
             C462,332 454,318 458,302
             C462,286 476,274 496,268
             C510,264 524,254 540,240 Z"
          fill={is('med-sustancia-gris') ? '#ffffff' : '#c9a0dc'}
          stroke="#7a4b8f"
          strokeWidth="2.5"
        />
      </Region>

      {/* conducto central */}
      <circle cx="540" cy="240" r="7" fill="#5eead4" stroke="#0f766e" strokeWidth="2" />
      {/* fisura mediana anterior (arriba) y surco medio posterior (abajo) */}
      <path d="M540,110 L540,168" stroke="#e2f0ff" strokeWidth="7" strokeLinecap="round" />
      <path d="M540,312 L540,368" stroke="#7a4b8f" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 3" />

      {/* vías ascendentes (lateral-derecha del corte, puntos de colores) */}
      <Region id="med-vias-asc" name="Vías ascendentes (sensitivas)" active={is('med-vias-asc')} onSelect={onSelect}>
        <g>
          <path d="M540,240 C560,238 582,240 600,248 C616,256 626,268 630,282" fill="none" stroke={is('med-vias-asc') ? '#ffffff' : '#84cc16'} strokeWidth="9" strokeOpacity="0.85" strokeLinecap="round" />
          <path d="M540,240 C556,250 568,264 574,280" fill="none" stroke={is('med-vias-asc') ? '#ffffff' : '#a3e635'} strokeWidth="6" strokeOpacity="0.7" strokeLinecap="round" />
        </g>
      </Region>

      {/* vías descendentes (lateral-izquierda) */}
      <Region id="med-vias-desc" name="Vías descendentes (motoras)" active={is('med-vias-desc')} onSelect={onSelect}>
        <g>
          <path d="M540,240 C520,238 498,240 480,248 C464,256 454,268 450,282" fill="none" stroke={is('med-vias-desc') ? '#ffffff' : '#3b82f6'} strokeWidth="9" strokeOpacity="0.85" strokeLinecap="round" />
          <path d="M540,240 C524,250 512,264 506,280" fill="none" stroke={is('med-vias-desc') ? '#ffffff' : '#60a5fa'} strokeWidth="6" strokeOpacity="0.7" strokeLinecap="round" />
        </g>
      </Region>

      {/* surcos/fisuras como región */}
      <Region id="med-surcos-fisuras" name="Surcos y fisuras de la superficie" active={is('med-surcos-fisuras')} onSelect={onSelect}>
        <g fill="none" stroke={is('med-surcos-fisuras') ? '#ffffff' : '#8b5cf6'} strokeWidth="3" strokeDasharray="4 4">
          <path d="M372,240 L424,240" />
          <path d="M656,240 L708,240" />
        </g>
        <circle cx="372" cy="240" r="6" fill={is('med-surcos-fisuras') ? '#ffffff' : '#8b5cf6'} />
        <circle cx="708" cy="240" r="6" fill={is('med-surcos-fisuras') ? '#ffffff' : '#8b5cf6'} />
      </Region>

      {/* etiquetas del corte */}
      <g pointerEvents="none">
        <text x="540" y="80" fontSize="13" fontWeight={700} fill="rgba(255,255,255,0.85)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Corte transversal
        </text>
        <text x="540" y="100" fontSize="11" fontWeight={600} fill="rgba(255,255,255,0.6)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          (vista superior)
        </text>
        <text x="662" y="300" fontSize="11" fontWeight={700} fill="#b5e06a" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Sensitivo ↑
        </text>
        <text x="424" y="300" fontSize="11" fontWeight={700} fill="#93c5fd" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Motor ↓
        </text>
        <text x="540" y="406" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.8)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          Sustancia gris (mariposa)
        </text>
        <text x="540" y="428" fontSize="12" fontWeight={700} fill="rgba(255,255,255,0.75)" textAnchor="middle" stroke="#141833" strokeWidth="3" style={{ paintOrder: 'stroke' }}>
          dentro de la blanca (funículos)
        </text>
      </g>

      {/* fila inferior: 3 mini-regiones de lesiones */}
      <g>
        <Region id="med-transccion" name="Transección completa" active={is('med-transccion')} onSelect={onSelect}>
          <rect x="86" y="512" width="176" height="38" rx="10" fill={is('med-transccion') ? '#ffffff' : '#ef4444'} opacity="0.92" />
          <text x="174" y="536" fontSize="12.5" fontWeight={700} fill={is('med-transccion') ? '#141833' : '#ffffff'} textAnchor="middle" pointerEvents="none">
            Transección completa
          </text>
        </Region>
        <Region id="med-hemiseccion" name="Hemisección (Brown-Séquard)" active={is('med-hemiseccion')} onSelect={onSelect}>
          <rect x="292" y="512" width="176" height="38" rx="10" fill={is('med-hemiseccion') ? '#ffffff' : '#a855f7'} opacity="0.92" />
          <text x="380" y="529" fontSize="12" fontWeight={700} fill={is('med-hemiseccion') ? '#141833' : '#ffffff'} textAnchor="middle" pointerEvents="none">
            Hemisección
          </text>
          <text x="380" y="543" fontSize="9.5" fontWeight={600} fill={is('med-hemiseccion') ? '#141833' : 'rgba(255,255,255,0.8)'} textAnchor="middle" pointerEvents="none">
            (Brown-Séquard)
          </text>
        </Region>
        <Region id="med-sindrome-central" name="Síndrome medular central" active={is('med-sindrome-central')} onSelect={onSelect}>
          <rect x="498" y="512" width="176" height="38" rx="10" fill={is('med-sindrome-central') ? '#ffffff' : '#eab308'} opacity="0.92" />
          <text x="586" y="536" fontSize="12.5" fontWeight={700} fill={is('med-sindrome-central') ? '#141833' : '#ffffff'} textAnchor="middle" pointerEvents="none">
            Síndrome central
          </text>
        </Region>
      </g>
    </svg>
  )
}
