import express from 'express'
import cors from 'cors'
import {
  createNote,
  deleteNote,
  listNotes,
  seedIfEmpty,
  updateNote,
} from './db.ts'

seedIfEmpty()

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/notes', (_req, res) => {
  res.json(listNotes())
})

app.post('/api/notes', (req, res) => {
  const note = createNote(req.body ?? {})
  res.status(201).json(note)
})

app.put('/api/notes/:id', (req, res) => {
  const note = updateNote(req.params.id, req.body ?? {})
  if (!note) {
    res.status(404).json({ error: 'Note not found' })
    return
  }
  res.json(note)
})

app.delete('/api/notes/:id', (req, res) => {
  const deleted = deleteNote(req.params.id)
  if (!deleted) {
    res.status(404).json({ error: 'Note not found' })
    return
  }
  res.status(204).end()
})

app.listen(PORT, () => {
  console.log(`Solve Log API + SQLite on http://localhost:${PORT}`)
})
