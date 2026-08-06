import React from 'react'
import StatusBadge from './StatusBadge.jsx'
import { genreColor } from '../utils/genreColor.js'

export default function BookCard({ book, onOpen }) {
  const color = genreColor(book.genre)
  return (
    <button
      onClick={() => onOpen(book)}
      className="group text-left bg-card border border-line rounded-card shadow-card hover:shadow-pop hover:-translate-y-0.5 transition-all duration-150 overflow-hidden flex flex-col"
    >
      <div className="h-1.5" style={{ backgroundColor: color }} />
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-[10px] tracking-wider text-inkfaint">{book.id}</span>
          <StatusBadge status={book.borrowStatus} />
        </div>

        <h3 className="font-display text-[17px] leading-snug mt-2 line-clamp-2 group-hover:text-forest-dark transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-inkfaint mt-1 line-clamp-1">{book.author || 'Unknown author'}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {book.genre && <Tag>{book.genre}</Tag>}
          {book.language && <Tag>{book.language}</Tag>}
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between text-xs text-inkfaint">
          <span>{book.shelf ? `${book.shelf} shelf` : ''}</span>
          {book.rating && (
            <span className="flex items-center gap-1 font-medium text-ink">
              <StarIcon /> {book.rating}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

function Tag({ children }) {
  return (
    <span className="text-[11px] px-2 py-0.5 rounded-full bg-paper border border-line text-inkfaint">
      {children}
    </span>
  )
}

function StarIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="#B8802E">
      <path d="M6 0.5l1.65 3.5 3.85.45-2.85 2.63.75 3.92L6 9.1 2.6 11l.75-3.92L.5 4.45l3.85-.45L6 0.5z" />
    </svg>
  )
}
