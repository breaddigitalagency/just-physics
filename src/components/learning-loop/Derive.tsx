import { useState } from 'react'
import { BlockMath, InlineMath } from 'react-katex'
import { motion, AnimatePresence } from 'framer-motion'
import 'katex/dist/katex.min.css'
import type { Concept, DerivationStep, Equation } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import EquationTable from '@/components/concept/EquationTable'

type Props = { concept: Concept; onNext: () => void }
type Mode = 'setup' | 'steps' | 'selfcheck'
type StepRef = { eq: Equation; step: DerivationStep; eqIdx: number; stepIdx: number }

function buildStepList(equations: Equation[]): StepRef[] {
  const list: StepRef[] = []
  equations.forEach((eq, eqIdx) => {
    eq.derivation?.forEach((step, stepIdx) => {
      list.push({ eq, step, eqIdx, stepIdx })
    })
  })
  return list
}

// Equation box with pen-drawn border and optional margin notes
function EquationBox({ eq }: { eq: Equation }) {
  return (
    <div
      className="equation-box relative mb-5"
      style={{
        background: '#FAF6EE',
        border: '1.5px solid rgba(26,36,56,0.40)',
        borderRadius: '2px',
        padding: '18px 22px 16px',
      }}
    >
      {/* Equation */}
      <div className="py-2 text-center overflow-x-auto">
        <BlockMath math={eq.latex} />
      </div>
      <p
        style={{
          color: '#4A5568',
          fontSize: '14px',
          marginTop: '8px',
          lineHeight: 1.65,
          fontFamily: 'Newsreader, Georgia, serif',
        }}
      >
        {eq.plainEnglish}
      </p>
      <div className="mt-3 space-y-1.5">
        {eq.symbols.map(sym => (
          <div key={sym.symbol} className="flex gap-2 text-sm">
            <span style={{ color: '#1A2438', fontWeight: 500, width: '2.5rem', flexShrink: 0 }}>
              <InlineMath math={sym.symbol} />
            </span>
            <span style={{ color: '#4A5568', fontFamily: 'Newsreader, Georgia, serif', fontSize: '14px' }}>
              {sym.meaning}
            </span>
          </div>
        ))}
      </div>

      {/* Margin notes — handwritten annotations */}
      {eq.marginNotes && eq.marginNotes.length > 0 && (
        <div
          className="mt-4 pt-3 space-y-1.5"
          style={{ borderTop: '1px dashed rgba(26,36,56,0.15)' }}
        >
          {eq.marginNotes.map((note, i) => (
            <div key={i} className="flex items-start gap-2">
              <span
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: '11px',
                  color: '#8B96A8',
                  flexShrink: 0,
                  marginTop: '1px',
                }}
              >
                ↳
              </span>
              <span
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '15px',
                  color: '#4A5568',
                  lineHeight: 1.3,
                }}
              >
                {note.note}
              </span>
            </div>
          ))}
        </div>
      )}

      {eq.derivation && eq.derivation.length > 0 && (
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '13px',
            color: '#8B96A8',
            marginTop: '10px',
            fontStyle: 'italic',
          }}
        >
          {eq.derivation.length} derivation {eq.derivation.length === 1 ? 'step' : 'steps'} — see below
        </p>
      )}
    </div>
  )
}

export default function Derive({ concept, onNext }: Props) {
  const { completeStage } = useProgressStore()
  const { Simulation } = concept

  const steps    = buildStepList(concept.equations)
  const hasSteps = steps.length > 0

  const [mode, setMode]     = useState<Mode>('setup')
  const [cursor, setCursor] = useState(0)
  const [selfOk, setSelfOk] = useState<boolean | null>(null)

  function handleBegin()    { setMode(hasSteps ? 'steps' : 'selfcheck') }
  function handleNextStep() {
    if (cursor < steps.length - 1) {
      setCursor(c => c + 1)
    } else {
      setMode('selfcheck')
    }
  }
  function handleSelfCheck(ok: boolean) { setSelfOk(ok) }
  function handleDone() {
    completeStage(concept.id, 'derive')
    onNext()
  }

  const current = steps[cursor]

  // ── Setup ──────────────────────────────────────────────────────
  if (mode === 'setup') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <p
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '13px',
              color: '#8B96A8',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '10px',
            }}
          >
            Interactive reference
          </p>
          <Simulation />
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p
              style={{
                color: '#4A5568',
                fontSize: '15px',
                lineHeight: 1.72,
                marginBottom: '20px',
                fontFamily: 'Newsreader, Georgia, serif',
              }}
            >
              Open your booklet. Try the derivation yourself before clicking through the steps.
              The point of the work is the work.
            </p>
            <p
              style={{
                fontFamily: 'Caveat, cursive',
                fontSize: '13px',
                color: '#8B96A8',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '14px',
              }}
            >
              Key equations
            </p>
            <div>
              {concept.equations.map(eq => (
                <EquationBox key={eq.id} eq={eq} />
              ))}
            </div>
          </div>

          <button
            onClick={handleBegin}
            style={{
              width: '100%',
              padding: '11px 0',
              background: '#1A2438',
              color: '#F5EFE0',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              fontWeight: 500,
              border: '1.5px solid #1A2438',
              borderRadius: '3px',
              letterSpacing: '0.01em',
              transition: 'background 0.15s, transform 0.1s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
          >
            {hasSteps ? 'Walk through the derivation →' : 'Continue →'}
          </button>
        </div>
      </div>
    )
  }

  // ── Step-by-step ───────────────────────────────────────────────
  if (mode === 'steps' && current) {
    const isLastStep = cursor === steps.length - 1
    const isNewEq    = cursor === 0 || steps[cursor - 1].eq.id !== current.eq.id

    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <EquationTable concept={concept} />
        {/* Progress dots */}
        <div className="flex items-center gap-1.5 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full transition-colors"
              style={{
                background: i < cursor
                  ? '#1A2438'
                  : i === cursor
                  ? '#8B96A8'
                  : 'rgba(26,36,56,0.15)',
              }}
            />
          ))}
          <span style={{ color: '#8B96A8', fontSize: '11px', marginLeft: '8px', flexShrink: 0, fontFamily: '"JetBrains Mono", monospace' }}>
            {cursor + 1}/{steps.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={cursor}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {isNewEq && (
              <div
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '13px',
                  color: '#8B96A8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                {current.eq.plainEnglish.slice(0, 60)}…
              </div>
            )}

            <p
              style={{
                color: '#1A2438',
                fontSize: '16px',
                lineHeight: 1.72,
                fontFamily: 'Newsreader, Georgia, serif',
              }}
            >
              {current.step.narrative}
            </p>

            <div
              className="equation-box space-y-4"
              style={{
                background: '#FAF6EE',
                border: '1.5px solid rgba(26,36,56,0.35)',
                borderRadius: '2px',
                padding: '20px 24px',
              }}
            >
              <div
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '11px',
                  color: '#8B96A8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '4px',
                }}
              >
                Starting from
              </div>
              <div className="overflow-x-auto text-center">
                <BlockMath math={current.step.from} />
              </div>
              <div style={{ borderTop: '1px dashed rgba(26,36,56,0.15)', paddingTop: '16px' }}>
                <div
                  style={{
                    fontFamily: 'Caveat, cursive',
                    fontSize: '11px',
                    color: '#8B96A8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    marginBottom: '4px',
                  }}
                >
                  Which gives us
                </div>
                <div className="overflow-x-auto text-center">
                  <BlockMath math={current.step.to} />
                </div>
              </div>
            </div>

            <button
              onClick={handleNextStep}
              style={{
                width: '100%',
                padding: '11px 0',
                background: '#1A2438',
                color: '#F5EFE0',
                fontFamily: 'Newsreader, Georgia, serif',
                fontSize: '14px',
                fontWeight: 500,
                border: '1.5px solid #1A2438',
                borderRadius: '3px',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
            >
              {isLastStep ? 'Done — check yourself →' : 'Next step →'}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    )
  }

  // ── Self-check ─────────────────────────────────────────────────
  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
      <EquationTable concept={concept} />
      <h2
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '1.9rem',
          color: '#1A2438',
          fontWeight: 600,
          letterSpacing: '-0.015em',
        }}
      >
        Quick self-check
      </h2>
      <p style={{ color: '#4A5568', fontSize: '15px', lineHeight: 1.72, fontFamily: 'Newsreader, Georgia, serif' }}>
        Without looking at your notes, could you reproduce the key result for{' '}
        <span style={{ color: '#1A2438' }}>{concept.title}</span>?
      </p>

      {selfOk === null ? (
        <div className="flex gap-3">
          <button
            onClick={() => handleSelfCheck(true)}
            style={{
              flex: 1, padding: '12px 0',
              border: '1.5px solid rgba(26,36,56,0.35)',
              borderRadius: '2px',
              background: '#EBE3D0',
              color: '#1A2438',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#E3DAC5' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#EBE3D0' }}
          >
            Yes, I could
          </button>
          <button
            onClick={() => handleSelfCheck(false)}
            style={{
              flex: 1, padding: '12px 0',
              border: '1.5px solid rgba(26,36,56,0.20)',
              borderRadius: '2px',
              background: '#F5EFE0',
              color: '#4A5568',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#EBE3D0' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#F5EFE0' }}
          >
            Not yet
          </button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              borderRadius: '2px',
              padding: '16px 20px',
              fontSize: '14px',
              lineHeight: 1.72,
              fontFamily: 'Newsreader, Georgia, serif',
              background: selfOk ? '#EBE3D0' : '#F5EFE0',
              border: '1.5px solid rgba(26,36,56,0.20)',
              color: '#1A2438',
            }}
          >
            {selfOk
              ? "That confidence is a signal you're internalising the physics, not just memorising it."
              : "This stage is for exposure, not mastery. You'll see the equations again in later stages."}
          </motion.div>
        </AnimatePresence>
      )}

      {selfOk !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-end"
        >
          <button
            onClick={handleDone}
            style={{
              padding: '10px 24px',
              background: '#1A2438',
              color: '#F5EFE0',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              fontWeight: 500,
              border: '1.5px solid #1A2438',
              borderRadius: '3px',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
          >
            Continue to Confront →
          </button>
        </motion.div>
      )}
    </div>
  )
}
