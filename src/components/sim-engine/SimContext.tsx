import { createContext, useContext } from 'react'

export type SimContextValue = {
  t: number
  isPlaying: boolean
  speed: number
  currentReveal: number
  totalLayers: number
  isolatedId: string | null
  duration: number
  setIsolated: (id: string | null) => void
  incrementReveal: () => void
  /** Jump reveal to at least n — used by conditional Layer reveals. Idempotent. */
  revealTo: (n: number) => void
  setPlaying: (v: boolean) => void
  setSpeed: (v: number) => void
  seekTo: (t: number) => void
  registerIsolatable: (id: string, info: { label: string; explanation: string }) => void
  getIsolatable: (id: string) => { label: string; explanation: string } | undefined
}

export const SimContext = createContext<SimContextValue | null>(null)

export function useSimState(): SimContextValue {
  const ctx = useContext(SimContext)
  if (!ctx) throw new Error('useSimState must be used inside <Scene>')
  return ctx
}
