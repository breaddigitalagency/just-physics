import type { Concept } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import CapabilityPanel from '@/components/concept/CapabilityPanel'

type Props = { concept: Concept }

export default function Revisit({ concept }: Props) {
  const { completeStage, progress } = useProgressStore()
  const navigate = useNavigate()
  const cp = progress[concept.id]

  useEffect(() => {
    completeStage(concept.id, 'revisit')
  }, [concept.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const stagesCompleted = cp?.stagesCompleted?.length ?? 0
  const isFullyDone = stagesCompleted >= 6

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      {/* Header */}
      <div className="text-center mb-10">
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '2.8rem',
            color: '#8B96A8',
            marginBottom: '20px',
            userSelect: 'none',
            lineHeight: 1,
          }}
        >
          {isFullyDone ? '✦' : '◎'}
        </div>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '2rem',
            color: '#1A2438',
            marginBottom: '10px',
            letterSpacing: '-0.018em',
            fontWeight: 600,
          }}
        >
          {isFullyDone ? 'Concept complete' : 'Almost there'}
        </h2>
        <p
          style={{
            fontFamily: 'Newsreader, Georgia, serif',
            color: '#4A5568',
            fontSize: '15px',
            lineHeight: 1.72,
          }}
        >
          {isFullyDone
            ? "Come back to this in a week. You'll see what stayed."
            : `Finish any remaining stages for ${concept.title} to mark it complete.`}
        </p>
      </div>

      {/* Capability panel */}
      {isFullyDone && (
        <CapabilityPanel concept={concept} progress={cp} />
      )}

      {/* Saved explanation */}
      {cp?.explanation && (
        <div
          style={{
            background: '#EBE3D0',
            border: '1.5px solid rgba(26,36,56,0.18)',
            borderRadius: '2px',
            padding: '16px 20px',
            marginBottom: '24px',
          }}
        >
          <p
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '11px',
              color: '#8B96A8',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '8px',
            }}
          >
            Your explanation
          </p>
          <p
            style={{
              fontFamily: 'Newsreader, Georgia, serif',
              color: '#1A2438',
              fontSize: '14px',
              lineHeight: 1.72,
              fontStyle: 'italic',
            }}
          >
            "{cp.explanation}"
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          onClick={() => navigate('/')}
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
          Back to concepts
        </button>
      </div>
    </div>
  )
}
