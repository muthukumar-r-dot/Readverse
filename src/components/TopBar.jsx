import React from 'react'

export default function TopBar({ search, onSearchChange, view, onViewChange, onMenuClick, resultCount }) {
  return (
    <div className="sticky top-0 z-20 bg-paper/95 backdrop-blur border-b border-line">
      <div className="px-5 sm:px-8 py-4 flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden shrink-0 w-9 h-9 rounded-lg border border-line flex items-center justify-center"
          aria-label="Open menu"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="#20241F" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <div className="relative flex-1 max-w-xl">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-inkfaint"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
          >
            <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title or author…"
            className="w-full bg-card border border-line rounded-lg pl-10 pr-4 py-2.5 text-sm placeholder:text-inkfaint focus:border-forest transition-colors"
          />
        </div>

        <p className="hidden md:block text-sm text-inkfaint whitespace-nowrap">
          {resultCount} {resultCount === 1 ? 'book' : 'books'}
        </p>

        <div className="hidden sm:flex items-center bg-card border border-line rounded-lg p-1 shrink-0">
          <ViewButton active={view === 'grid'} onClick={() => onViewChange('grid')} label="Grid">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" />
              <rect x="8" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" />
              <rect x="1" y="8" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" />
              <rect x="8" y="8" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </ViewButton>
          <ViewButton active={view === 'list'} onClick={() => onViewChange('list')} label="List">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M1 2.5h13M1 7.5h13M1 12.5h13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </ViewButton>
        </div>
      </div>
    </div>
  )
}

function ViewButton({ active, onClick, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
        active ? 'bg-indigo text-white' : 'text-inkfaint hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
