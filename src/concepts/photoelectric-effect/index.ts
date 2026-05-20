import type { Concept } from '@/lib/types'
import { equations, questions, connections } from './content'
import PhotoelectricSimulation from './Simulation'

const concept: Concept = {
  id: 'photoelectric-effect',
  title: 'The Photoelectric Effect',
  module: 'light',
  summary:
    'When light strikes a metal surface, electrons are ejected — but only if the light\'s frequency is above a threshold, regardless of brightness. This broke the wave model of light and forced physics to accept that light arrives in discrete energy packets called photons. Einstein\'s equation KE_max = hf − φ describes the energy accounting exactly.',
  equations,
  questions,
  connections,
  Simulation: PhotoelectricSimulation,
}

export default concept
