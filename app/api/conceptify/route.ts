import { generateText } from 'ai'
import { LEARNING_STYLES, isLearningStyle } from '@/lib/learning-styles'

const MAX_TEXT_LENGTH = 20000

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const { text, style } = (body ?? {}) as { text?: unknown; style?: unknown }

  if (typeof text !== 'string' || text.trim().length === 0) {
    return Response.json({ error: 'Please paste some text first.' }, { status: 400 })
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return Response.json(
      { error: `Text is too long (max ${MAX_TEXT_LENGTH.toLocaleString()} characters).` },
      { status: 400 },
    )
  }
  if (!isLearningStyle(style)) {
    return Response.json({ error: 'Unknown learning style.' }, { status: 400 })
  }

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      instructions: LEARNING_STYLES[style].systemPrompt,
      prompt: text,
    })
    return Response.json({ content: result.text })
  } catch (error) {
    console.error('[conceptify] generation failed:', error)
    return Response.json({ error: 'The model could not generate a response.' }, { status: 502 })
  }
}
