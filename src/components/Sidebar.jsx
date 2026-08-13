import React from 'react'

const FILTERS = [
  { key: 'all', label: 'All books' },
  { key: 'available', label: 'Available' },
  { key: 'borrowed', label: 'Borrowed' },
]

export default function Sidebar({ stats, filter, onFilterChange, onAddBook, isOpen, onClose, isAdmin }) {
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
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-6 pt-7 pb-5 border-b border-white/10">
          <p className="font-mono text-[11px] tracking-[0.2em] text-white/50 uppercase">Est. Collection</p>
          <h1 className="font-display text-[26px] leading-tight mt-1">Readverse</h1>
          <p className="text-white/60 text-sm mt-1">Personal library catalog</p>
        </div>

        <div className="px-6 py-5 border-b border-white/10 grid grid-cols-3 gap-2">
          <StatBlock label="Total" value={stats.total} />
          <StatBlock label="Available" value={stats.available} accent="text-forest-light" />
          <StatBlock label="Borrowed" value={stats.borrowed} accent="text-ochre-light" />
        </div>

        <nav className="px-4 py-5 flex-1 overflow-y-auto scrollbar-thin">
          <p className="px-2 pb-2 font-mono text-[11px] tracking-[0.2em] text-white/40 uppercase">
            Shelf view
          </p>
          <ul className="space-y-1">
            {FILTERS.map((f) => (
              <li key={f.key}>
                <button
                  onClick={() => onFilterChange(f.key)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    filter === f.key
                      ? 'bg-white text-indigo font-medium'
                      : 'text-white/75 hover:bg-white/10'
                  }`}
                >
                  {f.label}
                  {f.key === 'available' && (
                    <span className="float-right tabular-nums opacity-70">{stats.available}</span>
                  )}
                  {f.key === 'borrowed' && (
                    <span className="float-right tabular-nums opacity-70">{stats.borrowed}</span>
                  )}
                  {f.key === 'all' && (
                    <span className="float-right tabular-nums opacity-70">{stats.total}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

      {isAdmin && (  
        <div className="p-4 border-t border-white/10">
          <button
            onClick={onAddBook}
            className="w-full bg-forest hover:bg-forest-dark transition-colors text-white rounded-lg py-2.5 text-sm font-medium"
          >
            + Add a book
          </button>
        </div>
      )}  
      </aside>
    </>
  )
}

function StatBlock({ label, value, accent = 'text-white' }) {
  return (
    <div>
      <p className={`font-display text-2xl tabular-nums ${accent}`}>{value}</p>
      <p className="text-[11px] text-white/50 uppercase tracking-wide mt-0.5">{label}</p>
    </div>
  )
}
