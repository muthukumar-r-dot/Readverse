import React, { useState } from 'react'
import Modal from './Modal.jsx'

const GENRES = ['Fiction', 'Historical Fiction', 'Essay', 'Biography', 'Poem', 'Short Story', 'Cinema']
const LANGUAGES = ['Tamil', 'English']
const SHELVES = ['Upper', 'Lower']
const READ_STATUSES = ['Read', 'Unread', 'Reading', 'Currently Reading']

export default function BookFormModal({ book, onSave, onClose }) {
  const isEdit = Boolean(book)
  const [form, setForm] = useState(() => ({
    title: book?.title || '',
    author: book?.author || '',
    genre: book?.genre || '',
    language: book?.language || 'Tamil',
    shelf: book?.shelf || 'Upper',
    readStatus: book?.readStatus || 'Unread',
    rating: book?.rating || '',
    notes: book?.notes || '',
  }))
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    onSave(form)
    onClose()
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={submit} className="p-6 sm:p-7">
        <h2 className="font-display text-xl">{isEdit ? 'Edit book' : 'Add a new book'}</h2>
        {isEdit && <p className="font-mono text-[11px] text-inkfaint mt-1">{book.id}</p>}

        <div className="mt-5 grid grid-cols-2 gap-4">
          <Field label="Title" full>
            <input autoFocus value={form.title} onChange={set('title')} className="input" placeholder="Book title" />
          </Field>
          <Field label="Author" full>
            <input value={form.author} onChange={set('author')} className="input" placeholder="Author name" />
          </Field>

          <Field label="Genre">
            <input list="genre-options" value={form.genre} onChange={set('genre')} className="input" placeholder="e.g. Fiction" />
            <datalist id="genre-options">
              {GENRES.map((g) => <option key={g} value={g} />)}
            </datalist>
          </Field>
          <Field label="Language">
            <select value={form.language} onChange={set('language')} className="input">
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </Field>

          <Field label="Shelf">
            <select value={form.shelf} onChange={set('shelf')} className="input">
              {SHELVES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Read status">
            <select value={form.readStatus} onChange={set('readStatus')} className="input">
              {READ_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Rating (0–5)">
            <input
              type="number"
              min="0"
              max="5"
              step="0.5"
              value={form.rating}
              onChange={set('rating')}
              className="input"
              placeholder="e.g. 4.5"
            />
          </Field>

          <Field label="Notes" full>
            <textarea value={form.notes} onChange={set('notes')} className="textarea" rows="2" placeholder="Optional notes" />
          </Field>
        </div>

        {error && <p className="text-rose text-sm mt-3">{error}</p>}

        <div className="mt-6 flex gap-3 justify-end">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">{isEdit ? 'Save changes' : 'Add book'}</button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, children, full }) {
  return (
    <label className={`block ${full ? 'col-span-2' : ''}`}>
      <span className="block text-xs font-medium text-inkfaint mb-1.5">{label}</span>
      {children}
    </label>
  )
}
