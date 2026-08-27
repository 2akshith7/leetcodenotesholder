import type { Note } from './types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed (${res.status})`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export function fetchNotes(): Promise<Note[]> {
  return request<Note[]>('/api/notes')
}

export function createNoteApi(note: Note): Promise<Note> {
  return request<Note>('/api/notes', {
    method: 'POST',
    body: JSON.stringify(note),
  })
}

export function updateNoteApi(note: Note): Promise<Note> {
  return request<Note>(`/api/notes/${note.id}`, {
    method: 'PUT',
    body: JSON.stringify(note),
  })
}

export function deleteNoteApi(id: string): Promise<void> {
  return request<void>(`/api/notes/${id}`, { method: 'DELETE' })
}
