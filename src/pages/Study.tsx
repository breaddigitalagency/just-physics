import { useEffect } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useProgressStore } from '@/lib/progress'
import projectileMotion from '@/concepts/projectile-motion'
import photoelectricEffect from '@/concepts/photoelectric-effect'
import type { Concept, DeepTier } from '@/lib/types'

const ALL_CONCEPTS: Concept[] = [projectileMotion, photoelectricEffect]

const STAGE_LABELS = ['Visualise', 'Derive', 'Confront', 'Explain', 'Connect', 'Revisit']
const STAGE_IDS    = ['visualize', 'derive', 'confront', 'explain', 'connect', 'revisit']

const TIER_LABEL: Record<DeepTier, string> = {
  easy:      'Concept check',
  medium:    'Application',
  hard:      'Integration',
  examReady: 'Exam-ready',
}

function formatTime(ms: number): string {
  const min = Math.floor(ms / 60000)
  if (min < 1) return 'less than a minute'
  if (min < 90) return `${min} min`
  return `${Math.floor(min / 60)}h ${min % 60}m`
}

function currentStageName(stagesCompleted: string[]): string {
  for (let i = STAGE_IDS.length - 1; i >= 0; i--) {
    if (stagesCompleted.includes(STAGE_IDS[i])) {
      return i === STAGE_IDS.length - 1 ? 'Complete' : STAGE_LABELS[i + 1]
    }
  }
  return STAGE_LABELS[0]
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const diff = Math.floor((today.getTime() - d.getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
}

export default function Study() {
  const navigate = useNavigate()
  const { progress } = useProgressStore()

  useEffect(() => { document.title = 'Your study — Just Physics' }, [])

  const hasAnyProgress = Object.values(progress).some(cp => cp.stagesCompleted.length > 0)
  if (!hasAnyProgress) return <Navigate to="/" replace />

  const withProgress = ALL_CONCEPTS
    .filter(c => (progress[c.id]?.stagesCompleted.length ?? 0) > 0)
    .sort((a, b) =>
      new Date(progress[b.id]?.lastVisited ?? 0).getTime() -
      new Date(progress[a.id]?.lastVisited ?? 0).getTime()
    )

  const completed  = withProgress.filter(c => progress[c.id]?.stagesCompleted.length === 6)
  const inProgress = withProgress.filter(c => (progress[c.id]?.stagesCompleted.length ?? 0) < 6)

  const lastConcept  = withProgress[0]
  const lastProgress = lastConcept ? progress[lastConcept.id] : undefined

  let derivedCount = 0
  let integrationSolvedCount = 0
  const misconceptionsSet = new Set<string>()
  for (const concept of ALL_CONCEPTS) {
    const cp = progress[concept.id]
    if (!cp) continue
    if (cp.stagesCompleted.includes('derive')) {
      derivedCount += concept.equations.filter(eq => (eq.derivation?.length ?? 0) > 0).length
    }
    const hardIds = new Set(concept.questions.filter(q => q.difficulty === 'hard').map(q => q.id))
    for (const h of cp.misconceptionHistory) {
      if (hardIds.has(h.questionId) && h.correctOnAttempt !== null) integrationSolvedCount++
      const q = concept.questions.find(q => q.id === h.questionId)
      if (q) {
        for (const opt of q.options) {
          if (!opt.isCorrect && opt.misconception) misconceptionsSet.add(`${concept.id}:${opt.misconception}`)
        }
      }
    }
  }

  const capabilityParts: string[] = []
  if (derivedCount > 0)
    capabilityParts.push(`${derivedCount} equation${derivedCount === 1 ? '' : 's'} derived`)
  if (integrationSolvedCount > 0)
    capabilityParts.push(`${integrationSolvedCount} integration-level problem${integrationSolvedCount === 1 ? '' : 's'} solved`)
  if (misconceptionsSet.size > 0)
    capabilityParts.push(`${misconceptionsSet.size} misconception${misconceptionsSet.size === 1 ? '' : 's'} confronted`)

  const serif: React.CSSProperties = { fontFamily: 'Newsreader, Georgia, serif' }
  const display: React.CSSProperties = { fontFamily: '"Cormorant Garamond", Georgia, serif' }
  const hand: React.CSSProperties = { fontFamily: 'Caveat, cursive' }
  const mono: React.CSSProperties = { fontFamily: '"JetBrains Mono", monospace' }

  return (
    <div style={{ color: '#1A2438', minHeight: 'calc(100vh - 64px)' }}>
      <div className="max-w-3xl mx-auto px-6 py-14">
        <div style={{ marginBottom: '36px' }}>
          <h1
            style={{
              ...display,
              color: '#1A2438',
              fontSize: 'clamp(1.8rem, 4vw, 2.4rem)',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              marginBottom: '4px',
            }}
          >
            Your study.
          </h1>
          <p style={{ ...hand, color: '#8B96A8', fontSize: '16px' }}>
            Where you left off.
          </p>
        </div>

        {/* Continue card */}
        {lastConcept && lastProgress && (
          <div
            style={{
              border: '1.5px solid rgba(26,36,56,0.20)',
              borderRadius: '2px',
              padding: '22px 24px',
              marginBottom: '32px',
              background: '#EBE3D0',
            }}
          >
            <p style={{ ...hand, fontSize: '12px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              Continue where you left off
            </p>
            <div className="flex items-start justify-between gap-6 flex-wrap">
              <div>
                <h2
                  style={{ ...serif, color: '#1A2438', fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}
                >
                  {lastConcept.title}
                </h2>
                <p style={{ ...mono, fontSize: '10px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                  {currentStageName(lastProgress.stagesCompleted)} · {lastProgress.stagesCompleted.length}/6 stages
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ ...mono, fontSize: '10px', color: '#8B96A8' }}>
                    {formatTime(lastProgress.activeTimeMs ?? 0)} on this concept
                  </span>
                  {lastProgress.deepestTierReached && (
                    <span style={{ ...mono, fontSize: '10px', color: '#4A5568' }}>
                      {TIER_LABEL[lastProgress.deepestTierReached]}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => navigate(`/concept/${lastConcept.id}`)}
                style={{
                  padding: '10px 22px',
                  background: '#1A2438',
                  color: '#F5EFE0',
                  ...serif,
                  fontSize: '14px',
                  fontWeight: 500,
                  border: '1.5px solid #1A2438',
                  borderRadius: '3px',
                  flexShrink: 0,
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1B2845' }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1A2438' }}
              >
                Resume
              </button>
            </div>
          </div>
        )}

        {/* Capability summary */}
        {capabilityParts.length > 0 && (
          <div
            style={{
              border: '1.5px solid rgba(26,36,56,0.12)',
              borderRadius: '2px',
              padding: '16px 22px',
              marginBottom: '32px',
              background: '#F5EFE0',
            }}
          >
            <p style={{ ...hand, fontSize: '12px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              What you can do
            </p>
            <p style={{ ...serif, color: '#4A5568', fontSize: '15px', lineHeight: 1.7 }}>
              {capabilityParts.join('. ')}.
            </p>
          </div>
        )}

        {/* In-progress concepts */}
        {inProgress.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <p style={{ ...hand, fontSize: '12px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              In progress
            </p>
            <div className="space-y-3">
              {inProgress.map(concept => {
                const cp = progress[concept.id]!
                return (
                  <Link
                    key={concept.id}
                    to={`/concept/${concept.id}`}
                    style={{
                      display: 'block',
                      border: '1.5px solid rgba(26,36,56,0.15)',
                      borderRadius: '2px',
                      padding: '16px 20px',
                      background: '#EBE3D0',
                      textDecoration: 'none',
                      transition: 'border-color 0.15s',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(26,36,56,0.35)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(26,36,56,0.15)' }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div style={{ minWidth: 0 }}>
                        <p style={{ ...serif, color: '#1A2438', fontSize: '15px', fontWeight: 500, marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {concept.title}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ ...mono, fontSize: '10px', color: '#8B96A8' }}>{cp.stagesCompleted.length}/6 stages</span>
                          <span style={{ color: '#8B96A8' }}>·</span>
                          <span style={{ ...mono, fontSize: '10px', color: '#8B96A8' }}>{formatDate(cp.lastVisited)}</span>
                          {cp.deepestTierReached !== 'easy' && (
                            <>
                              <span style={{ color: '#8B96A8' }}>·</span>
                              <span style={{ ...mono, fontSize: '10px', color: '#4A5568' }}>
                                {TIER_LABEL[cp.deepestTierReached]}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div
                        style={{
                          width: '80px',
                          height: '3px',
                          background: 'rgba(26,36,56,0.12)',
                          borderRadius: '9999px',
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            borderRadius: '9999px',
                            width: `${Math.round((cp.stagesCompleted.length / 6) * 100)}%`,
                            background: '#1A2438',
                          }}
                        />
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Completed concepts */}
        {completed.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <p style={{ ...hand, fontSize: '12px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              Complete
            </p>
            <div className="space-y-3">
              {completed.map(concept => {
                const cp = progress[concept.id]!
                return (
                  <Link
                    key={concept.id}
                    to={`/concept/${concept.id}`}
                    style={{
                      display: 'block',
                      border: '1.5px solid rgba(26,36,56,0.10)',
                      borderRadius: '2px',
                      padding: '16px 20px',
                      background: '#F5EFE0',
                      textDecoration: 'none',
                      transition: 'border-color 0.15s',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(26,36,56,0.25)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(26,36,56,0.10)' }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p style={{ ...serif, color: '#4A5568', fontSize: '15px', marginBottom: '4px' }}>
                          {concept.title}
                        </p>
                        <p style={{ ...mono, fontSize: '10px', color: '#8B96A8' }}>
                          All stages complete · {formatDate(cp.lastVisited)}
                        </p>
                      </div>
                      <span
                        style={{
                          ...mono,
                          fontSize: '10px',
                          color: cp.deepestTierReached === 'examReady' ? '#B91C1C' : '#4A5568',
                          flexShrink: 0,
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                        }}
                      >
                        {TIER_LABEL[cp.deepestTierReached]}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Browse all */}
        <div style={{ borderTop: '1px solid rgba(26,36,56,0.10)', paddingTop: '28px' }}>
          <Link
            to="/concepts"
            style={{
              ...serif,
              fontSize: '14px',
              color: '#8B96A8',
              textDecoration: 'none',
              borderBottom: '1px solid rgba(26,36,56,0.15)',
              paddingBottom: '1px',
            }}
          >
            Browse all concepts →
          </Link>
        </div>
      </div>
    </div>
  )
}
