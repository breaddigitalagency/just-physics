import type { Concept } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import Mark from '@/components/brand/Mark'

type Props = { concept: Concept; onNext: () => void }

const HINTS: Record<string, string[]> = {
  'projectile-motion': [
    'Start by clicking "Reveal layer" to build up the diagram one piece at a time.',
    'Once velocity components appear, try isolating vₓ — what stays constant throughout the flight?',
    'Scrub the timeline and watch vᵧ change. At the peak, what is vᵧ exactly?',
  ],
}

export default function Visualize({ concept, onNext }: Props) {
  const { completeStage } = useProgressStore()
  const { Simulation } = concept
  const hints = HINTS[concept.id] ?? []

  function handleDone() {
    completeStage(concept.id, 'visualize')
    onNext()
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_268px] gap-6">
      {/* Sim — notebook-frame treatment */}
      <div className="relative">
        {/* Small Mark in corner — faint */}
        <div className="absolute top-3 left-3 z-10 pointer-events-none">
          <Mark size="xs" opacity={0.15} color="#1A2438" />
        </div>

        {/* Diagram frame — looks like a boxed figure on paper */}
        <div
          style={{
            border: '1.5px solid rgba(26,36,56,0.35)',
            borderRadius: '2px',
            background: '#FAF6EE',
            padding: '2px',
            position: 'relative',
          }}
        >
          <Simulation />

          {/* Fig label in corner — handwriting */}
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '14px',
              fontFamily: 'Caveat, cursive',
              fontSize: '13px',
              color: 'rgba(26,36,56,0.45)',
              pointerEvents: 'none',
            }}
          >
            Fig. 1 — {concept.title}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="flex flex-col gap-5">
        <div>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: '1.65rem',
              color: '#1A2438',
              marginBottom: '8px',
              lineHeight: 1.15,
              letterSpacing: '-0.015em',
              fontWeight: 600,
            }}
          >
            {concept.title}
          </h2>
          <p
            style={{
              color: '#4A5568',
              fontSize: '14px',
              lineHeight: 1.72,
              fontFamily: 'Newsreader, Georgia, serif',
            }}
          >
            {concept.summary}
          </p>
        </div>

        {hints.length > 0 && (
          <div
            style={{
              border: '1.5px solid rgba(26,36,56,0.18)',
              borderRadius: '2px',
              background: '#EBE3D0',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 16px 12px' }}>
              <p
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '12px',
                  color: '#8B96A8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '12px',
                }}
              >
                What to try
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {hints.map((h, i) => (
                  <li
                    key={i}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginBottom: i < hints.length - 1 ? '12px' : 0,
                      alignItems: 'flex-start',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'Caveat, cursive',
                        fontSize: '14px',
                        color: '#8B96A8',
                        flexShrink: 0,
                        marginTop: '1px',
                        fontWeight: 500,
                      }}
                    >
                      {i + 1}.
                    </span>
                    <span
                      style={{
                        fontFamily: 'Newsreader, Georgia, serif',
                        fontSize: '13px',
                        color: '#4A5568',
                        lineHeight: 1.65,
                      }}
                    >
                      {h}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <button
          onClick={handleDone}
          style={{
            marginTop: 'auto',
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
          Continue →
        </button>
      </div>
    </div>
  )
}
