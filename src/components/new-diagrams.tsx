'use client'

import { useState, type ReactNode } from 'react'

// ════════════════════════════════════════════════════════════
//  Diagramas SVG interactivos (v7 · rediseño profesional)
//  - CranialNervesDiagram  → base del encéfalo (vista inferior):
//                            corteza con gradientes y giros, cordones
//                            nerviosos reales, cerebelo con folias.
//  - SpinalCordDiagram     → médula espinal: morfología anterior
//                            (intumescencias, cono, cauda equina,
//                            saco dural, segmentos) + corte transversal.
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

/** Región interactiva genérica (clic + teclado + hover) */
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

/* ══════════════ DIAGRAMA · PARES CRANEALES (base del encéfalo) ══════════════ */

interface PinSpec {
  id: string
  numeral: string
  color: string
  x: number
  y: number
}

const PINS: PinSpec[] = [
  { id: 'pc1-olfatorio', numeral: 'I', color: '#8b5cf6', x: 322, y: 152 },
  { id: 'pc2-optico', numeral: 'II', color: '#f43f5e', x: 330, y: 208 },
  { id: 'pc3-oculomotor', numeral: 'III', color: '#10b981', x: 380, y: 276 },
  { id: 'pc4-troclear', numeral: 'IV', color: '#f97316', x: 318, y: 246 },
  { id: 'pc5-trigemino', numeral: 'V', color: '#f59e0b', x: 306, y: 332 },
  { id: 'pc6-abducens', numeral: 'VI', color: '#06b6d4', x: 368, y: 384 },
  { id: 'pc7-facial', numeral: 'VII', color: '#d946ef', x: 296, y: 372 },
  { id: 'pc8-vestibulococlear', numeral: 'VIII', color: '#14b8a6', x: 270, y: 396 },
  { id: 'pc9-glosofaringeo', numeral: 'IX', color: '#84cc16', x: 270, y: 436 },
  { id: 'pc10-vago', numeral: 'X', color: '#3b82f6', x: 256, y: 466 },
  { id: 'pc11-accesorio', numeral: 'XI', color: '#a855f7', x: 248, y: 498 },
  { id: 'pc12-hipogloso', numeral: 'XII', color: '#ec4899', x: 454, y: 410 },
]

const PIN_NAMES: Record<string, string> = {
  'pc1-olfatorio': 'Par craneal I (olfatorio)',
  'pc2-optico': 'Par craneal II (óptico)',
  'pc3-oculomotor': 'Par craneal III (oculomotor)',
  'pc4-troclear': 'Par craneal IV (troclear)',
  'pc5-trigemino': 'Par craneal V (trigémino)',
  'pc6-abducens': 'Par craneal VI (abducens)',
  'pc7-facial': 'Par craneal VII (facial)',
  'pc8-vestibulococlear': 'Par craneal VIII (vestibulococlear)',
  'pc9-glosofaringeo': 'Par craneal IX (glosofaríngeo)',
  'pc10-vago': 'Par craneal X (vago)',
  'pc11-accesorio': 'Par craneal XI (accesorio)',
  'pc12-hipogloso': 'Par craneal XII (hipogloso)',
}

const RANGE_1_6 = new Set(['pc1-olfatorio', 'pc2-optico', 'pc3-oculomotor', 'pc4-troclear', 'pc5-trigemino', 'pc6-abducens'])

/** Pin numerado: halo suave + círculo con el numeral romano (más pequeño si está atenuado) */
function Pin({ numeral, color, active, dimmed = false }: { numeral: string; color: string; active: boolean; dimmed?: boolean }) {
  const r = active ? 17 : dimmed ? 11 : 13
  return (
    <g>
      <circle r={dimmed ? 14 : 18} fill={color} opacity={0.18} />
      <circle r={r} fill={active ? '#ffffff' : color} stroke="#0c0e22" strokeWidth={2.5} />
      <text
        fill={active ? '#141833' : '#ffffff'}
        fontWeight={800}
        fontSize={dimmed ? 12 : 14}
        textAnchor="middle"
        dominantBaseline="central"
        pointerEvents="none"
      >
        {numeral}
      </text>
    </g>
  )
}

function PinAt({ spec, active, dimmed, onSelect }: { spec: PinSpec; active: boolean; dimmed: boolean; onSelect: (id: string) => void }) {
  const inner = (
    <g transform={`translate(${spec.x} ${spec.y})`}>
      <Pin numeral={spec.numeral} color={spec.color} active={active} dimmed={dimmed} />
    </g>
  )
  if (dimmed) {
    return (
      <g opacity={0.25} pointerEvents="none">
        {inner}
      </g>
    )
  }
  return (
    <Region id={spec.id} name={PIN_NAMES[spec.id]} active={active} onSelect={onSelect}>
      {inner}
    </Region>
  )
}

export function CranialNervesDiagram({ selectedId, onSelect, range }: DiagramProps & { range: '1-6' | '7-12' }) {
  const inRange = (id: string) => (range === '1-6' ? RANGE_1_6.has(id) : !RANGE_1_6.has(id))
  return (
    <svg viewBox="0 0 760 560" className="h-auto w-full select-none" role="img" aria-label="Base del encéfalo, vista inferior, con los doce pares craneales">
      <defs>
        <radialGradient id="bgGrad" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="var(--diagram-bg-top)" />
          <stop offset="100%" stopColor="var(--diagram-bg-bottom)" />
        </radialGradient>
        <linearGradient id="cortexFrontal" x1="0%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#e6d5c1" />
          <stop offset="55%" stopColor="#d9c6b2" />
          <stop offset="100%" stopColor="#b3a088" />
        </linearGradient>
        <linearGradient id="cortexTemporal" x1="0%" y1="10%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#dccaba" />
          <stop offset="100%" stopColor="#ab9780" />
        </linearGradient>
        <linearGradient id="pedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#93683f" />
          <stop offset="28%" stopColor="#ecbd8e" />
          <stop offset="72%" stopColor="#ecbd8e" />
          <stop offset="100%" stopColor="#93683f" />
        </linearGradient>
        <linearGradient id="ponsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9c6f42" />
          <stop offset="30%" stopColor="#eec59a" />
          <stop offset="70%" stopColor="#eec59a" />
          <stop offset="100%" stopColor="#9c6f42" />
        </linearGradient>
        <linearGradient id="medullaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8f6a3d" />
          <stop offset="30%" stopColor="#cfa87e" />
          <stop offset="70%" stopColor="#cfa87e" />
          <stop offset="100%" stopColor="#8f6a3d" />
        </linearGradient>
        <radialGradient id="cbGrad" cx="40%" cy="32%" r="80%">
          <stop offset="0%" stopColor="#ab9eb8" />
          <stop offset="60%" stopColor="#8a7f96" />
          <stop offset="100%" stopColor="#655b6e" />
        </radialGradient>
        <radialGradient id="cbGradR" cx="60%" cy="32%" r="80%">
          <stop offset="0%" stopColor="#ab9eb8" />
          <stop offset="60%" stopColor="#8a7f96" />
          <stop offset="100%" stopColor="#655b6e" />
        </radialGradient>
        <radialGradient id="vermisGrad" cx="50%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#b3a6c0" />
          <stop offset="60%" stopColor="#93879f" />
          <stop offset="100%" stopColor="#6a5f74" />
        </radialGradient>
        <radialGradient id="mamGrad" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f2e3c9" />
          <stop offset="100%" stopColor="#c3ab86" />
        </radialGradient>
        <radialGradient id="chiasmaGrad" cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#f9b8c4" />
          <stop offset="100%" stopColor="#c23047" />
        </radialGradient>
        <linearGradient id="olfGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#7c4fd0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={760} height={560} rx={18} fill="url(#bgGrad)" className="diagram-bg" />

      {/* fisura interhemisférica */}
      <path d="M 380 40 C 378 96, 378 152, 380 212 L 374 212 L 374 40 Z" fill="rgba(20,22,48,0.85)" />

      {/* ── Lóbulos frontales (orbitarios): masas cálidas con giros ── */}
      <path d="M 156 76 C 118 90, 94 126, 100 168 C 106 208, 146 234, 198 230 C 248 226, 278 198, 274 156 C 270 116, 238 90, 198 86 C 184 84, 168 72, 156 76 Z" fill="url(#cortexFrontal)" stroke="#8a7458" strokeWidth="1.5" />
      <path d="M 148 116 C 170 104, 210 102, 238 116 C 226 122, 200 124, 182 122" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 140 140 C 168 126, 216 124, 248 140 C 234 146, 204 148, 184 146" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 138 164 C 168 150, 218 148, 252 164 C 236 170, 204 172, 182 170" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 144 188 C 174 176, 220 174, 254 188 C 238 194, 206 196, 186 194" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 156 210 C 184 200, 224 198, 256 210 C 242 216, 214 218, 196 216" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 172 226 C 196 220, 226 220, 248 228" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="192" cy="116" rx="64" ry="20" fill="#ffffff" opacity="0.09" />
      <path d="M 604 76 C 642 90, 666 126, 660 168 C 654 208, 614 234, 562 230 C 512 226, 482 198, 486 156 C 490 116, 522 90, 562 86 C 576 84, 592 72, 604 76 Z" fill="url(#cortexFrontal)" stroke="#8a7458" strokeWidth="1.5" />
      <path d="M 612 116 C 590 104, 550 102, 522 116 C 534 122, 560 124, 578 122" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 620 140 C 592 126, 544 124, 512 140 C 526 146, 556 148, 576 146" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 622 164 C 592 150, 542 148, 508 164 C 524 170, 556 172, 578 170" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 616 188 C 586 176, 540 174, 506 188 C 522 194, 554 196, 574 194" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 604 210 C 576 200, 536 198, 504 210 C 518 216, 546 218, 564 216" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 588 226 C 564 220, 534 220, 512 228" fill="none" stroke="rgba(70,48,24,0.20)" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="568" cy="116" rx="64" ry="20" fill="#ffffff" opacity="0.09" />

      {/* ── Lóbulos temporales (laterales): compactos, con giros ── */}
      <path d="M 132 212 C 106 242, 100 292, 116 328 C 132 362, 174 374, 204 356 C 238 338, 276 316, 280 282 C 282 252, 254 226, 220 216 C 186 206, 152 204, 132 212 Z" fill="url(#cortexTemporal)" stroke="#8a7458" strokeWidth="1.5" />
      {/* cisura lateral (Silvio): separa corteza orbitaria del polo temporal */}
      <path d="M 118 228 C 160 240, 216 242, 264 226" fill="none" stroke="rgba(20,22,48,0.45)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 130 242 C 112 266, 108 300, 124 324" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 152 240 C 136 264, 134 298, 150 324" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 176 246 C 162 268, 162 298, 176 320" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 200 256 C 190 276, 190 298, 200 316" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 222 270 C 214 286, 214 302, 222 314" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="292" cy="298" rx="11" ry="16" fill="#c9b39a" stroke="#8a7458" strokeWidth="1" transform="rotate(24 292 298)" />
      <ellipse cx="138" cy="250" rx="24" ry="34" fill="#ffffff" opacity="0.07" transform="rotate(-20 138 250)" />
      <path d="M 628 212 C 654 242, 660 292, 644 328 C 628 362, 586 374, 556 356 C 522 338, 484 316, 480 282 C 478 252, 506 226, 540 216 C 574 206, 608 204, 628 212 Z" fill="url(#cortexTemporal)" stroke="#8a7458" strokeWidth="1.5" />
      {/* cisura lateral (Silvio), lado derecho */}
      <path d="M 642 228 C 600 240, 544 242, 496 226" fill="none" stroke="rgba(20,22,48,0.45)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 630 242 C 648 266, 652 300, 636 324" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 608 240 C 624 264, 626 298, 610 324" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 584 246 C 598 268, 598 298, 584 320" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 560 256 C 570 276, 570 298, 560 316" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 538 270 C 546 286, 546 302, 538 314" fill="none" stroke="rgba(70,48,24,0.18)" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="468" cy="298" rx="11" ry="16" fill="#c9b39a" stroke="#8a7458" strokeWidth="1" transform="rotate(-24 468 298)" />
      <ellipse cx="622" cy="250" rx="24" ry="34" fill="#ffffff" opacity="0.07" transform="rotate(20 622 250)" />

      {/* ── Cerebelo: hemisferios amplios con folias finas + vermis ── */}
      <path d="M 250 380 C 190 388, 142 424, 134 472 C 128 512, 162 540, 216 544 C 270 548, 318 528, 334 496 C 348 466, 344 428, 318 402 C 300 384, 272 378, 250 380 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 510 380 C 570 388, 618 424, 626 472 C 632 512, 598 540, 544 544 C 490 548, 442 528, 426 496 C 412 466, 416 428, 442 402 C 460 384, 488 378, 510 380 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 250 380 C 190 388, 142 424, 134 472 C 128 512, 162 540, 216 544 C 270 548, 318 528, 334 496 C 348 466, 344 428, 318 402 C 300 384, 272 378, 250 380 Z" fill="url(#cbGrad)" stroke="#574d61" strokeWidth="1.5" />
      <path d="M 510 380 C 570 388, 618 424, 626 472 C 632 512, 598 540, 544 544 C 490 548, 442 528, 426 496 C 412 466, 416 428, 442 402 C 460 384, 488 378, 510 380 Z" fill="url(#cbGradR)" stroke="#574d61" strokeWidth="1.5" />
      <g fill="none" stroke="rgba(0,0,0,0.30)" strokeWidth="1.4" strokeLinecap="round">
        <path d="M 184 420 C 216 407, 276 407, 316 422" />
        <path d="M 182 431 C 214 418, 274 418, 314 433" />
        <path d="M 180 442 C 212 429, 272 429, 312 444" />
        <path d="M 178 453 C 210 440, 270 440, 310 455" />
        <path d="M 176 464 C 208 451, 268 451, 308 466" />
        <path d="M 174 475 C 206 462, 266 462, 306 477" />
        <path d="M 172 486 C 204 473, 264 473, 304 488" />
        <path d="M 170 497 C 202 484, 262 484, 302 499" />
        <path d="M 168 508 C 200 495, 260 495, 300 510" />
        <path d="M 166 519 C 198 506, 258 506, 298 521" />
        <path d="M 164 530 C 196 517, 256 517, 296 532" />
        <path d="M 576 420 C 544 407, 484 407, 444 422" />
        <path d="M 578 431 C 546 418, 486 418, 446 433" />
        <path d="M 580 442 C 548 429, 488 429, 448 444" />
        <path d="M 582 453 C 550 440, 490 440, 450 455" />
        <path d="M 584 464 C 552 451, 492 451, 452 466" />
        <path d="M 586 475 C 554 462, 494 462, 454 477" />
        <path d="M 588 486 C 556 473, 496 473, 456 488" />
        <path d="M 590 497 C 558 484, 498 484, 458 499" />
        <path d="M 592 508 C 560 495, 500 495, 460 510" />
        <path d="M 594 519 C 562 506, 502 506, 462 521" />
        <path d="M 596 530 C 564 517, 504 517, 464 532" />
      </g>
      <path d="M 190 484 C 240 470, 320 466, 380 466 C 440 466, 520 470, 570 484" fill="none" stroke="rgba(40,32,50,0.35)" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="380" cy="412" rx="18" ry="10" fill="url(#vermisGrad)" stroke="#574d61" strokeWidth="1.2" />
      <ellipse cx="380" cy="428" rx="20" ry="11" fill="url(#vermisGrad)" stroke="#574d61" strokeWidth="1.2" />
      <ellipse cx="380" cy="445" rx="19" ry="11" fill="url(#vermisGrad)" stroke="#574d61" strokeWidth="1.2" />
      <ellipse cx="380" cy="461" rx="17" ry="10" fill="url(#vermisGrad)" stroke="#574d61" strokeWidth="1.2" />
      <ellipse cx="380" cy="475" rx="14" ry="8" fill="url(#vermisGrad)" stroke="#574d61" strokeWidth="1.2" />
      <g stroke="rgba(0,0,0,0.20)" strokeWidth="1.1">
        <line x1="365" y1="412" x2="395" y2="412" />
        <line x1="363" y1="428" x2="397" y2="428" />
        <line x1="364" y1="445" x2="396" y2="445" />
        <line x1="366" y1="461" x2="394" y2="461" />
        <line x1="369" y1="475" x2="391" y2="475" />
      </g>

      {/* ── Protuberancia (puente): fibras transversales y surco basilar ── */}
      <path d="M 372 292 C 340 296, 308 310, 294 334 C 282 352, 286 372, 302 384 C 324 398, 352 404, 380 404 C 408 404, 436 398, 458 384 C 474 372, 478 352, 466 334 C 450 310, 418 296, 388 292 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 372 292 C 340 296, 308 310, 294 334 C 282 352, 286 372, 302 384 C 324 398, 352 404, 380 404 C 408 404, 436 398, 458 384 C 474 372, 478 352, 466 334 C 450 310, 418 296, 388 292 Z" fill="url(#ponsGrad)" stroke="#8a6540" strokeWidth="1.2" />
      <g fill="none" stroke="rgba(92,56,26,0.30)" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 312 318 C 348 310, 416 310, 448 318" />
        <path d="M 302 332 C 344 322, 420 322, 458 332" />
        <path d="M 296 346 C 342 334, 422 334, 464 346" />
        <path d="M 300 360 C 344 348, 420 348, 460 360" />
        <path d="M 310 374 C 344 362, 414 362, 450 374" />
        <path d="M 328 386 C 352 376, 408 376, 432 386" />
      </g>
      <line x1="380" y1="298" x2="380" y2="396" stroke="rgba(92,56,26,0.35)" strokeWidth="2.5" strokeLinecap="round" />
      {/* surco bulboprotuberancial: separa el puente del bulbo */}
      <path d="M 344 398 C 358 393, 402 393, 416 398" fill="none" stroke="rgba(92,56,26,0.50)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 296 360 C 280 368, 266 380, 256 394" fill="none" stroke="#c99a6c" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
      <path d="M 464 360 C 480 368, 494 380, 504 394" fill="none" stroke="#c99a6c" strokeWidth="10" strokeLinecap="round" opacity="0.9" />

      {/* ── Bulbo raquídeo: cono con pirámides y olivas ── */}
      <path d="M 344 396 C 340 414, 342 436, 354 454 C 362 464, 370 472, 380 472 C 390 472, 398 464, 406 454 C 418 436, 420 414, 416 396 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 344 396 C 340 414, 342 436, 354 454 C 362 464, 370 472, 380 472 C 390 472, 398 464, 406 454 C 418 436, 420 414, 416 396 Z" fill="url(#medullaGrad)" stroke="#8a6540" strokeWidth="1.2" />
      <line x1="380" y1="402" x2="380" y2="462" stroke="rgba(92,56,26,0.40)" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="362" cy="428" rx="10" ry="14" fill="#c49a6d" stroke="#8a6540" strokeWidth="1" />
      <ellipse cx="398" cy="428" rx="10" ry="14" fill="#c49a6d" stroke="#8a6540" strokeWidth="1" />

      {/* ── Mesencéfalo: pedúnculos cerebrales + fosa interpeduncular ── */}
      <path d="M 332 222 C 322 244, 320 264, 332 286 C 344 300, 362 302, 372 292 L 372 230 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 428 222 C 438 244, 440 264, 428 286 C 416 300, 398 302, 388 292 L 388 230 Z" fill="#000" opacity="0.25" transform="translate(2,3)" />
      <path d="M 332 222 C 322 244, 320 264, 332 286 C 344 300, 362 302, 372 292 L 372 230 Z" fill="url(#pedGrad)" stroke="#8a6540" strokeWidth="1.2" />
      <path d="M 428 222 C 438 244, 440 264, 428 286 C 416 300, 398 302, 388 292 L 388 230 Z" fill="url(#pedGrad)" stroke="#8a6540" strokeWidth="1.2" />
      <path d="M 380 238 L 393 262 L 380 288 L 367 262 Z" fill="rgba(42,24,8,0.60)" />

      {/* ── Cordones nerviosos (cada par sale de su punto anatómico) ── */}
      <path d="M 326 206 C 346 212, 362 216, 374 222" fill="none" stroke="#f43f5e" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <path d="M 434 206 C 414 212, 398 216, 386 222" fill="none" stroke="#f43f5e" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <path d="M 380 212 L 396 224 L 380 238 L 364 224 Z" fill="url(#chiasmaGrad)" stroke="#9c2438" strokeWidth="1.5" />
      <path d="M 372 230 C 354 238, 344 250, 340 262" fill="none" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <path d="M 388 230 C 406 238, 416 250, 420 262" fill="none" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="368" cy="250" rx="8" ry="7" fill="url(#mamGrad)" stroke="#9a8260" strokeWidth="1" />
      <ellipse cx="392" cy="250" rx="8" ry="7" fill="url(#mamGrad)" stroke="#9a8260" strokeWidth="1" />
      <ellipse cx="330" cy="106" rx="7" ry="11" fill="url(#olfGrad)" stroke="#6d48b8" strokeWidth="1" opacity="0.9" />
      <ellipse cx="430" cy="106" rx="7" ry="11" fill="url(#olfGrad)" stroke="#6d48b8" strokeWidth="1" opacity="0.9" />
      <path d="M 322 152 C 324 138, 326 124, 330 114" fill="none" stroke="#8b5cf6" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <path d="M 438 150 C 436 138, 434 124, 430 114" fill="none" stroke="#8b5cf6" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <path d="M 373 276 C 366 264, 366 250, 376 240" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 387 276 C 394 264, 394 250, 384 240" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 318 246 C 306 252, 296 262, 290 274" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 442 250 C 454 258, 464 268, 470 280" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 306 332 C 284 326, 264 318, 248 306" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
      <path d="M 306 340 C 288 336, 272 330, 258 322" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      <path d="M 454 332 C 476 326, 496 318, 512 306" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
      <path d="M 454 340 C 472 336, 488 330, 502 322" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      <path d="M 368 384 C 365 392, 365 400, 367 408" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 392 384 C 395 392, 395 400, 393 408" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 296 372 C 284 376, 274 382, 266 390" fill="none" stroke="#d946ef" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 270 396 C 262 398, 254 402, 248 408" fill="none" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 464 364 C 476 370, 486 380, 494 394" fill="none" stroke="#d946ef" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 490 386 C 498 392, 506 401, 512 411" fill="none" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      {/* IX/X/XI: fila del surco postolivar (izq: cordón hasta el pin; der: espejo) */}
      <path d="M 352 414 C 326 418, 296 424, 276 432" fill="none" stroke="#84cc16" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 408 414 C 430 420, 448 430, 460 442" fill="none" stroke="#84cc16" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 352 440 C 324 448, 292 454, 262 462" fill="none" stroke="#3b82f6" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <path d="M 410 440 C 432 448, 450 458, 462 470" fill="none" stroke="#3b82f6" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <path d="M 350 464 C 322 474, 288 484, 254 494" fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 408 464 C 428 474, 444 486, 456 500" fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      {/* XII: surco preolivar (ventral, entre pirámide y oliva) */}
      <path d="M 404 432 C 424 426, 442 418, 452 412" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <path d="M 356 432 C 340 424, 324 416, 308 406" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" opacity="0.65" />

      {/* ── Pines interactivos (rango activo normal, inactivo atenuado) ── */}
      {PINS.map((spec) => (
        <PinAt key={spec.id} spec={spec} active={selectedId === spec.id} dimmed={!inRange(spec.id)} onSelect={onSelect} />
      ))}

      {/* ── Etiquetas anatómicas con línea guía ── */}
      <g pointerEvents="none" fontFamily="ui-sans-serif, system-ui, sans-serif">
        <line x1="380" y1="52" x2="380" y2="70" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="380" y="46" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Lóbulos frontales (orbitarios)</text>
        <line x1="92" y1="196" x2="126" y2="226" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="92" y="196" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Lóbulo temporal</text>
        <line x1="668" y1="196" x2="634" y2="226" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="668" y="196" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Lóbulo temporal</text>
        <line x1="512" y1="210" x2="398" y2="222" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="512" y="210" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Quiasma óptico</text>
        <line x1="534" y1="250" x2="444" y2="252" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="534" y="250" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Mesencéfalo</text>
        <line x1="544" y1="344" x2="484" y2="350" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="544" y="344" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Protuberancia</text>
        <line x1="380" y1="528" x2="380" y2="482" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="380" y="528" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Bulbo raquídeo</text>
        <line x1="152" y1="550" x2="196" y2="528" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="152" y="550" fill="#1e293b" fontWeight="700" fontSize="12" textAnchor="middle" stroke="var(--diag-label-halo)" strokeWidth="3" paintOrder="stroke">Cerebelo</text>
      </g>
    </svg>
  )
}

/* ══════════════ DIAGRAMA · MÉDULA ESPINAL ══════════════ */

// ---------- geometría calculada (curvas Bézier suavizadas) ----------
const CORD_PATH =
  'M 160.0 66.0 Q 164.0 78.0 165.0 84.0 Q 166.0 90.0 167.0 96.0 Q 168.0 102.0 168.1 108.0 Q 168.2 114.0 168.3 120.0 Q 168.4 126.0 168.3 132.0 Q 168.2 138.0 167.4 144.0 Q 166.6 150.0 166.2 156.0 Q 165.8 162.0 164.6 168.0 Q 163.5 174.0 163.0 180.0 Q 162.5 186.0 162.2 192.0 Q 162.0 198.0 161.8 204.0 Q 161.5 210.0 161.6 216.0 Q 161.6 222.0 161.8 228.0 Q 161.9 234.0 162.0 240.0 Q 162.1 246.0 163.0 252.0 Q 163.9 258.0 164.5 264.0 Q 165.0 270.0 165.7 276.0 Q 166.4 282.0 167.1 288.0 Q 167.9 294.0 167.8 300.0 Q 167.8 306.0 167.4 312.0 Q 167.1 318.0 166.7 324.0 Q 166.3 330.0 165.2 336.0 Q 164.0 342.0 163.4 348.0 Q 162.8 354.0 161.4 360.0 Q 159.9 366.0 159.2 372.0 Q 158.6 378.0 157.3 384.0 Q 156.0 390.0 155.3 396.0 Q 154.6 402.0 153.5 408.0 Q 152.5 414.0 151.9 418.0 L 151.2 422.0 M 148.8 422.0 Q 147.2 410.0 146.1 404.0 Q 145.0 398.0 144.1 392.0 Q 143.1 386.0 142.1 380.0 Q 141.0 374.0 140.1 368.0 Q 139.2 362.0 137.9 356.0 Q 136.6 350.0 135.9 344.0 Q 135.3 338.0 134.2 332.0 Q 133.1 326.0 132.9 320.0 Q 132.7 314.0 132.4 308.0 Q 132.1 302.0 132.3 296.0 Q 132.5 290.0 133.4 284.0 Q 134.2 278.0 134.6 272.0 Q 135.1 266.0 135.9 260.0 Q 136.8 254.0 137.4 248.0 Q 138.0 242.0 138.1 236.0 Q 138.2 230.0 138.3 224.0 Q 138.5 218.0 138.4 212.0 Q 138.4 206.0 138.1 200.0 Q 137.8 194.0 137.6 188.0 Q 137.5 182.0 136.6 176.0 Q 135.6 170.0 134.8 164.0 Q 134.0 158.0 133.4 152.0 Q 132.9 146.0 132.2 140.0 Q 131.5 134.0 131.6 128.0 Q 131.6 122.0 131.8 116.0 Q 131.9 110.0 132.1 104.0 Q 132.3 98.0 133.6 92.0 Q 135.0 86.0 136.0 80.0 Q 137.0 74.0 138.5 70.0 L 140.0 66.0 Z'

const DURA_PATH =
  'M 150.0 54.0 C 152.5 54.7 160.8 54.7 165.0 58.0 C 169.2 61.3 172.7 66.3 175.0 74.0 C 177.3 81.7 178.5 93.3 179.0 104.0 C 179.5 114.7 178.8 126.7 178.0 138.0 C 177.2 149.3 175.2 161.3 174.0 172.0 C 172.8 182.7 171.0 191.3 171.0 202.0 C 171.0 212.7 172.7 224.7 174.0 236.0 C 175.3 247.3 177.8 258.7 179.0 270.0 C 180.2 281.3 180.7 293.0 181.0 304.0 C 181.3 315.0 181.3 325.3 181.0 336.0 C 180.7 346.7 179.7 357.7 179.0 368.0 C 178.3 378.3 177.8 388.7 177.0 398.0 C 176.2 407.3 175.2 416.0 174.0 424.0 C 172.8 432.0 171.3 439.3 170.0 446.0 C 168.7 452.7 168.0 459.0 166.0 464.0 C 164.0 469.0 160.7 472.3 158.0 476.0 C 155.3 479.7 152.7 486.0 150.0 486.0 C 147.3 486.0 144.7 479.7 142.0 476.0 C 139.3 472.3 136.0 469.0 134.0 464.0 C 132.0 459.0 131.3 452.7 130.0 446.0 C 128.7 439.3 127.2 432.0 126.0 424.0 C 124.8 416.0 123.8 407.3 123.0 398.0 C 122.2 388.7 121.7 378.3 121.0 368.0 C 120.3 357.7 119.3 346.7 119.0 336.0 C 118.7 325.3 118.7 315.0 119.0 304.0 C 119.3 293.0 119.8 281.3 121.0 270.0 C 122.2 258.7 124.7 247.3 126.0 236.0 C 127.3 224.7 129.0 212.7 129.0 202.0 C 129.0 191.3 127.2 182.7 126.0 172.0 C 124.8 161.3 122.8 149.3 122.0 138.0 C 121.2 126.7 120.5 114.7 121.0 104.0 C 121.5 93.3 122.7 81.7 125.0 74.0 C 127.3 66.3 130.8 61.3 135.0 58.0 C 139.2 54.7 147.5 54.7 150.0 54.0 Z'

const BUTTERFLY_PATH =
  'M 0.0 -40.0 C 1.7 -40.0 3.5 -40.7 5.0 -42.0 C 6.5 -43.3 7.2 -45.3 9.0 -48.0 C 10.8 -50.7 13.5 -54.7 16.0 -58.0 C 18.5 -61.3 21.7 -64.8 24.0 -68.0 C 26.3 -71.2 28.5 -74.3 30.0 -77.0 C 31.5 -79.7 32.3 -82.0 33.0 -84.0 C 33.7 -86.0 34.3 -87.8 34.0 -89.0 C 33.7 -90.2 32.2 -91.2 31.0 -91.0 C 29.8 -90.8 28.5 -89.7 27.0 -88.0 C 25.5 -86.3 23.8 -83.8 22.0 -81.0 C 20.2 -78.2 17.8 -74.7 16.0 -71.0 C 14.2 -67.3 12.7 -62.7 11.0 -59.0 C 9.3 -55.3 7.2 -51.8 6.0 -49.0 C 4.8 -46.2 4.2 -44.5 4.0 -42.0 C 3.8 -39.5 4.5 -36.7 5.0 -34.0 C 5.5 -31.3 6.3 -28.0 7.0 -26.0 C 7.7 -24.0 8.3 -23.5 9.0 -22.0 C 9.7 -20.5 10.8 -18.5 11.0 -17.0 C 11.2 -15.5 10.0 -14.5 10.0 -13.0 C 10.0 -11.5 10.3 -9.8 11.0 -8.0 C 11.7 -6.2 12.8 -4.2 14.0 -2.0 C 15.2 0.2 16.8 2.3 18.0 5.0 C 19.2 7.7 20.2 10.8 21.0 14.0 C 21.8 17.2 22.7 21.0 23.0 24.0 C 23.3 27.0 23.5 29.5 23.0 32.0 C 22.5 34.5 21.2 37.2 20.0 39.0 C 18.8 40.8 17.5 42.8 16.0 43.0 C 14.5 43.2 12.3 42.2 11.0 40.0 C 9.7 37.8 9.0 33.7 8.0 30.0 C 7.0 26.3 6.0 21.8 5.0 18.0 C 4.0 14.2 2.8 11.2 2.0 7.0 C 1.2 2.8 0.7 -7.0 0.0 -7.0 C -0.7 -7.0 -1.2 2.8 -2.0 7.0 C -2.8 11.2 -4.0 14.2 -5.0 18.0 C -6.0 21.8 -7.0 26.3 -8.0 30.0 C -9.0 33.7 -9.7 37.8 -11.0 40.0 C -12.3 42.2 -14.5 43.2 -16.0 43.0 C -17.5 42.8 -18.8 40.8 -20.0 39.0 C -21.2 37.2 -22.5 34.5 -23.0 32.0 C -23.5 29.5 -23.3 27.0 -23.0 24.0 C -22.7 21.0 -21.8 17.2 -21.0 14.0 C -20.2 10.8 -19.2 7.7 -18.0 5.0 C -16.8 2.3 -15.2 0.2 -14.0 -2.0 C -12.8 -4.2 -11.7 -6.2 -11.0 -8.0 C -10.3 -9.8 -10.0 -11.5 -10.0 -13.0 C -10.0 -14.5 -11.2 -15.5 -11.0 -17.0 C -10.8 -18.5 -9.7 -20.5 -9.0 -22.0 C -8.3 -23.5 -7.7 -24.0 -7.0 -26.0 C -6.3 -28.0 -5.5 -31.3 -5.0 -34.0 C -4.5 -36.7 -3.8 -39.5 -4.0 -42.0 C -4.2 -44.5 -4.8 -46.2 -6.0 -49.0 C -7.2 -51.8 -9.3 -55.3 -11.0 -59.0 C -12.7 -62.7 -14.2 -67.3 -16.0 -71.0 C -17.8 -74.7 -20.2 -78.2 -22.0 -81.0 C -23.8 -83.8 -25.5 -86.3 -27.0 -88.0 C -28.5 -89.7 -29.8 -90.8 -31.0 -91.0 C -32.2 -91.2 -33.7 -90.2 -34.0 -89.0 C -34.3 -87.8 -33.7 -86.0 -33.0 -84.0 C -32.3 -82.0 -31.5 -79.7 -30.0 -77.0 C -28.5 -74.3 -26.3 -71.2 -24.0 -68.0 C -21.7 -64.8 -18.5 -61.3 -16.0 -58.0 C -13.5 -54.7 -10.8 -50.7 -9.0 -48.0 C -7.2 -45.3 -6.5 -43.3 -5.0 -42.0 C -3.5 -40.7 -1.7 -40.0 0.0 -40.0 Z'

const ASC_PATHS = [
  'M 535.6 165.8 C 544.0 166.1 569.7 164.7 585.7 167.3 C 601.8 170.0 618.2 175.2 631.9 181.9 C 645.6 188.7 658.5 197.8 668.1 207.7 C 677.7 217.6 686.0 235.7 689.6 241.3',
  'M 538.5 181.3 C 545.6 181.5 567.5 180.3 581.1 182.6 C 594.7 184.8 608.6 189.2 620.3 195.0 C 631.9 200.7 642.8 208.4 651.0 216.8 C 659.1 225.2 666.2 240.6 669.2 245.3',
]

const DESC_PATHS = [
  'M 421.0 285.5 C 423.3 290.5 428.3 306.2 434.8 315.3 C 441.4 324.5 450.4 333.3 460.5 340.5 C 470.6 347.7 482.7 354.0 495.3 358.6 C 507.9 363.2 529.3 366.3 536.1 367.8',
  'M 441.7 282.8 C 443.7 287.0 447.9 300.3 453.4 308.0 C 459.0 315.7 466.6 323.2 475.1 329.3 C 483.6 335.4 493.9 340.7 504.6 344.6 C 515.2 348.4 533.3 351.1 539.0 352.4',
]

const labelStyle: React.CSSProperties = { paintOrder: 'stroke', stroke: 'var(--diag-label-halo)', strokeWidth: 3 }

export function SpinalCordDiagram({ selectedId, onSelect }: DiagramProps) {
  return (
    <svg viewBox="0 0 760 560" className="h-auto w-full select-none" role="img" aria-label="Diagrama anatómico interactivo de la médula espinal: vista anterior con segmentos, corte transversal y síndromes de lesión">
      <defs>
        <radialGradient id="spBgGrad" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="var(--diagram-bg-top)" />
          <stop offset="100%" stopColor="var(--diagram-bg-bottom)" />
        </radialGradient>
        <linearGradient id="cordGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9c2bb" />
          <stop offset="45%" stopColor="#f2e8e4" />
          <stop offset="100%" stopColor="#d9c2bb" />
        </linearGradient>
        <radialGradient id="wmGrad" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor="#cdd9ec" />
          <stop offset="78%" stopColor="#b3c4de" />
          <stop offset="100%" stopColor="#9db7d8" />
        </radialGradient>
        <linearGradient id="gmGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b3a4ac" />
          <stop offset="100%" stopColor="#83707a" />
        </linearGradient>
        <radialGradient id="gmVol" cx="50%" cy="40%" r="72%">
          <stop offset="0%" stopColor="#c6b4bc" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#a18d97" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#634c58" stopOpacity="0.7" />
        </radialGradient>
        <linearGradient id="chipRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="chipViolet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="chipAmber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="760" height="560" fill="url(#spBgGrad)" className="diagram-bg" />

      {/* arcos vertebrales decorativos (fondo, no interactivo) */}
      <g fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5">
        <path d="M 96 70 Q 150 56 204 70" />
        <path d="M 96 96 Q 150 82 204 96" />
        <path d="M 96 122 Q 150 108 204 122" />
        <path d="M 96 148 Q 150 134 204 148" />
        <path d="M 96 174 Q 150 160 204 174" />
        <path d="M 96 200 Q 150 186 204 200" />
        <path d="M 96 226 Q 150 212 204 226" />
        <path d="M 96 252 Q 150 238 204 252" />
        <path d="M 96 278 Q 150 264 204 278" />
        <path d="M 96 304 Q 150 290 204 304" />
        <path d="M 96 330 Q 150 316 204 330" />
        <path d="M 96 356 Q 150 342 204 356" />
        <path d="M 96 382 Q 150 368 204 382" />
      </g>

      <text x="185" y="500" fill="#64748b" fontSize="10.5" fontWeight="700" letterSpacing="3" textAnchor="middle" fontFamily="ui-sans-serif, system-ui, sans-serif">VISTA ANTERIOR</text>

      {/* 5. Protección de la médula: saco dural (clic en arco superior) */}
      <Region id="med-proteccion" name="Protección de la médula" active={selectedId === 'med-proteccion'} onSelect={onSelect}>
        <path d={DURA_PATH} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeDasharray="6 4" />
        <path d="M 124 104 Q 121 58 150 54 Q 179 58 176 104" fill="none" stroke="transparent" strokeWidth="18" />
        <text x="46" y="70" fill="#475569" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Saco dural</text>
        <line x1="98" y1="74" x2="122" y2="82" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="2 2" />
      </Region>

      {/* 9. Intumescencias y cono medular: silueta medular */}
      <Region id="med-intumescencias" name="Intumescencias y cono medular" active={selectedId === 'med-intumescencias'} onSelect={onSelect}>
        <path d="M 150 422 L 150 486" stroke="#e8c9c0" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d={CORD_PATH} fill="url(#cordGrad)" stroke="#b89a92" strokeWidth="1.3" />
        <line x1="150" y1="78" x2="150" y2="408" stroke="#b08d84" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <g fill="none" stroke="#f0c987" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
          <path d="M 143 378 Q 123 424 112 470" />
          <path d="M 147 388 Q 133 430 126 474" />
          <path d="M 151 398 Q 143 436 138 476" />
          <path d="M 155 386 Q 152 430 150 477" />
          <path d="M 139 376 Q 154 425 162 476" />
          <path d="M 157 393 Q 168 432 174 472" />
          <path d="M 145 383 Q 148 426 150 472" />
          <path d="M 153 376 Q 174 420 186 466" />
        </g>
        <line x1="166" y1="118" x2="212" y2="118" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="216" y="121" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Intumescencia cervical</text>
        <line x1="169" y1="296" x2="212" y2="296" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="216" y="299" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Intumescencia lumbosacra</text>
        <line x1="156" y1="412" x2="212" y2="404" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="216" y="407" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Cono medular</text>
        <line x1="168" y1="443" x2="212" y2="440" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="216" y="443" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Cauda equina</text>
        <line x1="152" y1="478" x2="212" y2="478" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="216" y="481" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Filum terminal</text>
      </Region>

      {/* 7. Nervio espinal y raíces */}
      <Region id="med-nervios-espinales" name="Nervio espinal y raíces" active={selectedId === 'med-nervios-espinales'} onSelect={onSelect}>
        <g fill="none" stroke="#f0c987" strokeWidth="1.8" strokeLinecap="round">
          <path d="M 166 93 Q 182 89 194 86" />
          <path d="M 166 108 Q 182 111 194 113" />
          <path d="M 204 98 L 226 104" />
          <path d="M 164 153 Q 180 149 192 146" />
          <path d="M 164 168 Q 180 171 192 173" />
          <path d="M 202 158 L 224 164" />
          <path d="M 160 203 Q 176 199 188 196" />
          <path d="M 160 218 Q 176 221 188 223" />
          <path d="M 198 208 L 220 214" />
          <path d="M 165 265 Q 181 261 193 258" />
          <path d="M 165 280 Q 181 283 193 285" />
          <path d="M 203 270 L 225 276" />
          <path d="M 165 309 Q 181 305 193 302" />
          <path d="M 165 324 Q 181 327 193 329" />
          <path d="M 203 314 L 225 320" />
        </g>
        <g fill="#e3b877" stroke="#c99d5f" strokeWidth="0.8">
          <ellipse cx="204" cy="98" rx="5.2" ry="3.8" />
          <ellipse cx="202" cy="158" rx="5.2" ry="3.8" />
          <ellipse cx="198" cy="208" rx="5.2" ry="3.8" />
          <ellipse cx="203" cy="270" rx="5.2" ry="3.8" />
          <ellipse cx="203" cy="314" rx="5.2" ry="3.8" />
        </g>
      </Region>

      {/* 8. Plexos nerviosos: óvalos punteados sobre las intumescencias */}
      <Region id="med-plexos" name="Plexos nerviosos" active={selectedId === 'med-plexos'} onSelect={onSelect}>
        <ellipse cx="150" cy="112" rx="36" ry="50" fill="rgba(217,70,239,0.10)" stroke="#d946ef" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.85" />
        <ellipse cx="150" cy="298" rx="38" ry="48" fill="rgba(217,70,239,0.10)" stroke="#d946ef" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.85" />
        <text x="216" y="88" fill="#e879f9" fontSize="10.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>plexo braquial</text>
        <line x1="214" y1="90" x2="186" y2="96" stroke="rgba(217,70,239,0.6)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="216" y="262" fill="#e879f9" fontSize="10.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>plexo lumbosacro</text>
        <line x1="214" y1="264" x2="188" y2="278" stroke="rgba(217,70,239,0.6)" strokeWidth="1" strokeDasharray="2 2" />
      </Region>

      {/* 6. Regiones y segmentos medulares: banda lateral */}
      <Region id="med-regiones" name="Regiones y segmentos medulares" active={selectedId === 'med-regiones'} onSelect={onSelect}>
        <line x1="98" y1="66" x2="98" y2="423" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" />
        <g stroke="rgba(255,255,255,0.35)" strokeWidth="1">
          <line x1="93" y1="66" x2="98" y2="66" />
          <line x1="93" y1="70" x2="98" y2="70" />
          <line x1="93" y1="80" x2="98" y2="80" />
          <line x1="93" y1="90" x2="98" y2="90" />
          <line x1="93" y1="100" x2="98" y2="100" />
          <line x1="93" y1="109" x2="98" y2="109" />
          <line x1="93" y1="119" x2="98" y2="119" />
          <line x1="93" y1="129" x2="98" y2="129" />
          <line x1="93" y1="139" x2="98" y2="139" />
          <line x1="93" y1="144" x2="98" y2="144" />
          <line x1="93" y1="149" x2="98" y2="149" />
          <line x1="93" y1="159" x2="98" y2="159" />
          <line x1="93" y1="169" x2="98" y2="169" />
          <line x1="93" y1="180" x2="98" y2="180" />
          <line x1="93" y1="190" x2="98" y2="190" />
          <line x1="93" y1="200" x2="98" y2="200" />
          <line x1="93" y1="211" x2="98" y2="211" />
          <line x1="93" y1="221" x2="98" y2="221" />
          <line x1="93" y1="231" x2="98" y2="231" />
          <line x1="93" y1="242" x2="98" y2="242" />
          <line x1="93" y1="252" x2="98" y2="252" />
          <line x1="93" y1="262" x2="98" y2="262" />
          <line x1="93" y1="268" x2="98" y2="268" />
          <line x1="93" y1="274" x2="98" y2="274" />
          <line x1="93" y1="286" x2="98" y2="286" />
          <line x1="93" y1="299" x2="98" y2="299" />
          <line x1="93" y1="311" x2="98" y2="311" />
          <line x1="93" y1="323" x2="98" y2="323" />
          <line x1="93" y1="330" x2="98" y2="330" />
          <line x1="93" y1="337" x2="98" y2="337" />
          <line x1="93" y1="352" x2="98" y2="352" />
          <line x1="93" y1="367" x2="98" y2="367" />
          <line x1="93" y1="381" x2="98" y2="381" />
          <line x1="93" y1="396" x2="98" y2="396" />
          <line x1="93" y1="404" x2="98" y2="404" />
          <line x1="93" y1="413" x2="98" y2="413" />
          <line x1="93" y1="423" x2="98" y2="423" />
        </g>
        <g fill="rgba(255,255,255,0.8)" fontSize="10.5" fontWeight="700" textAnchor="end" fontFamily="ui-sans-serif, system-ui, sans-serif">
          <text x="88" y="109">C1-C8</text>
          <text x="88" y="210">T1-T12</text>
          <text x="88" y="303">L1-L5</text>
          <text x="88" y="371">S1-S5</text>
          <text x="88" y="417">Co1</text>
        </g>
      </Region>

      {/* 1. Médula espinal: definición y función (chip de título) */}
      <Region id="med-generalidades" name="Médula espinal: definición y función" active={selectedId === 'med-generalidades'} onSelect={onSelect}>
        <rect x="46" y="30" rx="9" width="172" height="24" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
        <text x="56" y="46" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">Médula espinal · 42-45 cm</text>
      </Region>

      {/* ════ PANEL DERECHO: CORTE TRANSVERSAL ════ */}
      <text x="555" y="34" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="12" fontWeight="700" letterSpacing="3" fontFamily="ui-sans-serif, system-ui, sans-serif">CORTE TRANSVERSAL</text>
      <text x="555" y="48" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="ui-sans-serif, system-ui, sans-serif">(vista superior, segmento torácico)</text>

      {/* 3. Sustancia blanca: anillo de funículos con textura de tractos */}
      <Region id="med-sustancia-blanca" name="Sustancia blanca" active={selectedId === 'med-sustancia-blanca'} onSelect={onSelect}>
        <ellipse cx="555" cy="268" rx="162" ry="120" fill="url(#wmGrad)" stroke="#5f7ba3" strokeWidth="2" />
        <g fill="none" stroke="rgba(63,81,110,0.15)" strokeWidth="1">
          <path d="M 494 190 Q 516 164 552 154" /><path d="M 470 226 Q 488 192 520 170" /><path d="M 458 264 Q 462 224 480 194" />
          <path d="M 464 306 Q 458 274 460 238" /><path d="M 482 346 Q 466 312 460 278" /><path d="M 616 190 Q 594 164 558 154" />
          <path d="M 640 226 Q 622 192 590 170" /><path d="M 652 264 Q 648 224 630 194" /><path d="M 646 306 Q 652 274 650 238" />
          <path d="M 628 346 Q 644 312 650 278" /><path d="M 500 378 Q 480 356 472 336" /><path d="M 610 378 Q 630 356 638 336" />
        </g>
        <line x1="618" y1="342" x2="646" y2="372" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="742" y="386" textAnchor="end" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Sustancia blanca</text>
        <text x="742" y="399" textAnchor="end" fill="#475569" fontSize="9.5" fontWeight="600" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>(funículos)</text>
      </Region>

      {/* 2. Sustancia gris: mariposa con volumen */}
      <Region id="med-sustancia-gris" name="Sustancia gris" active={selectedId === 'med-sustancia-gris'} onSelect={onSelect}>
        <path transform="translate(555,268)" d={BUTTERFLY_PATH} fill="url(#gmGrad)" stroke="#6b5570" strokeWidth="1.5" />
        <path transform="translate(555,268)" d={BUTTERFLY_PATH} fill="url(#gmVol)" stroke="none" />
        <circle cx="555" cy="268" r="3.2" fill="#5eead4" />
        <circle cx="555" cy="268" r="6" fill="none" stroke="#5eead4" strokeWidth="1" opacity="0.6" />
        <text x="446" y="248" fill="rgba(255,255,255,0.7)" fontSize="8.5" fontWeight="600" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>asta lateral (T1-L2)</text>
        <line x1="524" y1="246" x2="546" y2="250" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" strokeDasharray="2 2" />
        <line x1="530" y1="230" x2="460" y2="196" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="404" y="196" fill="#1e293b" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Sustancia gris</text>
      </Region>

      {/* 4. Surcos y fisuras de la superficie */}
      <Region id="med-surcos-fisuras" name="Surcos y fisuras de la superficie" active={selectedId === 'med-surcos-fisuras'} onSelect={onSelect}>
        <path d="M 549 380 L 555 352 L 561 380 Z" fill="#e6edf7" stroke="#5f7ba3" strokeWidth="1" />
        <line x1="555" y1="352" x2="555" y2="388" stroke="#7d94b5" strokeWidth="1.4" />
        <line x1="555" y1="151" x2="555" y2="204" stroke="#7d94b5" strokeWidth="1.4" />
        <line x1="555" y1="390" x2="555" y2="414" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="555" y="428" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Fisura mediana anterior</text>
        <line x1="555" y1="149" x2="555" y2="122" stroke="rgba(71,85,105,0.5)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="555" y="112" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>Surco medio posterior</text>
      </Region>

      {/* 10. Vías ascendentes (sensitivas) */}
      <Region id="med-vias-asc" name="Vías ascendentes (sensitivas)" active={selectedId === 'med-vias-asc'} onSelect={onSelect}>
        {ASC_PATHS.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#84cc16" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        ))}
        <g stroke="#a3e635" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 598 200 L 598 186 M 592 192 L 598 186 L 604 192" />
          <path d="M 640 236 L 640 222 M 634 228 L 640 222 L 646 228" />
        </g>
        <text x="686" y="160" fill="#d9f99d" fontSize="10" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>sensitivo ↑</text>
      </Region>

      {/* 11. Vías descendentes (motoras) */}
      <Region id="med-vias-desc" name="Vías descendentes (motoras)" active={selectedId === 'med-vias-desc'} onSelect={onSelect}>
        {DESC_PATHS.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#3b82f6" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        ))}
        <g stroke="#60a5fa" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 452 300 L 452 314 M 446 308 L 452 314 L 458 308" />
          <path d="M 494 334 L 494 348 M 488 342 L 494 348 L 500 342" />
        </g>
        <text x="398" y="386" fill="#60a5fa" fontSize="10" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>motor ↓</text>
      </Region>

      {/* raíces del corte (decorativo) */}
      <g fill="none" stroke="#f0c987" strokeWidth="1.8" strokeLinecap="round">
        <path d="M 642 196 Q 662 186 680 178" />
        <path d="M 468 340 Q 450 354 436 366" />
      </g>
      <ellipse cx="684" cy="176" rx="5" ry="3.6" fill="#e3b877" stroke="#c99d5f" strokeWidth="0.8" />
      <text x="742" y="168" textAnchor="end" fill="rgba(240,201,135,0.9)" fontSize="9.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif" style={labelStyle}>raíz dorsal</text>
      <line x1="712" y1="172" x2="688" y2="176" stroke="rgba(240,201,135,0.5)" strokeWidth="1" strokeDasharray="2 2" />

      {/* ════ FRANJA INFERIOR: SÍNDROMES DE LESIÓN ════ */}
      <Region id="med-transccion" name="Transección completa de la médula" active={selectedId === 'med-transccion'} onSelect={onSelect}>
        <rect x="40" y="506" rx="10" width="204" height="38" fill="url(#chipRed)" opacity="0.92" />
        <g transform="translate(62,525)" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M -12 -8 Q -6 -4 -12 0 Q -6 4 -12 8" />
          <path d="M 12 -8 Q 6 -4 12 0 Q 6 4 12 8" />
          <line x1="-12" y1="0" x2="12" y2="0" strokeDasharray="3 2.5" />
          <line x1="-3" y1="-11" x2="3" y2="-11" />
          <line x1="-3" y1="11" x2="3" y2="11" />
        </g>
        <text x="150" y="529" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">Transección completa</text>
      </Region>

      <Region id="med-hemiseccion" name="Hemisección (Brown-Séquard)" active={selectedId === 'med-hemiseccion'} onSelect={onSelect}>
        <rect x="278" y="506" rx="10" width="204" height="38" fill="url(#chipViolet)" opacity="0.92" />
        <g transform="translate(302,525)">
          <ellipse cx="0" cy="0" rx="11" ry="8.5" fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M 0 -8.5 A 11 8.5 0 0 0 0 8.5 Z" fill="rgba(255,255,255,0.7)" />
        </g>
        <text x="400" y="522" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">Hemisección</text>
        <text x="400" y="535" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="9.5" fontWeight="600" fontFamily="ui-sans-serif, system-ui, sans-serif">(Brown-Séquard)</text>
      </Region>

      <Region id="med-sindrome-central" name="Síndrome medular central" active={selectedId === 'med-sindrome-central'} onSelect={onSelect}>
        <rect x="516" y="506" rx="10" width="204" height="38" fill="url(#chipAmber)" opacity="0.92" />
        <g transform="translate(540,525)">
          <path d="M 0 -8 C 2 -6 4 -9 6 -10 C 7.5 -11 9 -10 8 -8 C 7 -6 5 -4 4 -2 C 6 0 8 2 8 4 C 8 6 6 7 5 5 C 4 3 2 2 0 2 C -2 2 -4 3 -5 5 C -6 7 -8 6 -8 4 C -8 2 -6 0 -4 -2 C -5 -4 -7 -6 -8 -8 C -9 -10 -7.5 -11 -6 -10 C -4 -9 -2 -6 0 -8 Z" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="0" cy="-3" r="2.2" fill="#fffbe6" />
        </g>
        <text x="630" y="529" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">Síndrome central</text>
      </Region>
    </svg>
  )
}
