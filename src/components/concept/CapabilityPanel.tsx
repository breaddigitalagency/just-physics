import { InlineMath } from 'react-katex'
import 'katex/dist/katex.min.css'
import type { Concept, ConceptProgress } from '@/lib/types'

type Props = {
  concept: Concept
  progress: ConceptProgress | undefined
}

export default function CapabilityPanel({ concept, progress }: Props) {
  if (!progress) return null

  const derivableEqs = concept.equations.filter(eq => eq.derivation && eq.derivation.length > 0)

  const misconceptions = new Set<string>()
  for (const q of concept.questions) {
    for (const opt of q.options) {
      if (!opt.isCorrect && opt.misconception) misconceptions.add(opt.misconception)
    }
  }

  const deep = progress.deepestTierReached
  const canSolveIntegration = deep === 'hard' || deep === 'examReady'
  const canSolveApplication = deep === 'medium' || canSolveIntegration

  const items: { key: string; text: React.ReactNode }[] = []

  for (const eq of derivableEqs) {
    items.push({
      key: `derive-${eq.id}`,
      text: (
        <>
          Derive{' '}
          <span style={{ color: '#1A2438', fontWeight: 500 }}>
            <InlineMath math={eq.latex} />
          </span>
          .
        </>
      ),
    })
  }

  if (canSolveIntegration) {
    items.push({
      key: 'solve-integration',
      text: (
        <>
          Solve <span style={{ color: '#1A2438', fontWeight: 500 }}>{concept.title}</span> problems at the integration level.
        </>
      ),
    })
  } else if (canSolveApplication) {
    items.push({
      key: 'solve-application',
      text: (
        <>
          Solve <span style={{ color: '#1A2438', fontWeight: 500 }}>{concept.title}</span> application problems.
        </>
      ),
    })
  }

  if (misconceptions.size > 0) {
    items.push({
      key: 'misconceptions',
      text: (
        <>
          Recognise <span style={{ color: '#1A2438', fontWeight: 500 }}>{misconceptions.size}</span> common misconception{misconceptions.size === 1 ? '' : 's'} on this topic.
        </>
      ),
    })
  }

  if (items.length === 0) return null

  return (
    <div
      style={{
        border: '1.5px solid rgba(26,36,56,0.20)',
        borderRadius: '2px',
        overflow: 'hidden',
        marginBottom: '28px',
        background: '#EBE3D0',
      }}
    >
      <div
        style={{
          padding: '14px 20px 10px',
          borderBottom: '1px dashed rgba(26,36,56,0.15)',
        }}
      >
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '12px',
            color: '#8B96A8',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          You can now
        </p>
      </div>
      <ul style={{ padding: '16px 20px', listStyle: 'none', margin: 0 }}>
        {items.map(item => (
          <li
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              color: '#4A5568',
              lineHeight: 1.65,
              marginBottom: '10px',
            }}
          >
            <span
              style={{
                fontFamily: 'Caveat, cursive',
                color: '#8B96A8',
                flexShrink: 0,
                marginTop: '1px',
              }}
            >
              →
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
