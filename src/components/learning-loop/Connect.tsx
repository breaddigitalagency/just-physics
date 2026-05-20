import type { Concept } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import { useNavigate } from 'react-router-dom'

type Props = { concept: Concept; onNext: () => void }

export default function Connect({ concept, onNext }: Props) {
  const { completeStage } = useProgressStore()
  const navigate = useNavigate()

  function handleDone() {
    completeStage(concept.id, 'connect')
    onNext()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h2
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '1.9rem',
          color: '#1A2438',
          marginBottom: '6px',
          letterSpacing: '-0.015em',
          fontWeight: 600,
        }}
      >
        Connections
      </h2>
      <p
        style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '15px',
          color: '#8B96A8',
          marginBottom: '28px',
        }}
      >
        Physics holds together. Here's how this concept connects to others.
      </p>

      {/* Connections as marginalia-style cards */}
      <div className="space-y-4 mb-8">
        {concept.connections.map((conn, idx) => (
          <div
            key={conn.toConceptId}
            style={{
              background: '#F5EFE0',
              border: '1.5px solid rgba(26,36,56,0.18)',
              borderRadius: '2px',
              padding: '18px 20px',
              /* Slight rotation for marginalia feel — alternating */
              transform: idx % 2 === 0 ? 'rotate(0.15deg)' : 'rotate(-0.2deg)',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'rotate(0deg)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = idx % 2 === 0 ? 'rotate(0.15deg)' : 'rotate(-0.2deg)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div style={{ flex: 1 }}>
                {/* Connection title */}
                <p
                  style={{
                    fontFamily: 'Newsreader, Georgia, serif',
                    color: '#1A2438',
                    fontWeight: 500,
                    fontSize: '15px',
                    marginBottom: '6px',
                  }}
                >
                  {conn.title}
                </p>
                {/* Description in serif body */}
                <p
                  style={{
                    fontFamily: 'Newsreader, Georgia, serif',
                    color: '#4A5568',
                    fontSize: '14px',
                    lineHeight: 1.65,
                  }}
                >
                  {conn.description}
                </p>
                {/* Handwritten margin note pointing at concept name */}
                <p
                  style={{
                    fontFamily: 'Caveat, cursive',
                    fontSize: '13px',
                    color: '#8B96A8',
                    marginTop: '8px',
                  }}
                >
                  → see {conn.toConceptId.replace(/-/g, ' ')}
                </p>
              </div>
              <button
                onClick={() => navigate(`/concept/${conn.toConceptId}`)}
                style={{
                  flexShrink: 0,
                  padding: '7px 14px',
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontSize: '12px',
                  fontWeight: 500,
                  background: '#EBE3D0',
                  border: '1.5px solid rgba(26,36,56,0.20)',
                  borderRadius: '2px',
                  color: '#1A2438',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.background = '#1A2438'
                  ;(e.currentTarget as HTMLButtonElement).style.color = '#F5EFE0'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.background = '#EBE3D0'
                  ;(e.currentTarget as HTMLButtonElement).style.color = '#1A2438'
                }}
              >
                Explore →
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleDone}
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
        Continue →
      </button>
    </div>
  )
}
