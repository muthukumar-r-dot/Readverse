import React from 'react'

export default function EmptyState({ search }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 px-6">
      <div className="w-14 h-14 rounded-full bg-card border border-line flex items-center justify-center mb-4">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M4 4h6v14H4a1 1 0 01-1-1V5a1 1 0 011-1zM18 4h-6v14h6a1 1 0 001-1V5a1 1 0 00-1-1z" stroke="#5C6259" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
      <h3 className="font-display text-lg">No books found</h3>
      <p className="text-sm text-inkfaint mt-1 max-w-xs">
        {search
          ? `Nothing matches “${search}”. Try a different title or author.`
          : 'No books match this filter yet.'}
      </p>
    </div>
  )
}
