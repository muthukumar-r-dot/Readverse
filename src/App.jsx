import React, { useMemo, useState } from 'react'
import { useBooks } from './context/BooksContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import TopBar from './components/TopBar.jsx'
import BookCard from './components/BookCard.jsx'
import BookRow from './components/BookRow.jsx'
import EmptyState from './components/EmptyState.jsx'
import BookDetailModal from './components/BookDetailModal.jsx'
import BookFormModal from './components/BookFormModal.jsx'
import IssueModal from './components/IssueModal.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import { useAuth } from './context/AuthContext.jsx'

export default function App() {
  const { isAdmin } = useAuth()
  const { books, stats, addBook, updateBook, deleteBook, issueBook, returnBook } = useBooks()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('grid')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [selectedBook, setSelectedBook] = useState(null)
  const [formBook, setFormBook] = useState(undefined) // undefined = closed, null = add, object = edit
  const [issuingBook, setIssuingBook] = useState(null)
  const [confirmAction, setConfirmAction] = useState(null) // { type: 'delete'|'return', book }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter((b) => {
      if (filter === 'available' && b.borrowStatus !== 'Available') return false
      if (filter === 'borrowed' && b.borrowStatus !== 'Borrowed') return false
      if (!q) return true
      return b.title.toLowerCase().includes(q) || (b.author || '').toLowerCase().includes(q)
    })
  }, [books, search, filter])

  // Keep the open detail modal's data fresh after edits/issues/returns.
  const liveSelectedBook = selectedBook ? books.find((b) => b.id === selectedBook.id) || null : null

  const handleSaveForm = (data) => {
    if (formBook) {
      updateBook(formBook.id, data)
    } else {
      addBook(data)
    }
  }

  const handleConfirm = () => {
    if (!confirmAction) return
    if (confirmAction.type === 'delete') {
      deleteBook(confirmAction.book.id)
      setSelectedBook(null)
    } else if (confirmAction.type === 'return') {
      returnBook(confirmAction.book.id)
    }
    setConfirmAction(null)
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar
        stats={stats}
        filter={filter}
        isAdmin={isAdmin}
        onFilterChange={(f) => { setFilter(f); setSidebarOpen(false) }}
        onAddBook={() => { setFormBook(null); setSidebarOpen(false) }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0">
        <TopBar
          search={search}
          onSearchChange={setSearch}
          view={view}
          onViewChange={setView}
          onMenuClick={() => setSidebarOpen(true)}
          resultCount={filtered.length}
        />

        <main className="px-5 sm:px-8 py-6">
          {filtered.length === 0 ? (
            <EmptyState search={search} />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((book) => (
                <BookCard key={book.id} book={book} onOpen={setSelectedBook} />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((book) => (
                <BookRow key={book.id} book={book} onOpen={setSelectedBook} />
              ))}
            </div>
          )}
        </main>
      </div>

      {liveSelectedBook && (
        <BookDetailModal
          book={liveSelectedBook}
          onClose={() => setSelectedBook(null)}
          isAdmin={isAdmin}
          onEdit={(b) => setFormBook(b)}
          onDelete={(b) => setConfirmAction({ type: 'delete', book: b })}
          onIssue={(b) => setIssuingBook(b)}
          onReturn={(b) => setConfirmAction({ type: 'return', book: b })}
        />
      )}

      {formBook !== undefined && (
        <BookFormModal
          book={formBook}
          onSave={handleSaveForm}
          onClose={() => setFormBook(undefined)}
        />
      )}

      {issuingBook && (
        <IssueModal
          book={issuingBook}
          onIssue={issueBook}
          onClose={() => setIssuingBook(null)}
        />
      )}

      {confirmAction && confirmAction.type === 'delete' && (
        <ConfirmDialog
          title="Delete this book?"
          message={`“${confirmAction.book.title}” will be permanently removed from your library. This can't be undone.`}
          confirmLabel="Delete"
          tone="rose"
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {confirmAction && confirmAction.type === 'return' && (
        <ConfirmDialog
          title="Mark as returned?"
          message={`“${confirmAction.book.title}” will be marked available again.`}
          confirmLabel="Mark returned"
          tone="forest"
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </div>
  )
}
