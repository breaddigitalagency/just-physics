import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, motionValue } from 'framer-motion'
import type { Concept, ModuleId, DeepTier, ConceptProgress } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'

// ── Canvas ────────────────────────────────────────────────────────
const VW = 960
const VH = 520
const DRIFT_MAG = 2.5  // ±2.5px max wander — more intentional than digital

// ── Full syllabus ─────────────────────────────────────────────────
type SkyEntry = { id: string; title: string; module: ModuleId; built: boolean }

const ALL_SKY: SkyEntry[] = [
  { id: 'projectile-motion',        title: 'Projectile Motion',        module: 'mechanics', built: true  },
  { id: 'circular-motion',          title: 'Circular Motion',          module: 'mechanics', built: false },
  { id: 'centripetal-force',        title: 'Centripetal Force',        module: 'mechanics', built: false },
  { id: 'gravitational-fields',     title: 'Gravitational Fields',     module: 'mechanics', built: false },
  { id: 'orbital-motion',           title: 'Orbital Motion',           module: 'mechanics', built: false },
  { id: 'electric-fields',           title: 'Electric Fields',           module: 'em', built: false },
  { id: 'magnetic-fields',           title: 'Magnetic Fields',           module: 'em', built: false },
  { id: 'motor-effect',              title: 'Motor Effect',              module: 'em', built: false },
  { id: 'electromagnetic-induction', title: 'Electromagnetic Induction', module: 'em', built: false },
  { id: 'ac-generators',             title: 'AC Generators',             module: 'em', built: false },
  { id: 'wave-model-of-light',  title: 'Wave Model of Light',  module: 'light', built: false },
  { id: 'photoelectric-effect', title: 'Photoelectric Effect', module: 'light', built: true  },
  { id: 'special-relativity',   title: 'Special Relativity',   module: 'light', built: false },
  { id: 'black-body-radiation', title: 'Black-Body Radiation', module: 'light', built: false },
  { id: 'atomic-spectra',    title: 'Atomic Spectra',    module: 'atom', built: false },
  { id: 'bohr-model',        title: 'Bohr Model',        module: 'atom', built: false },
  { id: 'quantum-mechanics', title: 'Quantum Mechanics', module: 'atom', built: false },
  { id: 'nuclear-physics',   title: 'Nuclear Physics',   module: 'atom', built: false },
  { id: 'standard-model',    title: 'Standard Model',    module: 'atom', built: false },
]

// ── Positions ─────────────────────────────────────────────────────
const POS: Record<string, [number, number]> = {
  'projectile-motion':        [200, 120],
  'circular-motion':          [110, 218],
  'centripetal-force':        [295, 208],
  'gravitational-fields':     [152, 318],
  'orbital-motion':           [322, 302],
  'electric-fields':           [612, 115],
  'magnetic-fields':           [740, 162],
  'motor-effect':              [668, 258],
  'electromagnetic-induction': [820, 302],
  'ac-generators':             [868, 178],
  'wave-model-of-light':  [178, 382],
  'photoelectric-effect': [318, 455],
  'special-relativity':   [128, 472],
  'black-body-radiation': [268, 352],
  'atomic-spectra':    [642, 378],
  'bohr-model':        [738, 442],
  'quantum-mechanics': [832, 368],
  'nuclear-physics':   [778, 492],
  'standard-model':    [878, 458],
}

// ── Edges ─────────────────────────────────────────────────────────
const EDGES: [string, string][] = [
  ['projectile-motion', 'circular-motion'],
  ['projectile-motion', 'gravitational-fields'],
  ['circular-motion', 'centripetal-force'],
  ['circular-motion', 'orbital-motion'],
  ['gravitational-fields', 'orbital-motion'],
  ['centripetal-force', 'gravitational-fields'],
  ['electric-fields', 'magnetic-fields'],
  ['magnetic-fields', 'motor-effect'],
  ['motor-effect', 'electromagnetic-induction'],
  ['electromagnetic-induction', 'ac-generators'],
  ['electric-fields', 'motor-effect'],
  ['wave-model-of-light', 'photoelectric-effect'],
  ['wave-model-of-light', 'black-body-radiation'],
  ['photoelectric-effect', 'black-body-radiation'],
  ['special-relativity', 'wave-model-of-light'],
  ['atomic-spectra', 'bohr-model'],
  ['bohr-model', 'quantum-mechanics'],
  ['atomic-spectra', 'quantum-mechanics'],
  ['nuclear-physics', 'standard-model'],
  ['bohr-model', 'nuclear-physics'],
  ['projectile-motion', 'special-relativity'],
  ['electric-fields', 'gravitational-fields'],
  ['photoelectric-effect', 'atomic-spectra'],
  ['photoelectric-effect', 'bohr-model'],
  ['wave-model-of-light', 'electric-fields'],
  ['special-relativity', 'quantum-mechanics'],
  ['black-body-radiation', 'bohr-model'],
]

// ── Adjacency ─────────────────────────────────────────────────────
const ADJACENCY: Record<string, string[]> = {}
const EDGE_FOR_CONCEPT: Record<string, number[]> = {}
EDGES.forEach(([a, b], i) => {
  ;(ADJACENCY[a] ??= []).push(b)
  ;(ADJACENCY[b] ??= []).push(a)
  ;(EDGE_FOR_CONCEPT[a] ??= []).push(i)
  ;(EDGE_FOR_CONCEPT[b] ??= []).push(i)
})

// ── Ambient drift ─────────────────────────────────────────────────
function wanderParams(id: string) {
  let h = 5381
  for (let i = 0; i < id.length; i++) h = (((h << 5) + h) ^ id.charCodeAt(i)) | 0
  h = Math.abs(h)
  return {
    period: 18 + (h % 14),
    phaseX: ((h % 1000) / 1000) * Math.PI * 2,
    phaseY: (((h >> 8) % 1000) / 1000) * Math.PI * 2,
  }
}

const WANDER = Object.fromEntries(ALL_SKY.map(e => [e.id, wanderParams(e.id)]))
const DRIFT_X = Object.fromEntries(ALL_SKY.map(e => [e.id, motionValue(0)]))
const DRIFT_Y = Object.fromEntries(ALL_SKY.map(e => [e.id, motionValue(0)]))

// ── Ink dot style — pencil-sketch aesthetic ───────────────────────
// In-progress: ink-primary dots; exam-ready: pen-red; placeholders: faint outline
function dotStyle(
  entry: SkyEntry,
  cp: ConceptProgress | undefined,
  dimmed = false,
  highlighted = false,
) {
  const hasProgress = !!(cp?.stagesCompleted.length)
  const deep: DeepTier = cp?.deepestTierReached ?? 'easy'

  let r: number, opacity: number, fill: string, strokeOnly: boolean

  if (!hasProgress) {
    r = entry.built ? 4 : 3
    opacity = entry.built ? 0.22 : 0.14
    fill = '#1A2438'
    strokeOnly = !entry.built
  } else {
    switch (deep) {
      case 'examReady': r = 10; opacity = 0.90; fill = '#B91C1C'; strokeOnly = false; break
      case 'hard':      r = 8;  opacity = 0.75; fill = '#1A2438'; strokeOnly = false; break
      case 'medium':    r = 6;  opacity = 0.55; fill = '#1A2438'; strokeOnly = false; break
      default:          r = 4;  opacity = 0.35; fill = '#1A2438'; strokeOnly = false; break
    }
  }

  if (highlighted) { r += 1.5; opacity = Math.min(opacity * 1.35, 1) }
  if (dimmed)      { opacity = opacity * 0.18 }

  return { r, opacity, fill, strokeOnly }
}

// ── Edge style — pencil strokes ───────────────────────────────────
function edgeStyle(
  fromId: string,
  toId: string,
  progress: Record<string, ConceptProgress>,
  integratedPairs: Set<string>,
  hovered: string | null,
): { opacity: number; width: number; dasharray?: string } {
  const key = [fromId, toId].sort().join('|')

  const fromHas = !!(progress[fromId]?.stagesCompleted.length)
  const toHas   = !!(progress[toId]?.stagesCompleted.length)
  const isAdjacentToHover = hovered && (fromId === hovered || toId === hovered)

  if (integratedPairs.has(key)) {
    return {
      opacity: isAdjacentToHover ? 0.65 : 0.50,
      width: 1.5,
      dasharray: undefined,
    }
  }

  let baseOpacity = fromHas || toHas ? 0.25 : 0.12
  if (isAdjacentToHover) baseOpacity = Math.min(baseOpacity + 0.25, 0.65)

  return {
    opacity: baseOpacity,
    width: fromHas || toHas ? 0.8 : 0.5,
    dasharray: !fromHas && !toHas ? '3 4' : undefined,
  }
}

// ── Tier label ────────────────────────────────────────────────────
function tierLabel(deep: DeepTier | undefined, hasProgress: boolean): string {
  if (!hasProgress) return 'Not started'
  switch (deep) {
    case 'examReady': return 'Exam-ready'
    case 'hard':      return 'Integration tier'
    case 'medium':    return 'Application tier'
    default:          return 'Concept check tier'
  }
}

function getStatus(progress: Record<string, ConceptProgress>, builtConcepts: Concept[]) {
  const entries = Object.entries(progress).filter(([, cp]) => cp.stagesCompleted.length > 0)
  if (entries.length === 0) return { text: '' }

  const allExamReady = builtConcepts.every(c => progress[c.id]?.deepestTierReached === 'examReady')
  if (allExamReady && builtConcepts.length >= 2) {
    return { text: 'Every concept is exam-ready. Revisit anything to keep it sharp.' }
  }

  const [lastId] = entries.sort(
    ([, a], [, b]) => new Date(b.lastVisited).getTime() - new Date(a.lastVisited).getTime()
  )[0]
  const lastConcept = builtConcepts.find(c => c.id === lastId)
  return {
    text: 'Last worked on',
    conceptId: lastId,
    conceptTitle: lastConcept?.title ?? lastId.replace(/-/g, ' '),
  }
}

let skyHasAnimated = false

type Props = {
  concepts: Concept[]
  onNavigate: (id: string) => void
  onFirstInteraction?: () => void
  onNotBuiltClick?: (id: string) => void
  searchQuery?: string
  moduleFilter?: ModuleId | 'all'
}

export default function Constellation({
  concepts,
  onNavigate,
  onFirstInteraction,
  onNotBuiltClick,
  searchQuery,
  moduleFilter,
}: Props) {
  const { progress } = useProgressStore()
  const [hovered, setHovered] = useState<string | null>(null)

  const [shouldAnimate] = useState(!skyHasAnimated)
  const didMount = useRef(false)
  useEffect(() => {
    if (!didMount.current) { didMount.current = true; skyHasAnimated = true }
  }, [])

  const lineRefs = useRef<(SVGLineElement | null)[]>(new Array(EDGES.length).fill(null))
  const hasInteractedRef = useRef(false)

  // ── Ambient drift rAF loop ──────────────────────────────────────
  useEffect(() => {
    let rafId = 0
    function tick(t: number) {
      ALL_SKY.forEach(entry => {
        const p = WANDER[entry.id]
        const tSec = t / 1000
        const dx = Math.sin(tSec * (2 * Math.PI / p.period)          + p.phaseX) * DRIFT_MAG
        const dy = Math.sin(tSec * (2 * Math.PI / (p.period * 1.13)) + p.phaseY) * DRIFT_MAG
        DRIFT_X[entry.id].set(dx)
        DRIFT_Y[entry.id].set(dy)
      })
      EDGES.forEach(([fromId, toId], i) => {
        const el = lineRefs.current[i]
        if (!el) return
        const a = POS[fromId], b = POS[toId]
        el.setAttribute('x1', String(a[0] + DRIFT_X[fromId].get()))
        el.setAttribute('y1', String(a[1] + DRIFT_Y[fromId].get()))
        el.setAttribute('x2', String(b[0] + DRIFT_X[toId].get()))
        el.setAttribute('y2', String(b[1] + DRIFT_Y[toId].get()))
      })
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  // ── Integration pairs ─────────────────────────────────────────
  const integratedPairs = new Set<string>()
  for (const concept of concepts) {
    const cp = progress[concept.id]
    if (!cp) continue
    for (const q of concept.questions) {
      if (!q.integratesWith?.length) continue
      const solved = cp.misconceptionHistory.find(h => h.questionId === q.id && h.correctOnAttempt !== null)
      if (solved) {
        for (const otherId of q.integratesWith) {
          integratedPairs.add([concept.id, otherId].sort().join('|'))
        }
      }
    }
  }

  const status = getStatus(progress, concepts)
  const hoveredEntry = hovered ? ALL_SKY.find(e => e.id === hovered) : null

  const hasSearch = searchQuery && searchQuery.trim().length > 0
  const hasModule = moduleFilter && moduleFilter !== 'all'

  function isDimmed(entry: SkyEntry): boolean {
    if (hasSearch) return !entry.title.toLowerCase().includes(searchQuery!.toLowerCase())
    if (hasModule) return entry.module !== moduleFilter
    return false
  }

  function isHighlighted(entry: SkyEntry): boolean {
    if (hasSearch) return entry.title.toLowerCase().includes(searchQuery!.toLowerCase())
    return false
  }

  return (
    <div className="relative w-full flex flex-col" style={{ flex: 1 }}>
      <div className="relative flex-1 min-h-0">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          className="w-full h-full"
          style={{ maxHeight: VH }}
          aria-label="Physics concept map"
        >
          {/* Edges — pencil-sketch strokes in ink, dashed for unstarted connections */}
          {EDGES.map(([fromId, toId], i) => {
            const es = edgeStyle(fromId, toId, progress, integratedPairs, hovered)
            const a = POS[fromId], b = POS[toId]
            if (!a || !b) return null
            return (
              <line
                key={`${fromId}-${toId}`}
                ref={el => { lineRefs.current[i] = el }}
                x1={a[0]} y1={a[1]}
                x2={b[0]} y2={b[1]}
                stroke="#1A2438"
                strokeWidth={es.width}
                strokeOpacity={es.opacity}
                strokeDasharray={es.dasharray}
                strokeLinecap="round"
              />
            )
          })}

          {/* Dots — ink style: filled for in-progress, outline for placeholders */}
          {ALL_SKY.map((entry, idx) => {
            const pos = POS[entry.id]
            if (!pos) return null
            const cp = progress[entry.id]
            const dim  = isDimmed(entry)
            const hi   = isHighlighted(entry)
            const ds   = dotStyle(entry, cp, dim, hi)
            const isInteractive = entry.built || !!onNotBuiltClick

            let opacity = ds.opacity
            if (hovered && entry.id !== hovered && ADJACENCY[hovered]?.includes(entry.id)) {
              opacity = Math.min(ds.opacity + 0.15, 1)
            }

            return (
              <motion.circle
                key={entry.id}
                cx={pos[0]}
                cy={pos[1]}
                r={ds.r}
                fill={ds.strokeOnly ? 'none' : ds.fill}
                stroke={ds.strokeOnly ? ds.fill : 'none'}
                strokeWidth={ds.strokeOnly ? 1 : 0}
                style={{
                  x: DRIFT_X[entry.id],
                  y: DRIFT_Y[entry.id],
                  transformOrigin: `${pos[0]}px ${pos[1]}px`,
                  cursor: isInteractive ? 'pointer' : 'default',
                }}
                initial={shouldAnimate ? { opacity: 0 } : { opacity }}
                animate={{ opacity }}
                whileHover={isInteractive ? { scale: 1.2 } : undefined}
                transition={{
                  opacity: { duration: 0.35, delay: shouldAnimate ? 0.18 + idx * 0.028 : 0 },
                  scale: { type: 'spring', stiffness: 320, damping: 26 },
                }}
                onMouseEnter={() => {
                  if (!entry.built) return
                  setHovered(entry.id)
                  if (!hasInteractedRef.current) {
                    hasInteractedRef.current = true
                    onFirstInteraction?.()
                  }
                }}
                onMouseLeave={() => entry.built && setHovered(null)}
                onClick={() => {
                  if (entry.built) { onNavigate(entry.id); return }
                  onNotBuiltClick?.(entry.id)
                }}
              />
            )
          })}
        </svg>

        {/* Hover panel — paper-ink treatment */}
        <AnimatePresence>
          {hoveredEntry && (() => {
            const pos = POS[hoveredEntry.id]
            if (!pos) return null
            const cp = progress[hoveredEntry.id]
            const hasProgress = !!(cp?.stagesCompleted.length)
            const deep = cp?.deepestTierReached

            const pctX = (pos[0] / VW) * 100
            const pctY = (pos[1] / VH) * 100
            const xTransform = pos[0] > VW * 0.7 ? '-100%' : '-50%'
            const yOffset = pos[1] < VH * 0.25 ? '12px' : 'calc(-100% - 14px)'

            return (
              <motion.div
                key={hoveredEntry.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.14 }}
                className="absolute z-20 pointer-events-none"
                style={{
                  left: `${pctX}%`,
                  top: `${pctY}%`,
                  transform: `translate(${xTransform}, ${yOffset})`,
                }}
              >
                <div
                  style={{
                    border: '1.5px solid rgba(26,36,56,0.20)',
                    borderRadius: '2px',
                    padding: '14px 16px',
                    width: '200px',
                    background: '#EBE3D0',
                    boxShadow: '0 2px 12px rgba(26,36,56,0.10)',
                    pointerEvents: 'auto',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'Newsreader, Georgia, serif',
                      color: '#1A2438',
                      fontSize: '14px',
                      lineHeight: 1.35,
                      marginBottom: '4px',
                      fontWeight: 500,
                    }}
                  >
                    {hoveredEntry.title}
                  </p>
                  <p
                    style={{
                      fontFamily: 'Caveat, cursive',
                      fontSize: '13px',
                      color: '#8B96A8',
                      marginBottom: '12px',
                    }}
                  >
                    {tierLabel(deep, hasProgress)}
                  </p>
                  <button
                    onClick={() => onNavigate(hoveredEntry.id)}
                    style={{
                      width: '100%',
                      padding: '7px 0',
                      background: '#1A2438',
                      color: '#F5EFE0',
                      fontFamily: 'Newsreader, Georgia, serif',
                      fontSize: '12px',
                      fontWeight: 500,
                      border: '1.5px solid #1A2438',
                      borderRadius: '2px',
                    }}
                  >
                    {hasProgress ? 'Continue' : 'Start'}
                  </button>
                </div>
              </motion.div>
            )
          })()}
        </AnimatePresence>
      </div>

      {/* Status line */}
      {status.text && (
        <div style={{ padding: '10px 24px', textAlign: 'right' }}>
          <span
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '14px',
              color: '#8B96A8',
            }}
          >
            {status.text}
            {status.conceptTitle && (
              <>
                {' '}
                <button
                  onClick={() => status.conceptId && onNavigate(status.conceptId)}
                  style={{
                    color: '#4A5568',
                    fontFamily: 'Caveat, cursive',
                    fontSize: '14px',
                    background: 'none',
                    border: 'none',
                    borderBottom: '1px solid rgba(26,36,56,0.20)',
                    padding: '0 0 1px',
                    cursor: 'pointer',
                  }}
                >
                  {status.conceptTitle}
                </button>
                .
              </>
            )}
          </span>
        </div>
      )}
    </div>
  )
}
