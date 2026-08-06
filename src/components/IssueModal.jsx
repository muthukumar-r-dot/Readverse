import React, { useState } from 'react'
import Modal from './Modal.jsx'

function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function IssueModal({ book, onIssue, onClose }) {
  const [borrowedBy, setBorrowedBy] = useState('')
  const [borrowDate, setBorrowDate] = useState(today())
  const [returnDate, setReturnDate] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!borrowedBy.trim()) {
      setError('Enter who is borrowing this book.')
      return
    }
    onIssue(book.id, { borrowedBy: borrowedBy.trim(), borrowDate, returnDate })
    onClose()
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-sm">
      <form onSubmit={submit} className="p-6">
        <p className="font-mono text-[11px] tracking-wider text-inkfaint">{book.id}</p>
        <h2 className="font-display text-xl mt-1">Issue “{book.title}”</h2>

        <div className="mt-5 space-y-4">
          <Field label="Borrower name">
            <input
              autoFocus
              value={borrowedBy}
              onChange={(e) => { setBorrowedBy(e.target.value); setError('') }}
              placeholder="e.g. Atchaya"
              className="input"
            />
          </Field>
          <Field label="Issue date">
            <input type="date" value={borrowDate} onChange={(e) => setBorrowDate(e.target.value)} className="input" />
          </Field>
          <Field label="Expected return date (optional)">
            <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="input" />
          </Field>
          {error && <p className="text-rose text-sm">{error}</p>}
        </div>

        <div className="mt-6 flex gap-3 justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-line hover:bg-paper transition-colors">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-forest hover:bg-forest-dark text-white transition-colors">
            Issue book
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-inkfaint mb-1.5">{label}</span>
      {children}
    </label>
  )
}
