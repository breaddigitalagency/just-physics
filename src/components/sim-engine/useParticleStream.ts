import { useMemo } from 'react'
import { useSimState } from './SimContext'

export type Particle = {
  /** Stable numeric id — use as React key. */
  id: number
  /** Progress along the path: 0.0 = just emitted, 1.0 = just arrived. */
  phase: number
}

/**
 * Returns the set of in-flight particles for a continuous discrete-particle stream.
 *
 * Each particle is emitted at time `id / rate` and takes `travelTime` seconds to
 * traverse the full path. At the current sim time `t`, only particles with
 * phase in [0, 1] are returned — the concept maps `phase` to SVG coordinates.
 *
 * Deterministic: given the same `t`, always produces the same particles.
 * Must be called inside a <Scene> or <MultiScene> context.
 */
export function useParticleStream(options: {
  rate: number        // particles emitted per second
  travelTime: number  // seconds for one particle to traverse the full path
}): Particle[] {
  const { t } = useSimState()
  const { rate, travelTime } = options

  return useMemo(() => {
    if (rate <= 0 || travelTime <= 0) return []

    // Particle i was emitted at t_emit = i / rate.
    // At time t, its age = t - t_emit = t - i/rate.
    // Phase = age / travelTime.
    // Visible when 0 <= phase <= 1  →  t - travelTime <= i/rate <= t
    //   →  (t - travelTime) * rate <= i <= t * rate
    const iMin = Math.ceil((t - travelTime) * rate)
    const iMax = Math.floor(t * rate)

    const particles: Particle[] = []
    for (let i = Math.max(0, iMin); i <= iMax; i++) {
      const age = t - i / rate
      const phase = age / travelTime
      if (phase >= 0 && phase <= 1) {
        particles.push({ id: i, phase })
      }
    }
    return particles
  }, [t, rate, travelTime])
}
