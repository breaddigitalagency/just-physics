export type ExplainFeedback = {
  score: number
  scoreLabel: 'Needs Work' | 'Getting There' | 'Good' | 'Excellent'
  whatWorked: string
  whatsMissing: string
  misconceptions: string[]
  suggestions: string[]
  improvedVersion: string
}

export async function getExplainFeedback(
  explanation: string,
  conceptTitle: string,
  conceptSummary: string,
): Promise<ExplainFeedback> {
  const res = await fetch('/api/explain-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ explanation, conceptTitle, conceptSummary }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(err.error ?? `Server error ${res.status}`)
  }
  const data = await res.json() as { feedback: ExplainFeedback }
  return data.feedback
}

export function scoreMeta(score: number): { color: string; ring: string } {
  if (score <= 3) return { color: 'text-red-400',     ring: 'ring-red-500/40' }
  if (score <= 6) return { color: 'text-amber-400',   ring: 'ring-amber-500/40' }
  if (score <= 8) return { color: 'text-emerald-400', ring: 'ring-emerald-500/40' }
  return           { color: 'text-amber-300',          ring: 'ring-amber-400/60' }
}
