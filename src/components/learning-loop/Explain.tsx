import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Concept } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'

type Props = { concept: Concept; onNext: () => void }

function buildPrompt(concept: Concept, explanation: string): string {
  const equationLines = concept.equations
    .map(e => `- ${e.plainEnglish} (${e.latex})`)
    .join('\n')

  const misconceptionLines = concept.questions
    .flatMap(m => m.options.filter(o => !o.isCorrect && o.misconception).map(o => o.misconception!))
    .filter(Boolean)
    .map(m => `- ${m}`)
    .join('\n')

  return `I just wrote an explanation of "${concept.title}" for my Year 12 HSC Physics study. Please review it for:

1. Correctness — are my physics claims accurate?
2. Completeness — did I cover the key ideas?
3. Conceptual depth — did I explain why, not just what?
4. Misconceptions — did I accidentally restate any common wrong ideas?
5. Clarity — is it understandable without jargon?

Give me a score out of 10 on each, and specific feedback I can act on.

Context — this concept covers: ${concept.summary}

Key equations:
${equationLines}

Common misconceptions to check for:
${misconceptionLines}

My explanation:
"""
${explanation}
"""`
}

const INK_BTN = {
  background: '#1A2438',
  color: '#F5EFE0',
  fontFamily: 'Newsreader, Georgia, serif',
  fontSize: '14px',
  fontWeight: 500 as const,
  border: '1.5px solid #1A2438',
  borderRadius: '3px',
  transition: 'background 0.15s',
}

export default function Explain({ concept, onNext }: Props) {
  const { progress, saveExplanation, completeStage, saveAIFeedback } = useProgressStore()
  const cp = progress[concept.id]

  const savedExplanation = cp?.explanation ?? ''
  const savedFeedback    = cp?.aiFeedback ?? ''
  const isAlreadyLocked  = cp?.stagesCompleted.includes('explain') ?? false

  const [phase, setPhase]                 = useState<'writing' | 'locked'>(isAlreadyLocked ? 'locked' : 'writing')
  const [text, setText]                   = useState(savedExplanation)
  const [feedbackDraft, setFeedbackDraft] = useState('')
  const [feedbackSaved, setFeedbackSaved] = useState(savedFeedback.length > 0)
  const [copied, setCopied]               = useState(false)

  const charCount = text.trim().length
  const canSubmit = charCount >= 100

  function handleDraftSave() { saveExplanation(concept.id, text) }

  function handleSubmit() {
    saveExplanation(concept.id, text)
    completeStage(concept.id, 'explain')
    setPhase('locked')
  }

  function handleSaveFeedback() {
    const trimmed = feedbackDraft.trim()
    if (!trimmed) return
    saveAIFeedback(concept.id, trimmed)
    setFeedbackSaved(true)
  }

  async function handleCopy() {
    const prompt = buildPrompt(concept, text || savedExplanation)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const displayedExplanation = phase === 'locked' ? (savedExplanation || text) : text
  const displayedFeedback    = feedbackSaved ? (cp?.aiFeedback ?? feedbackDraft) : ''
  const prompt               = buildPrompt(concept, displayedExplanation)

  // ── Writing phase ──────────────────────────────────────────────
  if (phase === 'writing') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '1.9rem',
            color: '#1A2438',
            marginBottom: '8px',
            letterSpacing: '-0.015em',
            fontWeight: 600,
          }}
        >
          Explain it yourself
        </h2>
        <p
          style={{
            color: '#4A5568',
            fontSize: '15px',
            marginBottom: '24px',
            lineHeight: 1.72,
            fontFamily: 'Newsreader, Georgia, serif',
          }}
        >
          Explain it as if you were teaching someone who's never seen it. No jargon.
          If you can't say it clearly, you don't understand it yet.
        </p>

        <div className="relative">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onBlur={handleDraftSave}
            rows={7}
            placeholder="Start writing here…"
            style={{
              width: '100%',
              background: '#FAF6EE',
              border: '1.5px solid rgba(26,36,56,0.25)',
              borderRadius: '2px',
              padding: '14px 16px',
              color: '#1A2438',
              fontSize: '15px',
              lineHeight: 1.72,
              fontFamily: 'Newsreader, Georgia, serif',
              resize: 'none',
              outline: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = 'rgba(26,36,56,0.50)' }}
            onBlurCapture={e => { e.currentTarget.style.borderColor = 'rgba(26,36,56,0.25)' }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '12px',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
              color: canSubmit ? '#1A2438' : '#8B96A8',
            }}
          >
            {charCount} / 100
          </span>
        </div>

        {!canSubmit && (
          <p
            style={{
              color: '#8B96A8',
              fontSize: '12px',
              marginTop: '6px',
              fontFamily: 'Caveat, cursive',
            }}
          >
            Write at least 100 characters to submit.
          </p>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={handleDraftSave}
            style={{
              padding: '9px 18px',
              background: '#EBE3D0',
              color: '#4A5568',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              border: '1.5px solid rgba(26,36,56,0.18)',
              borderRadius: '3px',
            }}
          >
            Save draft
          </button>
          <button
            disabled={!canSubmit}
            onClick={handleSubmit}
            style={{
              ...INK_BTN,
              marginLeft: 'auto',
              padding: '9px 22px',
              opacity: canSubmit ? 1 : 0.4,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
            }}
          >
            Submit explanation →
          </button>
        </div>
      </div>
    )
  }

  // ── Locked phase ───────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Locked explanation */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: '1.9rem',
              color: '#1A2438',
              letterSpacing: '-0.015em',
              fontWeight: 600,
            }}
          >
            Your explanation
          </h2>
          <span
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '14px',
              color: '#4A5568',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#1A2438', display: 'inline-block' }} />
            Submitted
          </span>
        </div>
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '13px',
            color: '#8B96A8',
            marginBottom: '14px',
          }}
        >
          Your explanation is saved. Read it back in a week — you'll learn more from that than from anything else.
        </p>
        <div
          style={{
            borderRadius: '2px',
            border: '1.5px solid rgba(26,36,56,0.20)',
            padding: '18px 20px',
            color: '#1A2438',
            fontSize: '15px',
            lineHeight: 1.72,
            whiteSpace: 'pre-wrap',
            fontFamily: 'Newsreader, Georgia, serif',
            background: '#FAF6EE',
          }}
        >
          {displayedExplanation}
        </div>
      </div>

      {/* AI feedback panel — taped-in treatment */}
      {!feedbackSaved && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            border: '1.5px solid rgba(26,36,56,0.22)',
            borderRadius: '2px',
            overflow: 'hidden',
            transform: 'rotate(-0.4deg)',
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid rgba(26,36,56,0.12)',
              background: '#EBE3D0',
            }}
          >
            <h3
              style={{
                fontFamily: 'Newsreader, Georgia, serif',
                color: '#1A2438',
                fontWeight: 500,
                fontSize: '15px',
                marginBottom: '4px',
              }}
            >
              Get AI feedback on your explanation
            </h3>
            <p
              style={{
                fontFamily: 'Caveat, cursive',
                color: '#8B96A8',
                fontSize: '14px',
              }}
            >
              Copy the prompt below, paste it into any AI assistant, then paste the response back here.
            </p>
          </div>

          <div style={{ padding: '18px 20px', background: '#F5EFE0' }}>
            <div className="flex items-center justify-between mb-2">
              <span
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '11px',
                  color: '#8B96A8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                Prompt to copy
              </span>
              <button
                onClick={handleCopy}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '2px',
                  fontSize: '12px',
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontWeight: 500,
                  border: copied
                    ? '1.5px solid rgba(26,36,56,0.35)'
                    : '1.5px solid rgba(26,36,56,0.20)',
                  background: copied ? '#EBE3D0' : '#F5EFE0',
                  color: '#1A2438',
                  transition: 'all 0.15s',
                }}
              >
                {copied ? '✓ Copied!' : '⎘ Copy prompt for AI review'}
              </button>
            </div>
            <pre
              style={{
                color: '#4A5568',
                fontSize: '11px',
                lineHeight: 1.65,
                maxHeight: '140px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                fontFamily: '"JetBrains Mono", monospace',
                background: 'rgba(26,36,56,0.04)',
                borderRadius: '2px',
                padding: '12px 14px',
                marginBottom: '10px',
                userSelect: 'all',
              }}
            >
              {prompt}
            </pre>
            <p
              style={{
                fontFamily: 'Caveat, cursive',
                color: '#8B96A8',
                fontSize: '13px',
                fontStyle: 'italic',
                paddingBottom: '4px',
              }}
            >
              Be honest with the AI — paste your real attempt, even if you're unsure.
            </p>
          </div>

          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid rgba(26,36,56,0.10)',
              background: '#EBE3D0',
            }}
          >
            <label
              style={{
                fontFamily: 'Caveat, cursive',
                fontSize: '12px',
                color: '#8B96A8',
                display: 'block',
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Paste AI response here{' '}
              <span style={{ textTransform: 'none', letterSpacing: 0, color: '#8B96A8', opacity: 0.7 }}>
                (optional)
              </span>
            </label>
            <textarea
              value={feedbackDraft}
              onChange={e => setFeedbackDraft(e.target.value)}
              rows={5}
              placeholder="Paste the AI's response here…"
              style={{
                width: '100%',
                background: '#F5EFE0',
                border: '1.5px solid rgba(26,36,56,0.20)',
                borderRadius: '2px',
                padding: '10px 12px',
                color: '#1A2438',
                fontSize: '14px',
                lineHeight: 1.65,
                resize: 'none',
                outline: 'none',
                fontFamily: 'Newsreader, Georgia, serif',
              }}
            />
            <div className="flex gap-2 mt-2">
              <button
                disabled={!feedbackDraft.trim()}
                onClick={handleSaveFeedback}
                style={{
                  padding: '9px 18px',
                  fontSize: '14px',
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontWeight: 500,
                  border: '1.5px solid rgba(26,36,56,0.20)',
                  borderRadius: '3px',
                  background: feedbackDraft.trim() ? '#1A2438' : '#F0EAD8',
                  color: feedbackDraft.trim() ? '#F5EFE0' : '#8B96A8',
                  opacity: feedbackDraft.trim() ? 1 : 0.5,
                  cursor: feedbackDraft.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                Save feedback
              </button>
              <button
                onClick={onNext}
                style={{ ...INK_BTN, marginLeft: 'auto', padding: '9px 22px' }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
              >
                Continue →
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Saved feedback */}
      <AnimatePresence>
        {feedbackSaved && displayedFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              border: '1.5px solid rgba(26,36,56,0.22)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                background: '#EBE3D0',
                padding: '14px 20px',
                borderBottom: '1px solid rgba(26,36,56,0.10)',
              }}
            >
              <h3
                style={{
                  fontFamily: 'Newsreader, Georgia, serif',
                  color: '#1A2438',
                  fontWeight: 500,
                  fontSize: '15px',
                }}
              >
                AI feedback
              </h3>
              {cp?.feedbackAddedAt && (
                <p
                  style={{
                    fontFamily: 'Caveat, cursive',
                    color: '#8B96A8',
                    fontSize: '13px',
                    marginTop: '2px',
                  }}
                >
                  Saved {new Date(cp.feedbackAddedAt).toLocaleDateString()}
                </p>
              )}
            </div>
            <div style={{ padding: '16px 20px', background: '#F5EFE0' }}>
              <p
                style={{
                  fontFamily: 'Newsreader, Georgia, serif',
                  color: '#1A2438',
                  fontSize: '14px',
                  lineHeight: 1.72,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {displayedFeedback}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          style={{ ...INK_BTN, padding: '10px 24px' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
        >
          Continue to Connect →
        </button>
      </div>
    </div>
  )
}
