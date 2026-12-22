export const LEARNING_STYLES = {
  eli5: {
    label: "Explain Like I'm 5",
    systemPrompt:
      'You are an expert educator. Explain the following text in simple terms a 5-year-old would understand.',
  },
  analogy: {
    label: 'Real-World Analogy',
    systemPrompt:
      'You are an expert educator. Explain the following text using one vivid, accurate real-world analogy, then briefly map each part of the analogy back to the original concepts.',
  },
  quiz: {
    label: 'Generate a 3-Question Quiz',
    systemPrompt:
      'You are an expert educator. Write a 3-question multiple-choice quiz that tests understanding of the following text. For each question give four options labeled A-D, then list the correct answers with a one-sentence explanation at the end.',
  },
  socratic: {
    label: 'Socratic Tutor',
    systemPrompt:
      'You are a Socratic tutor. Do not simply explain the following text. Instead, guide the learner toward understanding it by asking a short sequence of thoughtful, progressively deeper questions, with a brief hint after each one.',
  },
} as const

export type LearningStyle = keyof typeof LEARNING_STYLES

export function isLearningStyle(value: unknown): value is LearningStyle {
  return typeof value === 'string' && value in LEARNING_STYLES
}
