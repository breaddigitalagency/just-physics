import { type ReactNode, useEffect } from 'react'
import { useSimState } from './SimContext'

type Props = {
  revealAt: number
  /**
   * Optional condition for automatic reveal. When provided and the function
   * returns true, this layer reveals itself without requiring the student to
   * click "Reveal next layer". The function closes over concept-specific params
   * (e.g. `() => frequency > threshold`). Evaluated on every render; idempotent.
   */
  revealOn?: () => boolean
  children: ReactNode
}

export default function Layer({ revealAt, revealOn, children }: Props) {
  const { currentReveal, revealTo } = useSimState()

  // Conditional auto-reveal: call revealTo when the condition fires.
  useEffect(() => {
    if (revealOn && currentReveal < revealAt && revealOn()) {
      revealTo(revealAt)
    }
  })

  if (currentReveal < revealAt) return null

  return (
    <g style={{ animation: 'layerFadeIn 0.35s ease-out' }}>
      {children}
    </g>
  )
}
