export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface Note {
  id: string
  title: string
  problemNumber: string
  difficulty: Difficulty
  tags: string[]
  insight: string
  steps: string[]
  solution: string
  timeComplexity: string
  spaceComplexity: string
  createdAt: string
  updatedAt: string
}

export function createEmptyNote(): Note {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: '',
    problemNumber: '',
    difficulty: 'Medium',
    tags: [],
    insight: '',
    steps: [''],
    solution: '',
    timeComplexity: '',
    spaceComplexity: '',
    createdAt: now,
    updatedAt: now,
  }
}
