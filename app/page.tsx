import { Conceptify } from '@/components/conceptify'

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-10 px-5 py-16 md:py-24">
      <header className="flex flex-col gap-3 border-b border-border pb-8">
        <h1 className="font-serif text-4xl font-black tracking-tight text-foreground md:text-5xl">
          Conceptify<span className="text-primary">.</span>
        </h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          Turn dense text into personalized learning
        </p>
      </header>
      <Conceptify />
    </main>
  )
}
