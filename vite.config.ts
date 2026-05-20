import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import type { Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'http'

// ── Anthropic proxy ────────────────────────────────────────────
// Keeps ANTHROPIC_API_KEY server-side. The browser calls
// /api/explain-feedback and this middleware forwards to Claude.
function anthropicProxy(): Plugin {
  return {
    name: 'anthropic-proxy',
    configureServer(server) {
      server.middlewares.use('/api/explain-feedback', (req: IncomingMessage, res: ServerResponse) => {
        handle(req, res).catch(err => {
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: String(err) }))
          }
        })
      })
    },
  }
}

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', c => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString()))
    req.on('error', reject)
  })
}

const FEEDBACK_SCHEMA = {
  type: 'object',
  properties: {
    score:            { type: 'integer' },
    scoreLabel:       { type: 'string', enum: ['Needs Work', 'Getting There', 'Good', 'Excellent'] },
    whatWorked:       { type: 'string' },
    whatsMissing:     { type: 'string' },
    misconceptions:   { type: 'array',  items: { type: 'string' } },
    suggestions:      { type: 'array',  items: { type: 'string' } },
    improvedVersion:  { type: 'string' },
  },
  required: ['score', 'scoreLabel', 'whatWorked', 'whatsMissing', 'misconceptions', 'suggestions', 'improvedVersion'],
  additionalProperties: false,
}

const SYSTEM_PROMPT = `You are an expert HSC Physics tutor evaluating a Year 11–12 student's Feynman-style explanation of a physics concept. Be encouraging and constructive — the student is still learning.

Evaluate the explanation on four dimensions:
1. Scientific accuracy — are the core ideas correct?
2. Clarity — would a friend who hasn't studied physics understand this?
3. Completeness — are the key ideas present?
4. Misconceptions — are there any incorrect beliefs embedded?

Score guide: 1–3 Needs Work | 4–6 Getting There | 7–8 Good | 9–10 Excellent

Always respond with JSON that exactly matches the provided schema.`

async function handle(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end()
    return
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'ANTHROPIC_API_KEY is not set. Add it to .env.local.' }))
    return
  }

  const body = JSON.parse(await readBody(req))
  const { explanation, conceptTitle, conceptSummary } = body

  // Dynamic import — runs in Node.js, never bundled for the browser
  const Anthropic = (await import('@anthropic-ai/sdk')).default
  const anthropic = new Anthropic({ apiKey })

  const response = await anthropic.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 2048,
    thinking: { type: 'adaptive' },
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        // Cache the static system prompt — same for every student request
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: `Concept: ${conceptTitle}\nOfficial summary: ${conceptSummary}\n\nStudent's explanation:\n"${explanation}"\n\nEvaluate this and respond with JSON matching the schema exactly. The improvedVersion should be a clear, accurate 3–5 sentence explanation a student can learn from.`,
      },
    ],
    output_config: {
      format: { type: 'json_schema', schema: FEEDBACK_SCHEMA },
    },
  })

  const textBlock = response.content.find(b => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text block in response')
  }

  const feedback = JSON.parse(textBlock.text)

  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify({ feedback }))
}
// ──────────────────────────────────────────────────────────────

export default defineConfig({
  plugins: [react(), anthropicProxy()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
