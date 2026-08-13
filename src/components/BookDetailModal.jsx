import React from 'react'
import Modal from './Modal.jsx'
import StatusBadge from './StatusBadge.jsx'
import { genreColor } from '../utils/genreColor.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function BookDetailModal({ book, onClose, onEdit, onDelete, onIssue, onReturn }) {
  const { isAdmin } = useAuth()
  const color = genreColor(book.genre)
  return (
    <Modal onClose={onClose} maxWidth="max-w-xl">
      <div className="h-2" style={{ backgroundColor: color }} />
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-wider text-inkfaint">{book.id}</p>
            <h2 className="font-display text-2xl leading-snug mt-1">{book.title}</h2>
            <p className="text-inkfaint mt-1">{book.author || 'Unknown author'}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 w-8 h-8 rounded-lg hover:bg-paper flex items-center justify-center transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 2l12 12M14 2L2 14" stroke="#20241F" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-4">
          <StatusBadge status={book.borrowStatus} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <Detail label="Genre" value={book.genre} />
          <Detail label="Language" value={book.language} />
          <Detail label="Shelf" value={book.shelf} />
          <Detail label="Read status" value={book.readStatus} />
          <Detail label="Rating" value={book.rating ? `★ ${book.rating} / 5` : '—'} />
          <Detail label="Notes" value={book.notes} />
        </dl>

        {book.borrowStatus === 'Borrowed' && (
          <div className="mt-5 bg-ochre-light border border-ochre/20 rounded-lg p-4">
            <p className="text-xs font-medium text-ochre-dark uppercase tracking-wide">Currently borrowed</p>
            <dl className="mt-2 grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-inkfaint text-xs">Borrower</dt>
                <dd className="font-medium mt-0.5">{book.borrowedBy || '—'}</dd>
              </div>
              <div>
                <dt className="text-inkfaint text-xs">Issued</dt>
                <dd className="font-medium mt-0.5">{book.borrowDate || '—'}</dd>
              </div>
              <div>
                <dt className="text-inkfaint text-xs">Due back</dt>
                <dd className="font-medium mt-0.5">{book.returnDate || '—'}</dd>
              </div>
            </dl>
          </div>
        )}
      {isAdmin && (
        <div className="mt-6 flex flex-wrap gap-2.5">
          {book.borrowStatus === 'Available' ? (
            <button onClick={() => onIssue(book)} className="btn-primary">
              Issue this book
            </button>
          ) : (
            <button onClick={() => onReturn(book)} className="btn-primary">
              Mark as returned
            </button>
          )}
          <button onClick={() => onEdit(book)} className="btn-secondary">
            Edit details
          </button>
          <button onClick={() => onDelete(book)} className="btn-danger">
            Delete
          </button>
        </div>
      )}  
      </div>
    </Modal>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-inkfaint text-xs uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5">{value || '—'}</dd>
    </div>
  )
}
