import React from 'react'

const FILTERS = [
  { key: 'all', label: 'All books' },
  { key: 'available', label: 'Available' },
  { key: 'borrowed', label: 'Borrowed' },
  { key: 'read', label: 'Read' },
  { key: 'unread', label: 'Unread' },
  { key: 'currentreading', label: 'Current Reading' },
]

export default function Sidebar({
  stats,
  filter,
  onFilterChange,
  onAddBook,
  onAddWishlist,
  isOpen,
  onClose,
  isAdmin,
  showWishlist,
  onWishlistClick,
  onLibraryClick,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-ink/30 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 h-screen w-72 shrink-0 bg-indigo text-white flex flex-col z-40 transition-transform duration-200 ${
          isOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="px-6 pt-7 pb-5 border-b border-white/10">
          <p className="font-mono text-[11px] tracking-[0.2em] text-white/50 uppercase">
            Est. Collection
          </p>

          <h1 className="font-display text-[26px] leading-tight mt-1">
            Readverse
          </h1>

          <p className="text-white/60 text-sm mt-1">
            Personal library catalog
          </p>
        </div>

        {/* Stats */}
<div className="px-6 py-5 border-b border-white/10">

  {/* Main Stats */}
  <div className="grid grid-cols-3 gap-3">
    <StatBlock
      label="Total"
      value={stats.total}
    />

    <StatBlock
      label="Available"
      value={stats.available}
      accent="text-forest-light"
    />

    <StatBlock
      label="Borrowed"
      value={stats.borrowed}
      accent="text-ochre-light"
    />
  </div>

  {/* Read / Unread Stats */}
  <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
    <StatBlock
      label="Read"
      value={stats.read ?? 0}
      accent="text-green-300"
    />

    <StatBlock
      label="Unread"
      value={stats.unread ?? 0}
      accent="text-yellow-300"
    />
    <StatBlock
      label="Current Reading"
      value={stats.currentreading ?? 0}
      accent="text-yellow-300"
    />

  </div>

</div>
        {/* Navigation */}
        <nav className="px-4 py-5 flex-1 overflow-y-auto scrollbar-thin">
          <p className="px-2 pb-2 font-mono text-[11px] tracking-[0.2em] text-white/40 uppercase">
            Shelf view
          </p>

          {/* ========================= */}
          {/* MY LIBRARY */}
          {/* ========================= */}

          <button
            onClick={onLibraryClick}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
              !showWishlist
                ? 'bg-white text-indigo font-medium'
                : 'text-white/75 hover:bg-white/10'
            }`}
          >
            📚 My Library
          </button>

          {/* Library submenu */}
          {!showWishlist && (
            <ul className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-2">
              {FILTERS.map((f) => (
                <li key={f.key}>
                  <button
                    onClick={() => onFilterChange(f.key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filter === f.key
                        ? 'bg-white/10 text-white font-medium'
                        : 'text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {f.label}

                    {f.key === 'all' && (
                      <span className="float-right tabular-nums opacity-70">
                        {stats.total}
                      </span>
                    )}

                    {f.key === 'available' && (
                      <span className="float-right tabular-nums opacity-70">
                        {stats.available}
                      </span>
                    )}

                    {f.key === 'borrowed' && (
                      <span className="float-right tabular-nums opacity-70">
                        {stats.borrowed}
                      </span>
                    )}
                    {f.key === 'read' && (
  <span className="float-right tabular-nums opacity-70">
    {stats.read}
  </span>
)}

{f.key === 'unread' && (
  <span className="float-right tabular-nums opacity-70">
    {stats.unread}
  </span>
)}

{f.key === 'currentreading' && (
  <span className="float-right tabular-nums opacity-70">
    {stats.currentreading}
  </span>
)}
                  </button>
                </li>
              ))}

              {/* Admin only */}
              {isAdmin && (
                <li>
                  <button
                    onClick={onAddBook}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    + Add a book
                  </button>
                </li>
              )}
            </ul>
          )}

          {/* ========================= */}
          {/* WISHLIST */}
          {/* ========================= */}

          <button
            onClick={onWishlistClick}
            className={`w-full text-left px-3 py-2.5 mt-2 rounded-lg text-sm transition-colors ${
              showWishlist
                ? 'bg-white text-indigo font-medium'
                : 'text-white/75 hover:bg-white/10'
            }`}
          >
            <span className="text-red-500 text-lg font-bold">
              ♥
            </span>{' '}
            Wishlist
          </button>

          {/* Wishlist submenu */}
          {showWishlist && isAdmin && (
            <ul className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-2">
              <li>
                <button
                  onClick={onAddWishlist}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                >
                  + Add to Wishlist
                </button>
              </li>
            </ul>
          )}
        </nav>
      </aside>
    </>
  )
}

function StatBlock({
  label,
  value,
  accent = 'text-white',
}) {
  return (
    <div>
      <p className={`font-display text-2xl tabular-nums ${accent}`}>
        {value}
      </p>

      <p className="text-[11px] text-white/50 uppercase tracking-wide mt-0.5">
        {label}
      </p>
    </div>
  )
}