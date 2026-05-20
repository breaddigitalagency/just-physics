import { useState, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Concept, Difficulty, MisconceptionOption, Question } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import EquationTable from '@/components/concept/EquationTable'

type Props = {
  concept: Concept
  onNext: () => void
  conceptTitles?: Record<string, string>
}

type Celebration = {
  milestoneId: string
  title: string
  body: string
  subtext?: string
}

const TIER_ORDER: Difficulty[] = ['easy', 'medium', 'hard']

const TIER_LABELS: Record<Difficulty, string> = {
  easy:   'Concept check',
  medium: 'Application',
  hard:   'Integration',
}

// Red-pen strikethrough SVG — slightly wobbled line
function StrikethroughSVG({ width = 200 }: { width?: number }) {
  return (
    <svg
      style={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '10px', pointerEvents: 'none', transform: 'translateY(-50%)' }}
      viewBox={`0 0 ${width} 10`}
      preserveAspectRatio="none"
    >
      <path
        d={`M 4,5 C ${width * 0.2},4.2 ${width * 0.5},5.8 ${width * 0.75},4.5 C ${width * 0.85},4 ${width - 10},5.2 ${width - 4},5`}
        stroke="#B91C1C"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

// Hand-drawn red checkmark SVG
function CheckmarkSVG() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M 2,9 C 4,9.5 6,13 7.5,14.5 C 9,10 13,5 16,3"
        stroke="#B91C1C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export default function Confront({ concept, onNext, conceptTitles }: Props) {
  const { progress, completeStage, recordMisconceptionAttempt, unlockMilestone, setDeepestTier } = useProgressStore()

  const byTier = useMemo(() => {
    const map: Record<Difficulty, Question[]> = { easy: [], medium: [], hard: [] }
    concept.questions.forEach(q => { map[q.difficulty].push(q) })
    return map
  }, [concept.questions])

  const availableTiers = TIER_ORDER.filter(t => byTier[t].length > 0)

  const [activeTier, setActiveTier]    = useState<Difficulty>(availableTiers[0] ?? 'easy')
  const [unlockedTiers, setUnlocked]   = useState<Set<Difficulty>>(new Set([availableTiers[0] ?? 'easy']))
  const [completedTiers, setCompleted] = useState<Set<Difficulty>>(new Set())

  const [questionIdx, setQuestionIdx] = useState<Record<Difficulty, number>>({ easy: 0, medium: 0, hard: 0 })
  const [selected, setSelected]       = useState<Record<Difficulty, number | null>>({ easy: null, medium: null, hard: null })
  const [solvedIds, setSolvedIds]     = useState<Record<Difficulty, Set<string>>>({
    easy: new Set(), medium: new Set(), hard: new Set(),
  })

  const [sessionAttempts, setSessionAttempts] = useState<Record<string, {
    hasWrongAttempt: boolean
    wrongMisconception: string | null
  }>>({})

  const [celebration, setCelebration] = useState<Celebration | null>(null)

  const tierQuestions = byTier[activeTier]
  const qIdx          = questionIdx[activeTier]
  const question      = tierQuestions[qIdx]
  const sel           = selected[activeTier]
  const selectedOpt: MisconceptionOption | null = sel !== null ? (question?.options[sel] ?? null) : null
  const isCorrect     = selectedOpt?.isCorrect ?? false

  // ── Milestone detection ─────────────────────────────────────────
  function detectMilestone(newSolvedHard: Set<string>): Celebration | null {
    const cp     = progress[concept.id]
    const fired  = new Set(cp?.milestonesUnlocked ?? [])
    const attempts = sessionAttempts[question.id]

    const allHardId = `all-hard-${concept.id}`
    if (
      !fired.has(allHardId) &&
      activeTier === 'hard' &&
      byTier['hard'].length > 0 &&
      byTier['hard'].every(q => newSolvedHard.has(q.id))
    ) {
      return {
        milestoneId: allHardId,
        title: 'You can solve every kind of problem this concept asks.',
        body:  "You're ready for the exam on this one.",
      }
    }

    const integratesId = `integrates-${concept.id}-${question.id}`
    if (
      !fired.has(integratesId) &&
      activeTier === 'hard' &&
      question.integratesWith && question.integratesWith.length > 0
    ) {
      const otherNames = question.integratesWith
        .map(id => conceptTitles?.[id] ?? id.replace(/-/g, ' '))
        .join(' and ')
      return {
        milestoneId: integratesId,
        title: `You solved a problem that combines ${concept.title} with ${otherNames}.`,
        body:  'This synthesis is what separates strong HSC physics students from average ones.',
      }
    }

    const firstHardId = `first-hard-${concept.id}`
    if (
      !fired.has(firstHardId) &&
      activeTier === 'hard' &&
      solvedIds['hard'].size === 0
    ) {
      return {
        milestoneId: firstHardId,
        title: 'You solved an integration-level problem.',
        body:  'This is what HSC examiners are looking for.',
      }
    }

    const trapId = `caught-trap-${concept.id}-${question.id}`
    if (
      !fired.has(trapId) &&
      activeTier === 'easy' &&
      !attempts?.hasWrongAttempt &&
      question.options.some(o => !o.isCorrect && o.misconception)
    ) {
      const trapName = question.options.find(o => !o.isCorrect && o.misconception)?.misconception
      return {
        milestoneId: trapId,
        title: "You spotted the trap. Most students don't on first read.",
        body:  'This is the misconception that catches most students on HSC exam questions.',
        subtext: trapName,
      }
    }

    const recoverId = `recovered-${concept.id}-${question.id}`
    if (
      !fired.has(recoverId) &&
      attempts?.hasWrongAttempt &&
      attempts?.wrongMisconception
    ) {
      return {
        milestoneId: recoverId,
        title: `You spotted the "${attempts.wrongMisconception}" error.`,
        body:  'Recognising this trap is exactly what HSC markers reward.',
      }
    }

    return null
  }

  const pendingAdvanceRef = useRef<() => void>(() => {})

  function doAdvance() {
    setCelebration(null)

    if (qIdx < tierQuestions.length - 1) {
      setQuestionIdx(prev => ({ ...prev, [activeTier]: prev[activeTier] + 1 }))
      setSelected(prev => ({ ...prev, [activeTier]: null }))
    } else {
      const newCompleted = new Set(completedTiers).add(activeTier)
      setCompleted(newCompleted)

      if (activeTier === 'easy')   setDeepestTier(concept.id, 'easy')
      if (activeTier === 'medium') setDeepestTier(concept.id, 'medium')
      if (activeTier === 'hard')   setDeepestTier(concept.id, 'hard')

      const tierPos  = TIER_ORDER.indexOf(activeTier)
      const nextTier = TIER_ORDER[tierPos + 1]
      if (nextTier && byTier[nextTier].length > 0) {
        setUnlocked(prev => new Set([...prev, nextTier]))
      }

      const allDone = availableTiers.every(t => t === activeTier ? true : completedTiers.has(t))
      if (allDone || availableTiers.length === 1) {
        completeStage(concept.id, 'confront')
        onNext()
      }
    }
  }

  function handleSelect(opt: MisconceptionOption, i: number) {
    if (sel !== null) return

    if (!opt.isCorrect && !sessionAttempts[question.id]) {
      setSessionAttempts(prev => ({
        ...prev,
        [question.id]: {
          hasWrongAttempt: true,
          wrongMisconception: opt.misconception ?? null,
        },
      }))
    }

    setSelected(prev => ({ ...prev, [activeTier]: i }))
    recordMisconceptionAttempt(concept.id, question.id, opt.isCorrect)
  }

  function handleNext() {
    if (sel === null || !selectedOpt) return

    if (!selectedOpt.isCorrect) {
      setSelected(prev => ({ ...prev, [activeTier]: null }))
      return
    }

    const newSolved = new Set(solvedIds[activeTier]).add(question.id)
    setSolvedIds(prev => ({ ...prev, [activeTier]: newSolved }))

    const milestone = detectMilestone(
      activeTier === 'hard' ? newSolved : solvedIds['hard']
    )

    if (milestone) {
      unlockMilestone(concept.id, milestone.milestoneId)
      if (milestone.milestoneId === `all-hard-${concept.id}`) {
        setDeepestTier(concept.id, 'examReady')
      }
      pendingAdvanceRef.current = doAdvance
      setCelebration(milestone)
    } else {
      doAdvance()
    }
  }

  function handleCelebrationContinue() {
    pendingAdvanceRef.current()
  }

  if (!question) return null

  const tierSolved = solvedIds[activeTier]

  // Tier button styles
  function tierStyle(tier: Difficulty) {
    const locked   = !unlockedTiers.has(tier)
    const done     = completedTiers.has(tier)
    const active   = tier === activeTier

    if (active) return {
      background: '#1A2438', color: '#F5EFE0',
      border: '1.5px solid #1A2438', borderRadius: '3px', padding: '6px 14px',
      fontFamily: 'Newsreader, Georgia, serif', fontSize: '12px', fontWeight: 500,
    }
    if (locked) return {
      background: '#F0EAD8', color: 'rgba(26,36,56,0.30)',
      border: '1.5px solid rgba(26,36,56,0.12)', borderRadius: '3px', padding: '6px 14px',
      fontFamily: 'Newsreader, Georgia, serif', fontSize: '12px',
      cursor: 'not-allowed',
    }
    return {
      background: done ? '#EBE3D0' : '#F5EFE0', color: '#4A5568',
      border: '1.5px solid rgba(26,36,56,0.20)', borderRadius: '3px', padding: '6px 14px',
      fontFamily: 'Newsreader, Georgia, serif', fontSize: '12px',
      textDecoration: done ? 'line-through' : 'none',
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Equation reference */}
      <EquationTable concept={concept} />

      {/* Tier selector */}
      <div className="flex items-center gap-2 mb-6">
        {availableTiers.map(tier => {
          const locked = !unlockedTiers.has(tier)
          const done   = completedTiers.has(tier)
          return (
            <button
              key={tier}
              disabled={locked}
              onClick={() => setActiveTier(tier)}
              style={tierStyle(tier)}
            >
              {locked ? '— ' : done ? '✓ ' : ''}{TIER_LABELS[tier]}
            </button>
          )
        })}

        {completedTiers.size > 0 && !completedTiers.has(activeTier) && (
          <button
            onClick={() => { completeStage(concept.id, 'confront'); onNext() }}
            style={{
              marginLeft: 'auto',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '12px',
              color: '#8B96A8',
              background: 'none',
              border: 'none',
              padding: '4px 0',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.color = '#1A2438')}
            onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.color = '#8B96A8')}
          >
            Skip remaining →
          </button>
        )}
      </div>

      {/* Question progress bars */}
      <div className="flex items-center gap-2 mb-6">
        {tierQuestions.map((q, i) => (
          <div
            key={q.id}
            className="h-1 flex-1 rounded-full transition-colors"
            style={{
              background: tierSolved.has(q.id)
                ? '#1A2438'
                : i === qIdx
                ? '#8B96A8'
                : 'rgba(26,36,56,0.12)',
            }}
          />
        ))}
        <span
          style={{
            color: '#8B96A8',
            fontSize: '11px',
            marginLeft: '4px',
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          {qIdx + 1}/{tierQuestions.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeTier}-${question.id}`}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          {/* Tier pill */}
          <div className="flex items-center gap-2 mb-4">
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '2px',
                border: '1px solid rgba(26,36,56,0.20)',
                background: '#EBE3D0',
                color: '#4A5568',
                fontFamily: 'Caveat, cursive',
                fontSize: '13px',
              }}
            >
              {TIER_LABELS[activeTier]}
            </span>
          </div>

          {/* Question prompt */}
          <p
            style={{
              fontFamily: 'Newsreader, Georgia, serif',
              color: '#1A2438',
              fontSize: '18px',
              lineHeight: 1.72,
              marginBottom: '24px',
            }}
          >
            {question.prompt}
          </p>

          {/* Answer options */}
          {question.format === 'multipleChoice' && (
            <div className="space-y-3 mb-6">
              {question.options.map((opt, i) => {
                const isSelected  = sel === i
                const showResult  = sel !== null
                const isWrong     = showResult && isSelected && !opt.isCorrect
                const isRight     = showResult && isSelected && opt.isCorrect
                const showCorrect = showResult && !isSelected && opt.isCorrect

                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(opt, i)}
                    disabled={sel !== null}
                    className="w-full text-left relative"
                    style={{
                      padding: '12px 16px',
                      borderRadius: '2px',
                      border: isWrong
                        ? '1.5px solid rgba(185,28,28,0.5)'
                        : isRight
                        ? '1.5px solid rgba(26,36,56,0.45)'
                        : showCorrect
                        ? '1.5px solid rgba(26,36,56,0.25)'
                        : '1.5px solid rgba(26,36,56,0.18)',
                      background: isWrong
                        ? 'rgba(185,28,28,0.05)'
                        : isRight
                        ? '#EBE3D0'
                        : showCorrect
                        ? '#F0EADC'
                        : '#F5EFE0',
                      fontFamily: 'Newsreader, Georgia, serif',
                      fontSize: '15px',
                      color: isWrong ? '#B91C1C' : '#1A2438',
                      transition: 'border-color 0.15s, background 0.15s',
                    }}
                    onMouseEnter={e => {
                      if (sel === null) (e.currentTarget as HTMLButtonElement).style.background = '#EBE3D0'
                    }}
                    onMouseLeave={e => {
                      if (sel === null) (e.currentTarget as HTMLButtonElement).style.background = '#F5EFE0'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      {/* Letter label */}
                      <span
                        style={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: '11px',
                          color: isWrong ? '#B91C1C' : '#8B96A8',
                          flexShrink: 0,
                          marginTop: '2px',
                        }}
                      >
                        {String.fromCharCode(65 + i)}.
                      </span>

                      {/* Option text — with strikethrough if wrong */}
                      <span style={{ position: 'relative', flex: 1 }}>
                        {opt.text}
                        {/* Red-pen strikethrough on wrong selected answer */}
                        {isWrong && <StrikethroughSVG />}
                      </span>

                      {/* Checkmark on correct answer */}
                      {isRight && (
                        <span style={{ flexShrink: 0 }}>
                          <CheckmarkSVG />
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {/* Wrong-answer feedback — red pen treatment */}
          {selectedOpt && !isCorrect && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '16px 20px',
                marginBottom: '24px',
                borderRadius: '2px',
                border: '1.5px solid rgba(185,28,28,0.30)',
                background: 'rgba(185,28,28,0.04)',
              }}
            >
              {selectedOpt.misconception && (
                <p
                  style={{
                    fontFamily: 'Caveat, cursive',
                    fontSize: '15px',
                    color: '#B91C1C',
                    marginBottom: '6px',
                    fontWeight: 500,
                  }}
                >
                  ✗ {selectedOpt.misconception}
                </p>
              )}
              <p
                style={{
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontSize: '14px',
                  color: '#4A5568',
                  lineHeight: 1.65,
                }}
              >
                {selectedOpt.explanation}
              </p>
              <p
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '13px',
                  color: 'rgba(185,28,28,0.6)',
                  marginTop: '10px',
                }}
              >
                Try again — select the correct answer to continue.
              </p>
            </motion.div>
          )}

          {/* Correct feedback — annotation treatment */}
          {selectedOpt && isCorrect && !celebration && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '16px 20px',
                marginBottom: '24px',
                borderRadius: '2px',
                border: '1.5px solid rgba(26,36,56,0.20)',
                background: '#EBE3D0',
              }}
            >
              <p
                style={{
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontSize: '14px',
                  color: '#1A2438',
                  lineHeight: 1.65,
                }}
              >
                {selectedOpt.explanation}
              </p>
            </motion.div>
          )}

          {/* Celebration panel — taped-in treatment */}
          <AnimatePresence>
            {celebration && isCorrect && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                style={{
                  borderRadius: '2px',
                  border: '1.5px solid rgba(26,36,56,0.25)',
                  background: '#F5EFE0',
                  marginBottom: '24px',
                  overflow: 'hidden',
                  transform: 'rotate(0.3deg)',
                }}
              >
                <div style={{ padding: '24px 24px 16px' }}>
                  <p
                    style={{
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      fontSize: '1.3rem',
                      color: '#1A2438',
                      lineHeight: 1.3,
                      marginBottom: '10px',
                      fontWeight: 600,
                    }}
                  >
                    {celebration.title}
                  </p>
                  <p
                    style={{
                      fontFamily: 'Newsreader, Georgia, serif',
                      color: '#4A5568',
                      fontSize: '14px',
                      lineHeight: 1.65,
                    }}
                  >
                    {celebration.body}
                  </p>
                  {celebration.subtext && (
                    <p
                      style={{
                        marginTop: '10px',
                        fontFamily: 'Caveat, cursive',
                        fontSize: '14px',
                        color: '#8B96A8',
                        fontStyle: 'italic',
                      }}
                    >
                      The trap: {celebration.subtext}
                    </p>
                  )}
                </div>
                <div
                  style={{
                    borderTop: '1px dashed rgba(26,36,56,0.15)',
                    padding: '16px 24px',
                    background: '#EBE3D0',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'Caveat, cursive',
                      fontSize: '11px',
                      color: '#8B96A8',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      marginBottom: '6px',
                    }}
                  >
                    Why this answer is correct
                  </p>
                  <p
                    style={{
                      fontFamily: 'Newsreader, Georgia, serif',
                      color: '#1A2438',
                      fontSize: '14px',
                      lineHeight: 1.65,
                    }}
                  >
                    {selectedOpt?.explanation}
                  </p>
                </div>
                <div
                  style={{
                    padding: '14px 24px',
                    borderTop: '1px solid rgba(26,36,56,0.10)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    background: '#F5EFE0',
                  }}
                >
                  <button
                    onClick={handleCelebrationContinue}
                    style={{
                      padding: '9px 22px',
                      background: '#1A2438',
                      color: '#F5EFE0',
                      fontFamily: 'Newsreader, Georgia, serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      border: '1.5px solid #1A2438',
                      borderRadius: '3px',
                    }}
                  >
                    Continue →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Normal continue/try-again button */}
          {selectedOpt && !celebration && (
            <button
              onClick={handleNext}
              style={{
                width: '100%',
                padding: '11px 0',
                background: isCorrect ? '#1A2438' : '#EBE3D0',
                color: isCorrect ? '#F5EFE0' : '#4A5568',
                fontFamily: 'Newsreader, Georgia, serif',
                fontSize: '14px',
                fontWeight: 500,
                border: isCorrect ? '1.5px solid #1A2438' : '1.5px solid rgba(26,36,56,0.20)',
                borderRadius: '3px',
                transition: 'background 0.15s',
              }}
            >
              {isCorrect
                ? qIdx < tierQuestions.length - 1
                  ? 'Next question →'
                  : completedTiers.size === 0 && availableTiers.length > 1
                  ? 'Tier complete — unlock next →'
                  : 'Continue to Explain →'
                : 'Try again'}
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
