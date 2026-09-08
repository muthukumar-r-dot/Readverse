import React, { useMemo, useState } from 'react'
import { useBooks } from './context/BooksContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import TopBar from './components/TopBar.jsx'
import BookCard from './components/BookCard.jsx'
import BookRow from './components/BookRow.jsx'
import EmptyState from './components/EmptyState.jsx'
import BookDetailModal from './components/BookDetailModal.jsx'
import BookFormModal from './components/BookFormModal.jsx'
import WishlistFormModal from './components/WishlistFormModal.jsx'
import IssueModal from './components/IssueModal.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { useWishlist } from './context/WishlistContext.jsx'

export default function App() {
  const { isAdmin } = useAuth()

  const {
    books,
    stats,
    addBook,
    updateBook,
    deleteBook,
    issueBook,
    returnBook,
    refresh: refreshBooks,
  } = useBooks()

  const {
    wishlist,
    addWishlist,
    updateWishlist,
    removeWishlist,
    moveToLibrary,
    refreshWishlist,
  } = useWishlist()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('grid')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [showWishlist, setShowWishlist] = useState(false)
  const [showWishlistForm, setShowWishlistForm] = useState(false)

  const [selectedBook, setSelectedBook] = useState(null)
  const [selectedWishlist, setSelectedWishlist] = useState(null)

  // undefined = closed
  // null = add
  // object = edit
  const [formBook, setFormBook] = useState(undefined)

  const [issuingBook, setIssuingBook] = useState(null)

  const [confirmAction, setConfirmAction] = useState(null)

  // ============================================================
  // LIBRARY FILTER
  // ============================================================

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return books.filter((b) => {
      if (
        filter === 'available' &&
        b.borrowStatus !== 'Available'
      ) {
        return false
      }

      if (
        filter === 'borrowed' &&
        b.borrowStatus !== 'Borrowed'
      ) {
        return false
      }
      const readStatus = String(
      b.readStatus || ''
      )
  .trim()
  .toLowerCase()

if (
  filter === 'read' &&
  readStatus !== 'read'
) {
  return false
}

if (
  filter === 'unread' &&
  readStatus !== 'unread'
) {
  return false
}

if (
  filter === 'currentreading' &&
  ![
    'currently reading',
    'currentlyreading',
  ].includes(readStatus)
) {
  return false
}

      if (!q) return true

      return (
        (b.title || '')
          .toLowerCase()
          .includes(q) ||
        (b.author || '')
          .toLowerCase()
          .includes(q)
      )
    })
  }, [books, search, filter])

  // ============================================================
  // WISHLIST FILTER
  // ============================================================

  const filteredWishlist = useMemo(() => {
    const q = search.trim().toLowerCase()

    if (!q) return wishlist

    return wishlist.filter((item) => {
      return (
        (item.title || '')
          .toLowerCase()
          .includes(q) ||
        (item.author || '')
          .toLowerCase()
          .includes(q)
      )
    })
  }, [wishlist, search])

  // ============================================================
  // LIVE SELECTED BOOK
  // ============================================================

  const liveSelectedBook = selectedBook
    ? books.find(
        (b) => b.id === selectedBook.id
      ) || null
    : null

  // ============================================================
  // LIBRARY SAVE
  // ============================================================

  const handleSaveForm = async (data) => {
    try {
      if (formBook) {
        // BooksContext expects RV-001 style UI ID
        await updateBook(formBook.id, data)
      } else {
        await addBook(data)
      }

      setFormBook(undefined)
    } catch (error) {
      console.error(
        'Failed to save book:',
        error
      )

      alert(
        error?.message ||
          'Failed to save book.'
      )
    }
  }

  // ============================================================
  // WISHLIST ADD
  // ============================================================

  const handleAddWishlist = async (data) => {
    try {
      await addWishlist(data)
      setShowWishlistForm(false)
    } catch (error) {
      console.error(
        'Failed to add wishlist item:',
        error
      )

      alert(
        error?.message ||
          'Failed to add wishlist item.'
      )
    }
  }

  // ============================================================
  // WISHLIST EDIT
  // ============================================================

  const handleWishlistSave = async (data) => {
    if (!selectedWishlist) return

    try {
      // WishlistContext expects UI ID = WL-001
      await updateWishlist(
        selectedWishlist.id,
        data
      )

      // Keep modal data in sync
      setSelectedWishlist((prev) => ({
        ...prev,
        ...data,
      }))
    } catch (error) {
      console.error(
        'Failed to update wishlist item:',
        error
      )

      alert(
        error?.message ||
          'Failed to update wishlist item.'
      )

      throw error
    }
  }

  // ============================================================
  // MOVE WISHLIST -> LIBRARY
  // ============================================================

  const handleMoveToLibrary = async () => {
    if (!selectedWishlist) return

    const itemTitle =
      selectedWishlist.title

    try {
      // WishlistContext expects UI ID = WL-001
      await moveToLibrary(
        selectedWishlist.id
      )

      setSelectedWishlist(null)

      await refreshWishlist()

      if (refreshBooks) {
        await refreshBooks()
      }

      alert(
        `"${itemTitle}" has been added to My Library.`
      )
    } catch (error) {
      console.error(
        'Failed to move wishlist item:',
        error
      )

      alert(
        error?.message ||
          'Failed to move book to library.'
      )
    }
  }

  // ============================================================
  // DELETE WISHLIST
  // ============================================================

  const handleDeleteWishlist = async () => {
    if (!selectedWishlist) return

    try {
      // WishlistContext expects UI ID = WL-001
      await removeWishlist(
        selectedWishlist.id
      )

      setSelectedWishlist(null)
    } catch (error) {
      console.error(
        'Failed to delete wishlist item:',
        error
      )

      alert(
        error?.message ||
          'Failed to delete wishlist item.'
      )
    }
  }

  // ============================================================
  // CONFIRM ACTION
  // ============================================================

  const handleConfirm = async () => {
    if (!confirmAction) return

    try {
      // --------------------------------------------------------
      // DELETE LIBRARY BOOK
      // --------------------------------------------------------
      if (confirmAction.type === 'delete') {
        // IMPORTANT:
        // BooksContext expects RV-001 style UI ID.
        // DO NOT pass dbId UUID here.
        await deleteBook(
          confirmAction.book.id
        )

        setSelectedBook(null)
      }

      // --------------------------------------------------------
      // RETURN BOOK
      // --------------------------------------------------------
      if (confirmAction.type === 'return') {
        // IMPORTANT:
        // BooksContext.returnBook() expects
        // book.id (RV-001), not activeLoanId.
        await returnBook(
          confirmAction.book.id
        )
      }
    } catch (error) {
      console.error(
        'Confirmation action failed:',
        error
      )

      alert(
        error?.message ||
          'Action failed.'
      )
    } finally {
      setConfirmAction(null)
    }
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="min-h-screen flex">

      {/* ====================================================== */}
      {/* SIDEBAR */}
      {/* ====================================================== */}

      <Sidebar
        stats={stats}
        filter={filter}
        isAdmin={isAdmin}
        showWishlist={showWishlist}

        onWishlistClick={() => {
          setShowWishlist(true)
          setSelectedBook(null)
          setSidebarOpen(false)
        }}

        onLibraryClick={() => {
          setShowWishlist(false)
          setSelectedWishlist(null)
          setSidebarOpen(false)
        }}

        onFilterChange={(f) => {
          setShowWishlist(false)
          setSelectedWishlist(null)
          setFilter(f)
          setSidebarOpen(false)
        }}

        onAddBook={() => {
          setShowWishlist(false)
          setFormBook(null)
          setSidebarOpen(false)
        }}

        onAddWishlist={() => {
          setShowWishlist(true)
          setShowWishlistForm(true)
          setSidebarOpen(false)
        }}

        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      {/* ====================================================== */}
      {/* MAIN */}
      {/* ====================================================== */}

      <div className="flex-1 min-w-0">

        <TopBar
          search={search}
          onSearchChange={setSearch}
          view={view}
          onViewChange={setView}
          onMenuClick={() =>
            setSidebarOpen(true)
          }
          resultCount={
            showWishlist
              ? filteredWishlist.length
              : filtered.length
          }
        />

        <main className="px-5 sm:px-8 py-6">

          {/* ================================================== */}
          {/* WISHLIST */}
          {/* ================================================== */}

          {showWishlist ? (
            <>
              <div className="mb-6 flex items-center justify-between">

                <div>
                  <h2 className="font-display text-2xl">
                    My Wishlist
                  </h2>

                  <p className="text-sm text-inkfaint mt-1">
                    {filteredWishlist.length}{' '}
                    {filteredWishlist.length === 1
                      ? 'book'
                      : 'books'}{' '}
                    saved
                  </p>
                </div>

                {isAdmin && (
                  <button
                    onClick={() =>
                      setShowWishlistForm(true)
                    }
                    className="bg-indigo text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-dark"
                  >
                    + Add to Wishlist
                  </button>
                )}

              </div>

              {filteredWishlist.length === 0 ? (
                <EmptyState search="" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

                  {filteredWishlist.map(
                    (item) => (
                      <WishlistCard
                        key={
                          item.dbId ||
                          item.id
                        }
                        item={item}
                        isAdmin={isAdmin}
                        onOpen={() =>
                          setSelectedWishlist(
                            item
                          )
                        }
                      />
                    )
                  )}

                </div>
              )}
            </>
          ) : (

            /* ================================================= */
            /* LIBRARY */
            /* ================================================= */

            <>
              {filtered.length === 0 ? (
                <EmptyState search={search} />
              ) : view === 'grid' ? (

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

                  {filtered.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      onOpen={setSelectedBook}
                    />
                  ))}

                </div>

              ) : (

                <div className="space-y-2">

                  {filtered.map((book) => (
                    <BookRow
                      key={book.id}
                      book={book}
                      onOpen={setSelectedBook}
                    />
                  ))}

                </div>

              )}
            </>
          )}

        </main>
      </div>

      {/* ====================================================== */}
      {/* LIBRARY BOOK DETAIL */}
      {/* ====================================================== */}

      {liveSelectedBook && (
        <BookDetailModal
          book={liveSelectedBook}
          onClose={() =>
            setSelectedBook(null)
          }
          isAdmin={isAdmin}

          onEdit={(b) =>
            setFormBook(b)
          }

          onDelete={(b) =>
            setConfirmAction({
              type: 'delete',
              book: b,
            })
          }

          onIssue={(b) =>
            setIssuingBook(b)
          }

          onReturn={(b) =>
            setConfirmAction({
              type: 'return',
              book: b,
            })
          }
        />
      )}

      {/* ====================================================== */}
      {/* LIBRARY FORM */}
      {/* ====================================================== */}

      {formBook !== undefined && (
        <BookFormModal
          book={formBook}
          onSave={handleSaveForm}
          onClose={() =>
            setFormBook(undefined)
          }
        />
      )}

      {/* ====================================================== */}
      {/* WISHLIST ADD FORM */}
      {/* ====================================================== */}

      {showWishlistForm && (
        <WishlistFormModal
          onSave={handleAddWishlist}
          onClose={() =>
            setShowWishlistForm(false)
          }
        />
      )}

      {/* ====================================================== */}
      {/* WISHLIST DETAIL */}
      {/* ====================================================== */}

      {selectedWishlist && (
        <WishlistDetailModal
          item={selectedWishlist}
          isAdmin={isAdmin}
          onClose={() =>
            setSelectedWishlist(null)
          }
          onSave={handleWishlistSave}
          onDelete={handleDeleteWishlist}
          onMoveToLibrary={
            handleMoveToLibrary
          }
        />
      )}

      {/* ====================================================== */}
      {/* ISSUE BOOK */}
      {/* ====================================================== */}

      {issuingBook && (
        <IssueModal
          book={issuingBook}
          onIssue={issueBook}
          onClose={() =>
            setIssuingBook(null)
          }
        />
      )}

      {/* ====================================================== */}
      {/* DELETE CONFIRM */}
      {/* ====================================================== */}

      {confirmAction &&
        confirmAction.type === 'delete' && (
          <ConfirmDialog
            title="Delete this book?"
            message={`“${confirmAction.book.title}” will be permanently removed from your library. This can't be undone.`}
            confirmLabel="Delete"
            tone="rose"
            onConfirm={handleConfirm}
            onCancel={() =>
              setConfirmAction(null)
            }
          />
        )}

      {/* ====================================================== */}
      {/* RETURN CONFIRM */}
      {/* ====================================================== */}

      {confirmAction &&
        confirmAction.type === 'return' && (
          <ConfirmDialog
            title="Mark as returned?"
            message={`“${confirmAction.book.title}” will be marked available again.`}
            confirmLabel="Mark returned"
            tone="forest"
            onConfirm={handleConfirm}
            onCancel={() =>
              setConfirmAction(null)
            }
          />
        )}

    </div>
  )
}

/* ========================================================= */
/* WISHLIST CARD */
/* ========================================================= */

function WishlistCard({
  item,
  onOpen,
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-left bg-white border border-ink/10 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-indigo/20 transition-all"
    >
      <div className="flex items-start justify-between gap-3">

        <span className="font-mono text-[11px] tracking-wide text-indigo bg-indigo/5 px-2 py-1 rounded">
          {item.wishlistCode ||
            item.id}
        </span>

        <span className="text-rose text-lg">
          ♥
        </span>

      </div>

      <h3 className="font-display text-lg mt-4 line-clamp-2">
        {item.title}
      </h3>

      <p className="text-sm text-inkfaint mt-1">
        {item.author ||
          'Unknown author'}
      </p>

      <div className="flex flex-wrap gap-2 mt-4">

        {item.genre && (
          <span className="text-[11px] px-2 py-1 rounded bg-ink/5 text-inkfaint">
            {item.genre}
          </span>
        )}

        {item.language && (
          <span className="text-[11px] px-2 py-1 rounded bg-ink/5 text-inkfaint">
            {item.language}
          </span>
        )}

      </div>

      <p className="text-xs text-indigo mt-4">
        Click to view →
      </p>
    </button>
  )
}

/* ========================================================= */
/* WISHLIST DETAIL MODAL */
/* ========================================================= */

function WishlistDetailModal({
  item,
  isAdmin,
  onClose,
  onSave,
  onDelete,
  onMoveToLibrary,
}) {
  const [editing, setEditing] =
    useState(false)

  const [saving, setSaving] =
    useState(false)

  const [form, setForm] =
    useState({
      title: item.title || '',
      author: item.author || '',
      genre: item.genre || '',
      language: item.language || '',
      notes: item.notes || '',
    })

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = async () => {
    if (!form.title.trim()) return

    try {
      setSaving(true)

      await onSave(form)

      setEditing(false)
    } catch (error) {
      console.error(
        'Wishlist update failed:',
        error
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">

      <div className="w-full max-w-lg bg-white rounded-xl shadow-xl overflow-hidden">

        {/* HEADER */}

        <div className="px-6 py-5 border-b border-ink/10 flex items-start justify-between">

          <div>
            <span className="font-mono text-xs text-indigo">
              {item.wishlistCode ||
                item.id}
            </span>

            <h2 className="font-display text-2xl mt-1">
              {editing
                ? 'Edit Wishlist'
                : item.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="text-inkfaint hover:text-ink text-xl"
          >
            ×
          </button>

        </div>

        {/* BODY */}

        <div className="px-6 py-5 space-y-4">

          {editing ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Author
                </label>

                <input
                  name="author"
                  value={form.author}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Genre
                </label>

                <select
                  name="genre"
                  value={form.genre}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo bg-white"
                >
                  <option value="">
                    Select genre
                  </option>

                  <option value="Fiction">
                    Fiction
                  </option>

                  <option value="Non Fiction">
                    Non Fiction
                  </option>

                  <option value="Essay">
                    Essay
                  </option>

                  <option value="Poem">
                    Poem
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Language
                </label>

                <select
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo bg-white"
                >
                  <option value="">
                    Select language
                  </option>

                  <option value="Tamil">
                    Tamil
                  </option>

                  <option value="English">
                    English
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo resize-none"
                />
              </div>
            </>
          ) : (
            <>
              <InfoRow
                label="Wishlist ID"
                value={
                  item.wishlistCode ||
                  item.id
                }
              />

              <InfoRow
                label="Author"
                value={
                  item.author ||
                  'Not specified'
                }
              />

              <InfoRow
                label="Genre"
                value={
                  item.genre ||
                  'Not specified'
                }
              />

              <InfoRow
                label="Language"
                value={
                  item.language ||
                  'Not specified'
                }
              />

              {item.notes && (
                <div>
                  <p className="text-xs text-inkfaint uppercase tracking-wide">
                    Notes
                  </p>

                  <p className="text-sm mt-1">
                    {item.notes}
                  </p>
                </div>
              )}
            </>
          )}

        </div>

        {/* FOOTER */}

        <div className="px-6 py-4 border-t border-ink/10 flex flex-wrap justify-end gap-2">

          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm text-inkfaint hover:bg-ink/5"
          >
            Close
          </button>

          {isAdmin && !editing && (
            <>
              <button
                onClick={() =>
                  setEditing(true)
                }
                className="px-4 py-2.5 rounded-lg text-sm border border-ink/10 hover:bg-ink/5"
              >
                Edit
              </button>

              <button
                onClick={onDelete}
                className="px-4 py-2.5 rounded-lg text-sm text-rose hover:bg-rose/5"
              >
                Delete
              </button>

              <button
                onClick={onMoveToLibrary}
                className="px-4 py-2.5 rounded-lg bg-forest text-white text-sm font-medium hover:bg-forest-dark"
              >
                📚 Move to Library
              </button>
            </>
          )}

          {isAdmin && editing && (
            <>
              <button
                onClick={() =>
                  setEditing(false)
                }
                disabled={saving}
                className="px-4 py-2.5 rounded-lg text-sm text-inkfaint hover:bg-ink/5"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={
                  saving ||
                  !form.title.trim()
                }
                className="px-4 py-2.5 rounded-lg bg-indigo text-white text-sm font-medium hover:bg-indigo-dark disabled:opacity-50"
              >
                {saving
                  ? 'Saving…'
                  : 'Save Changes'}
              </button>
            </>
          )}

        </div>

      </div>
    </div>
  )
}

/* ========================================================= */
/* INFO ROW */
/* ========================================================= */

function InfoRow({
  label,
  value,
}) {
  return (
    <div>
      <p className="text-xs text-inkfaint uppercase tracking-wide">
        {label}
      </p>

      <p className="text-sm mt-1">
        {value}
      </p>
    </div>
  )
}