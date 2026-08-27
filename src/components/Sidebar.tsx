import type { Note } from '../types'

interface SidebarProps {
  notes: Note[]
  totalCount: number
  selectedId: string | null
  query: string
  difficultyFilter: string
  onQueryChange: (q: string) => void
  onDifficultyChange: (d: string) => void
  onSelect: (id: string) => void
  onCreate: () => void
  status: 'loading' | 'ready' | 'saving' | 'saved' | 'error'
}

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const

const STATUS_LABEL: Record<SidebarProps['status'], string> = {
  loading: 'Connecting…',
  ready: 'SQLite ready',
  saving: 'Saving…',
  saved: 'Saved to SQLite',
  error: 'Save error',
}

export function Sidebar({
  notes,
  totalCount,
  selectedId,
  query,
  difficultyFilter,
  onQueryChange,
  onDifficultyChange,
  onSelect,
  onCreate,
  status,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <header className="brand">
        <p className="brand-mark">Solve Log</p>
        <p className="brand-sub">Your LeetCode thought journal</p>
        <p className={`db-status db-status-${status}`}>{STATUS_LABEL[status]}</p>
      </header>

      <button type="button" className="btn-primary" onClick={onCreate}>
        New note
      </button>

      <div className="filters">
        <label className="sr-only" htmlFor="search">
          Search notes
        </label>
        <input
          id="search"
          className="search-input"
          type="search"
          placeholder="Search title, #, tags…"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <div className="diff-pills" role="group" aria-label="Filter by difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              className={`diff-pill${difficultyFilter === d ? ' active' : ''}`}
              onClick={() => onDifficultyChange(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="note-list-meta">
        <span>
          {notes.length} of {totalCount}
        </span>
      </div>

      <ul className="note-list">
        {notes.length === 0 ? (
          <li className="note-list-empty">No notes match.</li>
        ) : (
          notes.map((note) => (
            <li key={note.id}>
              <button
                type="button"
                className={`note-item${selectedId === note.id ? ' selected' : ''}`}
                onClick={() => onSelect(note.id)}
              >
                <span className="note-item-top">
                  <span className="note-num">
                    {note.problemNumber ? `#${note.problemNumber}` : '—'}
                  </span>
                  <span className={`badge badge-${note.difficulty.toLowerCase()}`}>
                    {note.difficulty}
                  </span>
                </span>
                <span className="note-item-title">
                  {note.title || 'Untitled problem'}
                </span>
                {note.tags.length > 0 && (
                  <span className="note-item-tags">{note.tags.slice(0, 3).join(' · ')}</span>
                )}
              </button>
            </li>
          ))
        )}
      </ul>
    </aside>
  )
}
