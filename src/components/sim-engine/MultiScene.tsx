import { useState, useEffect, useRef, useCallback, type ReactNode } from 'react'
import { SimContext, type SimContextValue } from './SimContext'
import TimeController from './TimeController'

type Props = {
  duration: number
  totalLayers: number
  autoPlayAtReveal?: number
  looping?: boolean
  children: ReactNode
  renderControls?: (currentReveal: number) => ReactNode
  resetKey?: string
  className?: string
}

/**
 * Multi-panel simulation container. Provides one shared SimContext to all
 * children (including multiple <SubScene> viewports), so they update in lockstep.
 *
 * Use this instead of <Scene> when a concept needs more than one SVG viewport
 * (e.g. apparatus + graph side-by-side). <Layer>, <Isolatable>, and useSimState
 * all work identically inside MultiScene children.
 *
 * Children layout is flex-row by default — wrap SubScenes in a <div> to change.
 */
export default function MultiScene({
  duration, totalLayers, autoPlayAtReveal, looping,
  children, renderControls, resetKey, className,
}: Props) {
  const [t, setT] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [currentReveal, setCurrentReveal] = useState(0)
  const [isolatedId, setIsolatedId] = useState<string | null>(null)
  const isolatablesRef = useRef<Record<string, { label: string; explanation: string }>>({})

  const tRef = useRef(0)
  const speedRef = useRef(speed)
  const durationRef = useRef(duration)
  const loopingRef = useRef(looping ?? false)
  const lastTimeRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { durationRef.current = duration }, [duration])
  useEffect(() => { loopingRef.current = looping ?? false }, [looping])

  useEffect(() => {
    tRef.current = 0
    setT(0)
    setIsPlaying(false)
  }, [resetKey, duration])

  useEffect(() => {
    if (autoPlayAtReveal !== undefined && currentReveal >= autoPlayAtReveal) {
      tRef.current = 0
      setT(0)
      setIsPlaying(true)
    }
  }, [currentReveal, autoPlayAtReveal])

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null
      cancelAnimationFrame(rafRef.current)
      return
    }
    function tick(now: number) {
      if (lastTimeRef.current === null) lastTimeRef.current = now
      const dt = ((now - lastTimeRef.current) / 1000) * speedRef.current
      lastTimeRef.current = now
      const next = tRef.current + dt

      if (next >= durationRef.current) {
        if (loopingRef.current) {
          tRef.current = 0
          setT(0)
        } else {
          tRef.current = durationRef.current
          setT(durationRef.current)
          setIsPlaying(false)
          return
        }
      } else {
        tRef.current = next
        setT(next)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isPlaying])

  const registerIsolatable = useCallback((id: string, info: { label: string; explanation: string }) => {
    isolatablesRef.current[id] = info
  }, [])

  const getIsolatable = useCallback((id: string) => isolatablesRef.current[id], [])

  const handleSetIsolated = useCallback((id: string | null) => {
    setIsolatedId(prev => (prev === id ? null : id))
  }, [])

  const handleSeekTo = useCallback((newT: number) => {
    tRef.current = newT
    setT(newT)
  }, [])

  const ctx: SimContextValue = {
    t, isPlaying, speed, currentReveal, totalLayers, isolatedId, duration,
    setIsolated: handleSetIsolated,
    incrementReveal: () => setCurrentReveal(r => Math.min(r + 1, totalLayers - 1)),
    revealTo: (n: number) => setCurrentReveal(r => Math.min(Math.max(r, n), totalLayers - 1)),
    setPlaying: setIsPlaying,
    setSpeed,
    seekTo: handleSeekTo,
    registerIsolatable,
    getIsolatable,
  }

  const activeInfo = isolatedId ? isolatablesRef.current[isolatedId] : null

  return (
    <SimContext.Provider value={ctx}>
      <div className={`flex flex-col gap-0 ${className ?? ''}`}>
        {/* Panels row */}
        <div
          style={{
            position: 'relative',
            border: '1.5px solid rgba(26,36,56,0.30)',
            borderBottom: 'none',
            borderRadius: '2px 2px 0 0',
            overflow: 'hidden',
          }}
        >
          <div className="flex gap-0">
            {children}
          </div>

          {/* Isolation overlay — spans the full panel row */}
          {activeInfo && (
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'rgba(235,227,208,0.96)',
                borderTop: '1px solid rgba(26,36,56,0.20)',
                padding: '10px 14px',
                zIndex: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div>
                  <p style={{ fontFamily: 'Newsreader, Georgia, serif', color: '#1A2438', fontWeight: 500, fontSize: '14px' }}>
                    {activeInfo.label}
                  </p>
                  <p style={{ fontFamily: 'Newsreader, Georgia, serif', color: '#4A5568', fontSize: '13px', marginTop: '2px' }}>
                    {activeInfo.explanation}
                  </p>
                </div>
                <button
                  onClick={() => setIsolatedId(null)}
                  style={{ color: '#8B96A8', fontSize: '18px', lineHeight: 1, flexShrink: 0, background: 'none', border: 'none' }}
                  aria-label="Clear isolation"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </div>

        {renderControls && (
          <div
            style={{
              borderLeft: '1.5px solid rgba(26,36,56,0.20)',
              borderRight: '1.5px solid rgba(26,36,56,0.20)',
              padding: '8px 14px',
              background: '#EBE3D0',
            }}
          >
            {renderControls(currentReveal)}
          </div>
        )}

        <TimeController />

        {!activeInfo && (
          <p
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '11px',
              color: '#8B96A8',
              textAlign: 'center',
              padding: '4px 0 2px',
            }}
          >
            Click any highlighted component to isolate it
          </p>
        )}
      </div>
    </SimContext.Provider>
  )
}
