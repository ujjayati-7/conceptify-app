import { NextResponse } from 'next/server'
import { LEARNING_STYLES, type LearningStyle } from '@/lib/learning-styles'

export const maxDuration = 60

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// llama3-70b-8192 is decommissioned on Groq; override with GROQ_MODEL if needed.
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
const MAX_TEXT_LENGTH = 20000
const TIMEOUT_MS = 45000

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing GROQ_API_KEY in environment variables' }, { status: 500 })
  }

  try {
    const body = await req.json().catch(() => null)
    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    const style = body?.style as LearningStyle

    if (!text) {
      return NextResponse.json({ error: 'Please provide some text.' }, { status: 400 })
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json({ error: `Text must be under ${MAX_TEXT_LENGTH} characters.` }, { status: 400 })
    }
    if (!Object.hasOwn(LEARNING_STYLES, style)) {
      return NextResponse.json({ error: 'Invalid learning style.' }, { status: 400 })
    }

    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: LEARNING_STYLES[style].systemPrompt },
          { role: 'user', content: text },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    const raw = await res.text()
    let data: { error?: { message?: string }; choices?: { message?: { content?: string } }[] } | null = null
    try {
      data = JSON.parse(raw)
    } catch {
      data = null
    }

    if (!res.ok) {
      const message = data?.error?.message ?? `Groq returned ${res.status}: ${raw.slice(0, 200)}`
      return NextResponse.json({ error: message }, { status: 500 })
    }

    const content = data?.choices?.[0]?.message?.content
    if (!content) {
      return NextResponse.json({ error: 'The model returned an empty response.' }, { status: 500 })
    }

    return NextResponse.json({ result: content })
  } catch (err) {
    console.error('[conceptify] Groq request failed:', err)
    const message =
      err instanceof Error
        ? err.name === 'TimeoutError'
          ? 'The request to Groq timed out. Please try again.'
          : err.message
        : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
