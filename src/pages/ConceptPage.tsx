import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { StageId } from '@/lib/types'
import { useProgressStore } from '@/lib/progress'
import LoopShell from '@/components/learning-loop/LoopShell'
import Visualize from '@/components/learning-loop/Visualize'
import Derive from '@/components/learning-loop/Derive'
import Confront from '@/components/learning-loop/Confront'
import Explain from '@/components/learning-loop/Explain'
import Connect from '@/components/learning-loop/Connect'
import Revisit from '@/components/learning-loop/Revisit'
import FeedbackButton from '@/components/FeedbackButton'
import Mark from '@/components/brand/Mark'
import { useActiveTime } from '@/hooks/useActiveTime'
import projectileMotion from '@/concepts/projectile-motion'
import photoelectricEffect from '@/concepts/photoelectric-effect'
import type { Concept } from '@/lib/types'

const CONCEPTS: Record<string, Concept> = {
  'projectile-motion': projectileMotion,
  'photoelectric-effect': photoelectricEffect,
}

export default function ConceptPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { markVisited } = useProgressStore()
  const concept = id ? CONCEPTS[id] : undefined

  const [activeStage, setActiveStage] = useState<StageId>('visualize')
  useActiveTime(concept?.id ?? '')

  useEffect(() => {
    document.title = concept ? `${concept.title} — Just Physics` : 'Just Physics'
  }, [concept])

  // 404 state — SiteNav is rendered above by AppContent
  if (!concept) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-6"
        style={{ minHeight: 'calc(100vh - 64px)', color: '#8B96A8' }}
      >
        <Mark size="md" color="#1A2438" opacity={0.3} />
        <p
          style={{
            fontFamily: 'Newsreader, Georgia, serif',
            color: '#4A5568',
            fontSize: '18px',
          }}
        >
          Nothing here.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '15px',
            color: '#8B96A8',
            background: 'none',
            border: 'none',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#1A2438' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B96A8' }}
        >
          Go back to the work →
        </button>
      </div>
    )
  }

  function handleStageChange(stage: StageId) {
    setActiveStage(stage)
    markVisited(concept!.id)
  }

  function advance() {
    const order: StageId[] = ['visualize', 'derive', 'confront', 'explain', 'connect', 'revisit']
    const idx = order.indexOf(activeStage)
    if (idx < order.length - 1) setActiveStage(order[idx + 1])
  }

  return (
    <div style={{ background: 'transparent', color: '#1A2438' }}>
      {/* SiteNav is in AppContent — this component just renders the loop.
          LoopShell stage stepper sticks at top-14 (below the 56px SiteNav). */}
      <LoopShell
        concept={concept}
        activeStage={activeStage}
        onStageChange={handleStageChange}
        rightSlot={<FeedbackButton conceptId={concept.id} />}
      >
        {activeStage === 'visualize' && <Visualize concept={concept} onNext={advance} />}
        {activeStage === 'derive'    && <Derive    concept={concept} onNext={advance} />}
        {activeStage === 'confront'  && <Confront  concept={concept} onNext={advance} />}
        {activeStage === 'explain'   && <Explain   concept={concept} onNext={advance} />}
        {activeStage === 'connect'   && <Connect   concept={concept} onNext={advance} />}
        {activeStage === 'revisit'   && <Revisit   concept={concept} />}
      </LoopShell>
    </div>
  )
}
