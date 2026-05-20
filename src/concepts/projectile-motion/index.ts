import type { Concept } from '@/lib/types'
import { equations, questions, connections } from './content'
import ProjectileSimulation from './Simulation'

const concept: Concept = {
  id: 'projectile-motion',
  title: 'Projectile Motion',
  module: 'mechanics',
  summary:
    'A projectile is any object moving through the air under gravity alone, with no propulsion. The key insight is that horizontal and vertical motions are completely independent: horizontal velocity stays constant while gravity steadily accelerates the object downward. The resulting path is always a parabola.',
  equations,
  questions,
  connections,
  Simulation: ProjectileSimulation,
}

export default concept
