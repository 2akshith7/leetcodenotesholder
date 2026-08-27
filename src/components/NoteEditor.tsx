import { useState } from 'react'
import type { Difficulty, Note } from '../types'

interface NoteEditorProps {
  note: Note
  onChange: (note: Note) => void
  onDelete: (id: string) => void
  onBack: () => void
}

export function NoteEditor({ note, onChange, onDelete, onBack }: NoteEditorProps) {
  const [tagDraft, setTagDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  function patch(partial: Partial<Note>) {
    onChange({ ...note, ...partial })
  }

  function updateStep(index: number, value: string) {
    const steps = [...note.steps]
    steps[index] = value
    patch({ steps })
  }

  function addStep() {
    patch({ steps: [...note.steps, ''] })
  }

  function removeStep(index: number) {
    if (note.steps.length <= 1) {
      patch({ steps: [''] })
      return
    }
    patch({ steps: note.steps.filter((_, i) => i !== index) })
  }

  function addTag() {
    const tag = tagDraft.trim()
    if (!tag || note.tags.includes(tag)) {
      setTagDraft('')
      return
    }
    patch({ tags: [...note.tags, tag] })
    setTagDraft('')
  }

  function removeTag(tag: string) {
    patch({ tags: note.tags.filter((t) => t !== tag) })
  }

  return (
    <article className="editor">
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <button type="button" className="btn-back" onClick={onBack}>
            ← Problems
          </button>
          <time className="editor-updated" dateTime={note.updatedAt}>
            Updated{' '}
            {new Date(note.updatedAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </time>
        </div>
        {confirmDelete ? (
          <div className="delete-confirm">
            <span>Delete this note?</span>
            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(note.id)}
            >
              Delete
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-ghost danger-text"
            onClick={() => setConfirmDelete(true)}
          >
            Delete
          </button>
        )}
      </div>

      <div className="meta-row">
        <label className="field field-num">
          <span className="field-label">#</span>
          <input
            value={note.problemNumber}
            onChange={(e) => patch({ problemNumber: e.target.value })}
            placeholder="1"
            inputMode="numeric"
          />
        </label>
        <label className="field field-title">
          <span className="field-label">Problem</span>
          <input
            className="title-input"
            value={note.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Problem name"
          />
        </label>
        <label className="field field-diff">
          <span className="field-label">Difficulty</span>
          <select
            value={note.difficulty}
            onChange={(e) => patch({ difficulty: e.target.value as Difficulty })}
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </label>
      </div>

      <section className="section">
        <h2>Tags</h2>
        <div className="tags-row">
          {note.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag"
              onClick={() => removeTag(tag)}
              title="Remove tag"
            >
              {tag} ×
            </button>
          ))}
          <input
            className="tag-input"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
            placeholder="Add tag + Enter"
          />
        </div>
      </section>

      <section className="section">
        <h2>Key insight</h2>
        <textarea
          className="insight-input"
          rows={2}
          value={note.insight}
          onChange={(e) => patch({ insight: e.target.value })}
          placeholder="The one idea that unlocks the problem…"
        />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Thought process</h2>
          <button type="button" className="btn-ghost" onClick={addStep}>
            + Step
          </button>
        </div>
        <ol className="steps">
          {note.steps.map((step, i) => (
            <li key={i} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <textarea
                rows={2}
                value={step}
                onChange={(e) => updateStep(i, e.target.value)}
                placeholder={`What did you figure out in step ${i + 1}?`}
              />
              <button
                type="button"
                className="step-remove"
                onClick={() => removeStep(i)}
                aria-label={`Remove step ${i + 1}`}
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2>Solution notes / code</h2>
        <textarea
          className="code-input"
          rows={12}
          value={note.solution}
          onChange={(e) => patch({ solution: e.target.value })}
          placeholder="Paste your solution or sketch the approach…"
          spellCheck={false}
        />
      </section>

      <section className="section complexity">
        <label className="field">
          <span className="field-label">Time</span>
          <input
            value={note.timeComplexity}
            onChange={(e) => patch({ timeComplexity: e.target.value })}
            placeholder="O(n)"
          />
        </label>
        <label className="field">
          <span className="field-label">Space</span>
          <input
            value={note.spaceComplexity}
            onChange={(e) => patch({ spaceComplexity: e.target.value })}
            placeholder="O(1)"
          />
        </label>
      </section>
    </article>
  )
}
