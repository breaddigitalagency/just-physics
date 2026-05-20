import { useEffect, useRef } from 'react'
import { useProgressStore } from '@/lib/progress'

export function useActiveTime(conceptId: string) {
  const { addActiveTime } = useProgressStore()

  const activeRef      = useRef(true)
  const sessionStartMs = useRef(Date.now())
  const pendingMs      = useRef(0)
  const lastInteract   = useRef(Date.now())

  function accumulate() {
    if (activeRef.current) {
      const now = Date.now()
      pendingMs.current += now - sessionStartMs.current
      sessionStartMs.current = now
    }
  }

  function flush() {
    accumulate()
    if (pendingMs.current > 0) {
      addActiveTime(conceptId, pendingMs.current)
      pendingMs.current = 0
    }
  }

  function resume() {
    if (!activeRef.current) {
      activeRef.current = true
      sessionStartMs.current = Date.now()
    }
    lastInteract.current = Date.now()
  }

  useEffect(() => {
    activeRef.current    = true
    sessionStartMs.current = Date.now()
    lastInteract.current   = Date.now()
    pendingMs.current      = 0

    // Inactivity: check every 5 s, pause after 60 s with no interaction
    const inactivityTimer = setInterval(() => {
      if (activeRef.current && Date.now() - lastInteract.current > 60_000) {
        accumulate()
        activeRef.current = false
      }
    }, 5_000)

    // Periodic flush every 30 s
    const flushTimer = setInterval(flush, 30_000)

    // Tab visibility
    function onVisibility() {
      if (document.hidden) {
        accumulate()
        activeRef.current = false
        flush()
      } else {
        resume()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    // User interaction — lightweight passive listeners
    function onInteract() { resume() }
    const events = ['mousemove', 'keydown', 'touchstart', 'scroll'] as const
    events.forEach(e => window.addEventListener(e, onInteract, { passive: true }))

    // Flush before unload
    window.addEventListener('beforeunload', flush)

    return () => {
      clearInterval(inactivityTimer)
      clearInterval(flushTimer)
      document.removeEventListener('visibilitychange', onVisibility)
      events.forEach(e => window.removeEventListener(e, onInteract))
      window.removeEventListener('beforeunload', flush)
      flush()
    }
    // conceptId is stable for the lifetime of a ConceptPage mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conceptId])
}
