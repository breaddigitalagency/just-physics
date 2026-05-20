import { create } from 'zustand'
import { loadState, saveState } from './storage'
import type { AppState, StageId, ConceptProgress, DeepTier } from './types'

const DEEP_TIER_ORDER: DeepTier[] = ['easy', 'medium', 'hard', 'examReady']

function deeperOf(a: DeepTier, b: DeepTier): DeepTier {
  return DEEP_TIER_ORDER.indexOf(a) >= DEEP_TIER_ORDER.indexOf(b) ? a : b
}

const INITIAL: AppState = { progress: {}, feedback: [] }

function defaultConceptProgress(conceptId: string): ConceptProgress {
  return {
    conceptId,
    stagesCompleted: [],
    misconceptionHistory: [],
    milestonesUnlocked: [],
    activeTimeMs: 0,
    deepestTierReached: 'easy',
    flaggedConfused: false,
    lastVisited: new Date().toISOString(),
  }
}

// Fill in any fields missing from old stored records
function hydrateProgress(raw: AppState): AppState {
  const progress: Record<string, ConceptProgress> = {}
  for (const [id, cp] of Object.entries(raw.progress)) {
    progress[id] = { ...defaultConceptProgress(id), ...cp }
  }
  return { ...raw, progress }
}

type ProgressStore = AppState & {
  completeStage: (conceptId: string, stage: StageId) => void
  saveExplanation: (conceptId: string, text: string) => void
  saveAIFeedback: (conceptId: string, feedback: string) => void
  recordMisconceptionAttempt: (conceptId: string, questionId: string, correct: boolean) => void
  addFeedback: (conceptId: string, note: string) => void
  markVisited: (conceptId: string) => void
  unlockMilestone: (conceptId: string, milestoneId: string) => void
  addActiveTime: (conceptId: string, ms: number) => void
  setDeepestTier: (conceptId: string, tier: DeepTier) => void
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...hydrateProgress(loadState(INITIAL)),

  completeStage(conceptId, stage) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const next: AppState = {
        ...state,
        progress: {
          ...state.progress,
          [conceptId]: {
            ...cp,
            stagesCompleted: cp.stagesCompleted.includes(stage)
              ? cp.stagesCompleted
              : [...cp.stagesCompleted, stage],
            lastVisited: new Date().toISOString(),
          },
        },
      }
      saveState(next)
      return next
    })
  },

  saveExplanation(conceptId, text) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const next: AppState = {
        ...state,
        progress: { ...state.progress, [conceptId]: { ...cp, explanation: text } },
      }
      saveState(next)
      return next
    })
  },

  saveAIFeedback(conceptId, feedback) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const next: AppState = {
        ...state,
        progress: {
          ...state.progress,
          [conceptId]: { ...cp, aiFeedback: feedback, feedbackAddedAt: new Date().toISOString() },
        },
      }
      saveState(next)
      return next
    })
  },

  recordMisconceptionAttempt(conceptId, questionId, correct) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const existing = cp.misconceptionHistory.find(h => h.questionId === questionId)
      const attempts = (existing?.attempts ?? 0) + 1
      const history = existing
        ? cp.misconceptionHistory.map(h =>
            h.questionId === questionId
              ? { ...h, attempts, correctOnAttempt: h.correctOnAttempt ?? (correct ? attempts : null) }
              : h
          )
        : [...cp.misconceptionHistory, { questionId, correctOnAttempt: correct ? 1 : null, attempts }]
      const next: AppState = {
        ...state,
        progress: { ...state.progress, [conceptId]: { ...cp, misconceptionHistory: history } },
      }
      saveState(next)
      return next
    })
  },

  addFeedback(conceptId, note) {
    set(state => {
      const next: AppState = {
        ...state,
        feedback: [...state.feedback, { conceptId, note, at: new Date().toISOString() }],
      }
      saveState(next)
      return next
    })
  },

  markVisited(conceptId) {
    const state = get()
    const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
    const next: AppState = {
      ...state,
      progress: {
        ...state.progress,
        [conceptId]: { ...cp, lastVisited: new Date().toISOString() },
      },
    }
    saveState(next)
    set(next)
  },

  unlockMilestone(conceptId, milestoneId) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      if (cp.milestonesUnlocked.includes(milestoneId)) return state
      const next: AppState = {
        ...state,
        progress: {
          ...state.progress,
          [conceptId]: {
            ...cp,
            milestonesUnlocked: [...cp.milestonesUnlocked, milestoneId],
          },
        },
      }
      saveState(next)
      return next
    })
  },

  addActiveTime(conceptId, ms) {
    if (ms <= 0) return
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const next: AppState = {
        ...state,
        progress: {
          ...state.progress,
          [conceptId]: { ...cp, activeTimeMs: (cp.activeTimeMs ?? 0) + ms },
        },
      }
      saveState(next)
      return next
    })
  },

  setDeepestTier(conceptId, tier) {
    set(state => {
      const cp = state.progress[conceptId] ?? defaultConceptProgress(conceptId)
      const current = cp.deepestTierReached ?? 'easy'
      const updated = deeperOf(current, tier)
      if (updated === current) return state
      const next: AppState = {
        ...state,
        progress: {
          ...state.progress,
          [conceptId]: { ...cp, deepestTierReached: updated },
        },
      }
      saveState(next)
      return next
    })
  },
}))
