import type { Concept, DeepTier } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'

type Props = { concept: Concept }

const TIER_LABEL: Record<DeepTier, string> = {
  easy:      'Concept check',
  medium:    'Application',
  hard:      'Integration',
  examReady: 'Exam-ready',
}

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  if (totalSeconds < 60) return 'less than a minute'
  const minutes = Math.floor(totalSeconds / 60)
  if (minutes < 90) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rem   = minutes % 60
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`
}

export default function ConceptStats({ concept }: Props) {
  const { progress } = useProgressStore()
  const cp = progress[concept.id]

  if (!cp || cp.stagesCompleted.length === 0) return null

  const timeStr = formatTime(cp.activeTimeMs ?? 0)
  const deepest = cp.deepestTierReached ?? 'easy'
  const hardQs  = concept.questions.filter(q => q.difficulty === 'hard')
  const solvedSet = new Set(
    (cp.misconceptionHistory ?? [])
      .filter(h => h.correctOnAttempt !== null && hardQs.some(q => q.id === h.questionId))
      .map(h => h.questionId)
  )

  return (
    <div
      style={{
        borderTop: '1px solid rgba(26,36,56,0.12)',
        padding: '8px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        flexWrap: 'wrap',
        background: '#EBE3D0',
      }}
    >
      <span
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '10px',
          color: '#8B96A8',
          letterSpacing: '0.02em',
        }}
      >
        Time: {timeStr}
        {deepest !== 'easy' && (
          <span style={{ color: '#4A5568' }}> · {TIER_LABEL[deepest]} level</span>
        )}
        {deepest === 'easy' && (
          <span style={{ color: '#8B96A8' }}> · {TIER_LABEL[deepest]} depth</span>
        )}
      </span>

      {hardQs.length > 0 && solvedSet.size > 0 && (
        <span
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            color: '#8B96A8',
            marginLeft: '12px',
          }}
        >
          · {solvedSet.size}/{hardQs.length} integration questions solved
        </span>
      )}
    </div>
  )
}
