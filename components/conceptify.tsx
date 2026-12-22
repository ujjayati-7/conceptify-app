'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LEARNING_STYLES, type LearningStyle } from '@/lib/learning-styles'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

const DEMO_TEXT =
  'Photosynthesis is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy.'

const markdownComponents: Components = {
  h1: ({ children }) => <h3 className="font-serif text-2xl font-bold text-primary text-balance">{children}</h3>,
  h2: ({ children }) => <h3 className="font-serif text-xl font-bold text-primary text-balance">{children}</h3>,
  h3: ({ children }) => <h4 className="font-serif text-lg font-bold text-primary text-balance">{children}</h4>,
  h4: ({ children }) => <h5 className="font-sans text-sm font-bold uppercase tracking-widest text-primary">{children}</h5>,
  p: ({ children }) => <p>{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-2 pl-6 marker:text-primary">{children}</ul>,
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-2 pl-6 marker:font-sans marker:font-bold marker:text-primary">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary pl-4 italic text-muted-foreground">{children}</blockquote>
  ),
  code: ({ children }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">{children}</code>,
  hr: () => <hr className="border-border" />,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-sans text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-border px-3 py-2 text-left font-bold text-primary">{children}</th>,
  td: ({ children }) => <td className="border-b border-border px-3 py-2">{children}</td>,
}

// Hackathon demo only: a NEXT_PUBLIC_ key ships to every visitor's browser. Move it to a server route before deploying.
const envApiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY

type Status = 'idle' | 'loading' | 'done' | 'error'

export function Conceptify() {
  const [text, setText] = useState('')
  const [style, setStyle] = useState<LearningStyle>('eli5')
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState('')
  const [userApiKey, setUserApiKey] = useState('')

  async function handleGenerate() {
    if (!text.trim()) return
    const apiKey = envApiKey || userApiKey.trim()
    if (!apiKey) {
      setResult('Please enter your Groq API key below to continue.')
      setStatus('error')
      return
    }
    setStatus('loading')
    setResult('')
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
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
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="source-text" className="text-sm font-medium text-foreground">
                Source text
              </label>
              <button
                type="button"
                onClick={() => {
                  setText(DEMO_TEXT)
                  setStyle('eli5')
                }}
                className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden="true">{'✨ '}</span>
                Try a Demo
              </button>
            </div>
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
          <div className="text-pretty font-serif text-base leading-loose text-foreground [&>*+*]:mt-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {result}
            </ReactMarkdown>
          </div>
        )}
        {status === 'error' && <p className="leading-relaxed text-destructive">{result}</p>}
      </section>

      {!envApiKey && (
        <div className="flex flex-col gap-2 px-1">
          <label htmlFor="groq-api-key" className="text-sm font-medium text-muted-foreground">
            Enter your Groq API Key (for demo purposes)
          </label>
          <input
            id="groq-api-key"
            type="password"
            value={userApiKey}
            onChange={(e) => setUserApiKey(e.target.value)}
            placeholder="gsk_..."
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-md border border-input bg-background px-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:max-w-md"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Kept in memory only and sent directly to Groq. It is cleared when you reload the page.
          </p>
        </div>
      )}
    </div>
  )
}
