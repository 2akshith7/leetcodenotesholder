import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import type { Difficulty, Note } from '../src/types.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, '..', 'data')
const dbPath = path.join(dataDir, 'notes.db')

fs.mkdirSync(dataDir, { recursive: true })

const db = new DatabaseSync(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT '',
    problem_number TEXT NOT NULL DEFAULT '',
    difficulty TEXT NOT NULL DEFAULT 'Medium',
    tags TEXT NOT NULL DEFAULT '[]',
    insight TEXT NOT NULL DEFAULT '',
    steps TEXT NOT NULL DEFAULT '[""]',
    solution TEXT NOT NULL DEFAULT '',
    time_complexity TEXT NOT NULL DEFAULT '',
    space_complexity TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`)

type NoteRow = {
  id: string
  title: string
  problem_number: string
  difficulty: string
  tags: string
  insight: string
  steps: string
  solution: string
  time_complexity: string
  space_complexity: string
  created_at: string
  updated_at: string
}

function rowToNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    problemNumber: row.problem_number,
    difficulty: row.difficulty as Difficulty,
    tags: JSON.parse(row.tags) as string[],
    insight: row.insight,
    steps: JSON.parse(row.steps) as string[],
    solution: row.solution,
    timeComplexity: row.time_complexity,
    spaceComplexity: row.space_complexity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function listNotes(): Note[] {
  const rows = db
    .prepare('SELECT * FROM notes ORDER BY updated_at DESC')
    .all() as NoteRow[]
  return rows.map(rowToNote)
}

export function getNote(id: string): Note | null {
  const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as
    | NoteRow
    | undefined
  return row ? rowToNote(row) : null
}

export function createNote(input?: Partial<Note>): Note {
  const now = new Date().toISOString()
  const note: Note = {
    id: input?.id ?? randomUUID(),
    title: input?.title ?? 'Untitled problem',
    problemNumber: input?.problemNumber ?? '',
    difficulty: input?.difficulty ?? 'Medium',
    tags: input?.tags ?? [],
    insight: input?.insight ?? '',
    steps: input?.steps?.length ? input.steps : [''],
    solution: input?.solution ?? '',
    timeComplexity: input?.timeComplexity ?? '',
    spaceComplexity: input?.spaceComplexity ?? '',
    createdAt: input?.createdAt ?? now,
    updatedAt: input?.updatedAt ?? now,
  }

  db.prepare(
    `INSERT INTO notes (
      id, title, problem_number, difficulty, tags, insight, steps,
      solution, time_complexity, space_complexity, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    note.id,
    note.title,
    note.problemNumber,
    note.difficulty,
    JSON.stringify(note.tags),
    note.insight,
    JSON.stringify(note.steps),
    note.solution,
    note.timeComplexity,
    note.spaceComplexity,
    note.createdAt,
    note.updatedAt,
  )

  return note
}

export function updateNote(id: string, input: Partial<Note>): Note | null {
  const existing = getNote(id)
  if (!existing) return null

  const note: Note = {
    ...existing,
    ...input,
    id,
    updatedAt: new Date().toISOString(),
  }

  db.prepare(
    `UPDATE notes SET
      title = ?,
      problem_number = ?,
      difficulty = ?,
      tags = ?,
      insight = ?,
      steps = ?,
      solution = ?,
      time_complexity = ?,
      space_complexity = ?,
      updated_at = ?
    WHERE id = ?`,
  ).run(
    note.title,
    note.problemNumber,
    note.difficulty,
    JSON.stringify(note.tags),
    note.insight,
    JSON.stringify(note.steps),
    note.solution,
    note.timeComplexity,
    note.spaceComplexity,
    note.updatedAt,
    id,
  )

  return note
}

export function deleteNote(id: string): boolean {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(id)
  return Number(result.changes) > 0
}

export function seedIfEmpty(): void {
  const count = db.prepare('SELECT COUNT(*) AS c FROM notes').get() as {
    c: number
  }
  if (count.c > 0) return

  createNote({
    id: 'sample-two-sum',
    title: 'Two Sum',
    problemNumber: '1',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Map'],
    insight:
      'A hash map turns the complementary lookup from O(n) into O(1), so one pass is enough.',
    steps: [
      'Restate: find two indices whose values add up to target.',
      'Brute force would check every pair — too slow for large n.',
      'While scanning, store each value → index in a map.',
      'For each number x, check if target − x is already in the map.',
      'If yes, return both indices; if not, insert x and continue.',
    ],
    solution: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>()
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) return [seen.get(need)!, i]
    seen.set(nums[i], i)
  }
  return []
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  })
}
