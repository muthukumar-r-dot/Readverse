import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react'

import * as storage from '../utils/storage.js'

const BooksContext = createContext(null)

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ============================================================
  // REFRESH
  // ============================================================

  const refresh = useCallback(async () => {
    try {
      setLoading(true)

      const data =
        await storage.fetchBooks()

      setBooks(data)
      setError(null)
    } catch (err) {
      console.error(
        'Failed to load books from Supabase.',
        err
      )

      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // ============================================================
  // FIND BOOK
  //
  // Accept BOTH:
  // RV-286
  // Supabase UUID
  //
  // This prevents ID mismatch between App.jsx,
  // BookDetailModal and BooksContext.
  // ============================================================

  const findBook = useCallback(
    (id) => {
      const book = books.find(
        (b) =>
          b.id === id ||
          b.dbId === id
      )

      if (!book) {
        console.error(
          'Book not found.',
          {
            requestedId: id,
            availableBooks: books.map(
              (b) => ({
                id: b.id,
                dbId: b.dbId,
                title: b.title,
              })
            ),
          }
        )

        throw new Error(
          `Book ${id} not found in current list.`
        )
      }

      return book
    },
    [books]
  )

  // ============================================================
  // ADD BOOK
  // ============================================================

  const addBook = useCallback(
    async (data) => {
      await storage.addBook(data)
      await refresh()
    },
    [refresh]
  )

  // ============================================================
  // UPDATE BOOK
  // ============================================================

  const updateBook = useCallback(
    async (id, updates) => {
      const book = findBook(id)

      await storage.updateBook(
        book.dbId,
        updates
      )

      await refresh()
    },
    [findBook, refresh]
  )

  // ============================================================
  // DELETE BOOK
  // ============================================================

  const deleteBook = useCallback(
    async (id) => {
      const book = findBook(id)

      await storage.deleteBook(
        book.dbId
      )

      await refresh()
    },
    [findBook, refresh]
  )

  // ============================================================
  // ISSUE BOOK
  // ============================================================

  const issueBook = useCallback(
    async (
      id,
      {
        borrowedBy,
        borrowDate,
        returnDate,
      }
    ) => {
      const book = findBook(id)

      await storage.issueBook(
        book.dbId,
        {
          borrowedBy,
          borrowDate,
          returnDate,
        }
      )

      await refresh()
    },
    [findBook, refresh]
  )

  // ============================================================
  // RETURN BOOK
  // ============================================================

  const returnBook = useCallback(
    async (id) => {
      const book = findBook(id)

      if (!book.activeLoanId) {
        throw new Error(
          `Book ${book.id} has no active loan to return.`
        )
      }

      await storage.returnBook(
        book.activeLoanId
      )

      await refresh()
    },
    [findBook, refresh]
  )

  // ============================================================
// STATS
// ============================================================

const stats = useMemo(() => {
  const total = books.length

  const borrowed =
    books.filter(
      (b) =>
        b.borrowStatus === 'Borrowed'
    ).length

  const read =
    books.filter(
      (b) =>
        String(b.readStatus || '')
          .trim()
          .toLowerCase() === 'read'
    ).length

  const unread =
    books.filter(
      (b) =>
        String(b.readStatus || '')
          .trim()
          .toLowerCase() === 'unread'
    ).length

   const currentreading = books.filter((b) =>
  ['currently reading', 'currentlyreading'].includes(
    String(b.readStatus || '').trim().toLowerCase()
  )
).length

  return {
    total,
    available: total - borrowed,
    borrowed,
    read,
    unread,
    currentreading,
  }
}, [books])

  // ============================================================
  // CONTEXT VALUE
  // ============================================================

  const value = useMemo(
    () => ({
      books,
      stats,
      loading,
      error,

      refresh,

      // Keep both names available
      // so existing App.jsx code works.
      refreshBooks: refresh,

      addBook,
      updateBook,
      deleteBook,
      issueBook,
      returnBook,
    }),
    [
      books,
      stats,
      loading,
      error,
      refresh,
      addBook,
      updateBook,
      deleteBook,
      issueBook,
      returnBook,
    ]
  )

  return (
    <BooksContext.Provider value={value}>
      {children}
    </BooksContext.Provider>
  )
}

export function useBooks() {
  const ctx =
    useContext(BooksContext)

  if (!ctx) {
    throw new Error(
      'useBooks must be used within a BooksProvider'
    )
  }

  return ctx
}