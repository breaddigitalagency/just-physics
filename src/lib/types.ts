import type { ComponentType } from 'react'

export type ModuleId = 'mechanics' | 'em' | 'light' | 'atom'
export type StageId = 'visualize' | 'derive' | 'confront' | 'explain' | 'connect' | 'revisit'

export type Difficulty = 'easy' | 'medium' | 'hard'
export type QuestionFormat = 'multipleChoice' | 'shortAnswer'

export type DerivationStep = {
  id: string
  narrative: string
  from: string  // KaTeX expression for the left-hand equation line
  to: string    // KaTeX expression for the right-hand equation line (result of this step)
}

export type MarginNote = {
  symbol: string   // the term being annotated (e.g. 'φ', 'v_0')
  note: string     // the handwritten annotation in the margin
}

export type Equation = {
  id: string
  latex: string
  plainEnglish: string
  symbols: { symbol: string; meaning: string }[]
  derivation?: DerivationStep[]
  marginNotes?: MarginNote[]   // handwritten margin annotations for key symbols
}

export type MisconceptionOption = {
  text: string
  isCorrect: boolean
  misconception?: string
  explanation: string
}

export type Question = {
  id: string
  prompt: string
  difficulty: Difficulty
  format: QuestionFormat
  options: MisconceptionOption[]
  simHighlight?: { layerId: string; nodeIds: string[] }
  integratesWith?: string[]  // concept IDs this question synthesises
}

// Backwards-compat alias — existing code that imports MisconceptionQuestion still compiles
export type MisconceptionQuestion = Question

export type Connection = {
  toConceptId: string
  title: string
  description: string
}

export type Concept = {
  id: string
  title: string
  module: ModuleId
  summary: string
  equations: Equation[]
  questions: Question[]
  connections: Connection[]
  Simulation: ComponentType
}

export type ConceptProgress = {
  conceptId: string
  stagesCompleted: StageId[]
  explanation?: string
  aiFeedback?: string       // pasted by the student from an external AI
  feedbackAddedAt?: string  // ISO date
  misconceptionHistory: {
    questionId: string
    correctOnAttempt: number | null
    attempts: number
  }[]
  derivationSelfChecks?: Record<string, boolean>  // equationId → self-check passed
  milestonesUnlocked: string[]
  activeTimeMs: number
  deepestTierReached: DeepTier
  flaggedConfused: boolean
  confusionNotes?: string
  lastVisited: string
}

export type DeepTier = 'easy' | 'medium' | 'hard' | 'examReady'

export type AppState = {
  progress: Record<string, ConceptProgress>
  feedback: { conceptId: string; note: string; at: string }[]
}
