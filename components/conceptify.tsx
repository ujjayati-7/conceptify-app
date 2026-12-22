'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LEARNING_STYLES, type LearningStyle } from '@/lib/learning-styles'

// Hackathon demo only: this key ships to every visitor's browser. Move it to a server route before deploying.
const apiKey = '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'

type Status = 'idle' | 'loading' | 'done' | 'error'

export function Conceptify() {
  const [text, setText] = useState('')
  const [style, setStyle] = useState<LearningStyle>('eli5')
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState('')

  async function handleGenerate() {
    if (!text.trim()) return
    setStatus('loading')
    setResult('')
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: LEARNING_STYLES[style].systemPrompt },
            { role: 'user', content: text },
          ],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error?.message ?? 'Request failed')
      const content = data.choices?.[0]?.message?.content
      if (!content) throw new Error('The model returned an empty response.')
      setResult(content)
      setStatus('done')
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : 'Something went wrong'}`)
      setStatus('error')
    }
  }

  const isLoading = status === 'loading'

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-label="Input"
        className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6 shadow-[0_1px_2px_rgba(41,40,37,0.04),0_8px_24px_rgba(41,40,37,0.06)] md:p-10"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="source-text" className="text-sm font-medium text-foreground">
            Source text
          </label>
          <textarea
            id="source-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your dense textbook text here..."
            rows={10}
            maxLength={20000}
            className="min-h-60 w-full resize-y rounded-md border border-input bg-background px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <label htmlFor="learning-style" className="text-sm font-medium text-foreground">
              Learning Style
            </label>
            <div className="relative">
              <select
                id="learning-style"
                value={style}
                onChange={(e) => setStyle(e.target.value as LearningStyle)}
                className="h-11 w-full appearance-none rounded-md border border-input bg-background pl-4 pr-10 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {Object.entries(LEARNING_STYLES).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </div>

          <Button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || !text.trim()}
            className="h-11 px-8 text-base font-medium md:w-auto"
          >
            {isLoading ? 'Generating…' : 'Generate'}
          </Button>
        </div>
      </section>

      <section
        aria-label="Result"
        aria-live="polite"
        aria-busy={isLoading}
        className="min-h-48 rounded-lg border border-border bg-card p-6 shadow-[0_1px_2px_rgba(41,40,37,0.04),0_8px_24px_rgba(41,40,37,0.06)] md:p-10"
      >
        <h2 className="mb-4 font-serif text-sm font-bold uppercase tracking-widest text-primary">
          {LEARNING_STYLES[style].label}
        </h2>
        {status === 'idle' && (
          <p className="leading-relaxed text-muted-foreground">Your personalized lesson will appear here.</p>
        )}
        {isLoading && <p className="animate-pulse font-serif italic text-muted-foreground">Thinking...</p>}
        {status === 'done' && (
          <div className="whitespace-pre-wrap text-pretty font-serif text-base leading-loose text-foreground">
            {result}
          </div>
        )}
        {status === 'error' && <p className="leading-relaxed text-destructive">{result}</p>}
      </section>
    </div>
  )
}
