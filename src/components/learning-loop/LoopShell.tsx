import { type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { StageId, Concept } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import ConceptStats from '@/components/ConceptStats'

const STAGES: { id: StageId; label: string; short: string }[] = [
  { id: 'visualize', label: 'Visualise', short: '1' },
  { id: 'derive',    label: 'Derive',    short: '2' },
  { id: 'confront',  label: 'Confront',  short: '3' },
  { id: 'explain',   label: 'Explain',   short: '4' },
  { id: 'connect',   label: 'Connect',   short: '5' },
  { id: 'revisit',   label: 'Revisit',   short: '6' },
]

type Props = {
  concept: Concept
  activeStage: StageId
  onStageChange: (s: StageId) => void
  children: ReactNode
  rightSlot?: ReactNode
}

export default function LoopShell({ concept, activeStage, onStageChange, children, rightSlot }: Props) {
  const { progress } = useProgressStore()
  const cp = progress[concept.id]
  const completed = new Set(cp?.stagesCompleted ?? [])

  function canAccess(idx: number) {
    if (idx === 0) return true
    return completed.has(STAGES[idx - 1].id)
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col" style={{ background: 'transparent' }}>
      {/* Stage stepper — notebook divider tabs sticking up from the top of the content area */}
      <nav
        className="sticky top-16 z-40"
        style={{
          background: 'rgba(245,239,224,0.95)',
          backdropFilter: 'blur(4px)',
          borderBottom: '1px solid rgba(26,36,56,0.15)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 flex items-end justify-between overflow-x-auto">
          <div className="flex items-end gap-1 pt-2">
            {STAGES.map((stage, idx) => {
              const done       = completed.has(stage.id)
              const active     = stage.id === activeStage
              const accessible = canAccess(idx)

              return (
                <button
                  key={stage.id}
                  disabled={!accessible}
                  onClick={() => accessible && onStageChange(stage.id)}
                  className="flex items-center gap-1.5 transition-all relative"
                  style={{
                    // Tab sizing and border — sides + top only, bottom merges with page
                    padding: active ? '8px 16px 10px' : '7px 14px 9px',
                    borderTop:   active ? '1px solid rgba(26,36,56,0.30)' : '1px solid rgba(26,36,56,0.18)',
                    borderLeft:  active ? '1px solid rgba(26,36,56,0.30)' : '1px solid rgba(26,36,56,0.18)',
                    borderRight: active ? '1px solid rgba(26,36,56,0.30)' : '1px solid rgba(26,36,56,0.18)',
                    borderBottom: 'none',
                    borderRadius: '3px 3px 0 0',
                    background: active
                      ? '#1B2845'   // cover-blue — the current page tab
                      : accessible
                      ? '#EBE3D0'   // paper-deep
                      : '#F0EAD8',  // even lighter — inaccessible
                    cursor: accessible ? 'pointer' : 'not-allowed',
                    minWidth: '72px',
                    opacity: accessible ? 1 : 0.45,
                  }}
                >
                  {/* Completed checkmark in handwriting */}
                  {done && (
                    <span
                      style={{
                        fontFamily: 'Caveat, cursive',
                        fontSize: '13px',
                        color: active ? 'rgba(245,239,224,0.8)' : '#B91C1C',
                        lineHeight: 1,
                        marginRight: '1px',
                      }}
                    >
                      ✓
                    </span>
                  )}
                  {/* Stage number if not done */}
                  {!done && (
                    <span
                      style={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '9px',
                        color: active ? 'rgba(245,239,224,0.55)' : 'rgba(26,36,56,0.35)',
                        lineHeight: 1,
                      }}
                    >
                      {stage.short}
                    </span>
                  )}
                  {/* Stage label */}
                  <span
                    className="hidden sm:inline"
                    style={{
                      fontFamily: 'Newsreader, Georgia, serif',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: active
                        ? '#F5EFE0'
                        : accessible
                        ? 'rgba(26,36,56,0.75)'
                        : 'rgba(26,36,56,0.35)',
                      letterSpacing: '0.005em',
                      lineHeight: 1,
                    }}
                  >
                    {stage.label}
                  </span>
                </button>
              )
            })}
          </div>

          {rightSlot && (
            <div className="flex items-center pl-2 pr-2 pb-2 flex-shrink-0">
              {rightSlot}
            </div>
          )}
        </div>
      </nav>

      {/* Stage content */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      <ConceptStats concept={concept} />
    </div>
  )
}
