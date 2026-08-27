import { useEffect, useMemo, useRef, useState } from 'react'
import type { Note } from './types'
import { createEmptyNote } from './types'
import {
  createNoteApi,
  deleteNoteApi,
  fetchNotes,
  updateNoteApi,
} from './api'
import { Sidebar } from './components/Sidebar'
import { NoteEditor } from './components/NoteEditor'
import { EmptyState } from './components/EmptyState'

type SaveStatus = 'loading' | 'ready' | 'saving' | 'saved' | 'error'

export default function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All')
  const [status, setStatus] = useState<SaveStatus>('loading')
  const [error, setError] = useState<string | null>(null)
  const saveTimers = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await fetchNotes()
        if (cancelled) return
        setNotes(data)
        setStatus('ready')
        setError(null)
      } catch (err) {
        if (cancelled) return
        setStatus('error')
        setError(
          err instanceof Error
            ? err.message
            : 'Could not reach the notes database. Is the API running?',
        )
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      for (const timer of saveTimers.current.values()) {
        window.clearTimeout(timer)
      }
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notes
      .filter((n) => {
        const matchesDiff =
          difficultyFilter === 'All' || n.difficulty === difficultyFilter
        if (!matchesDiff) return false
        if (!q) return true
        return (
          n.title.toLowerCase().includes(q) ||
          n.problemNumber.includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        )
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
  }, [notes, query, difficultyFilter])

  const selected = notes.find((n) => n.id === selectedId) ?? null

  function handleSelect(id: string) {
    setSelectedId(id)
    setDetailOpen(true)
  }

  function handleBack() {
    setDetailOpen(false)
  }

  async function handleCreate() {
    const draft = createEmptyNote()
    draft.title = 'Untitled problem'
    try {
      setStatus('saving')
      const note = await createNoteApi(draft)
      setNotes((prev) => [note, ...prev])
      setSelectedId(note.id)
      setDetailOpen(true)
      setQuery('')
      setDifficultyFilter('All')
      setStatus('saved')
      setError(null)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Failed to create note')
    }
  }

  function handleUpdate(updated: Note) {
    const withStamp = { ...updated, updatedAt: new Date().toISOString() }
    setNotes((prev) =>
      prev.map((n) => (n.id === withStamp.id ? withStamp : n)),
    )

    const existing = saveTimers.current.get(withStamp.id)
    if (existing) window.clearTimeout(existing)

    setStatus('saving')
    const timer = window.setTimeout(async () => {
      try {
        const saved = await updateNoteApi(withStamp)
        setNotes((prev) =>
          prev.map((n) => (n.id === saved.id ? saved : n)),
        )
        setStatus('saved')
        setError(null)
      } catch (err) {
        setStatus('error')
        setError(err instanceof Error ? err.message : 'Failed to save note')
      } finally {
        saveTimers.current.delete(withStamp.id)
      }
    }, 400)
    saveTimers.current.set(withStamp.id, timer)
  }

  async function handleDelete(id: string) {
    const timer = saveTimers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      saveTimers.current.delete(id)
    }
    try {
      setStatus('saving')
      await deleteNoteApi(id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
      if (selectedId === id) {
        setSelectedId(null)
        setDetailOpen(false)
      }
      setStatus('saved')
      setError(null)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Failed to delete note')
    }
  }

  return (
    <div className={`app-shell${detailOpen ? ' detail-open' : ' list-only'}`}>
      <div className="atmosphere" aria-hidden="true" />
      <Sidebar
        notes={filtered}
        totalCount={notes.length}
        selectedId={selectedId}
        query={query}
        difficultyFilter={difficultyFilter}
        onQueryChange={setQuery}
        onDifficultyChange={setDifficultyFilter}
        onSelect={handleSelect}
        onCreate={handleCreate}
        status={status}
      />
      <main className="main-pane">
        {status === 'loading' ? (
          <div className="empty-state">
            <p className="empty-brand">Solve Log</p>
            <h1>Loading notes from SQLite…</h1>
          </div>
        ) : status === 'error' && notes.length === 0 ? (
          <div className="empty-state">
            <p className="empty-brand">Solve Log</p>
            <h1>Database unreachable</h1>
            <p className="empty-copy">{error}</p>
            <p className="empty-copy">Run <code>npm run dev</code> so the API starts with Vite.</p>
          </div>
        ) : selected && detailOpen ? (
          <NoteEditor
            key={selected.id}
            note={selected}
            onChange={handleUpdate}
            onDelete={handleDelete}
            onBack={handleBack}
          />
        ) : (
          <EmptyState onCreate={handleCreate} hasNotes={notes.length > 0} />
        )}
      </main>
    </div>
  )
}
