import React from 'react'
import StatusBadge from './StatusBadge.jsx'
import { genreColor } from '../utils/genreColor.js'

export default function BookRow({ book, onOpen }) {
  const color = genreColor(book.genre)
  return (
    <button
      onClick={() => onOpen(book)}
      className="group w-full text-left bg-card border border-line rounded-lg hover:border-forest/50 transition-colors flex items-center gap-4 px-4 py-3"
    >
      <span className="w-1.5 h-9 rounded-full shrink-0" style={{ backgroundColor: color }} />

      <span className="font-mono text-[11px] text-inkfaint w-16 shrink-0 hidden sm:block">{book.id}</span>

      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] truncate group-hover:text-forest-dark transition-colors">
          {book.title}
        </p>
        <p className="text-xs text-inkfaint truncate">{book.author || 'Unknown author'}</p>
      </div>

      <span className="text-xs text-inkfaint hidden md:block w-32 truncate">{book.genre}</span>
      <span className="text-xs text-inkfaint hidden lg:block w-20 truncate">{book.language}</span>
      <span className="text-xs text-inkfaint hidden lg:block w-24 truncate">
        {book.borrowStatus === 'Borrowed' ? book.borrowedBy : '—'}
      </span>

      <span className="shrink-0">
        <StatusBadge status={book.borrowStatus} />
      </span>
    </button>
  )
}
