interface EmptyStateProps {
  onCreate: () => void
  hasNotes?: boolean
}

export function EmptyState({ onCreate, hasNotes = false }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-brand">Solve Log</p>
      {hasNotes ? (
        <>
          <h1>Pick a problem from the list.</h1>
          <p className="empty-copy">
            Click any note to open its fields, or start a new one.
          </p>
        </>
      ) : (
        <>
          <h1>Capture how you think through a problem.</h1>
          <p className="empty-copy">
            Steps, insights, and complexity — one place instead of notepad chaos.
          </p>
        </>
      )}
      <button type="button" className="btn-primary" onClick={onCreate}>
        {hasNotes ? 'New note' : 'Write your first note'}
      </button>
    </div>
  )
}
