// Same public interface as the V1 BooksContext.
// V2 uses Supabase internally.
//
// UI normally uses book_code (RV-001, RV-002...).
// For safety, mutation functions also accept the real Supabase UUID
// because moved wishlist books can temporarily carry dbId/id values.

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

  // ================================================================
  // REFRESH
  // ================================================================

  const refresh = useCallback(async () => {
    try {
      setLoading(true)

      const data = await storage.fetchBooks()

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

  // ================================================================
  // FIND BOOK
  // ================================================================
  //
  // Normal case:
  //   id = RV-286
  //
  // Moved wishlist / stale modal case:
  //   id = Supabase UUID
  //
  // Accept both.
  // ================================================================

  const findBook = useCallback(
    (id) => {
      const book = books.find(
        (b) =>
          b.id === id ||
          b.dbId === id
      )

      if (!book) {
        throw new Error(
          `Book ${id} not found in current list.`
        )
      }

      return book
    },
    [books]
  )

  // ================================================================
  // ADD BOOK
  // ================================================================

  const addBook = useCallback(
    async (data) => {
      await storage.addBook(data)

      await refresh()
    },
    [refresh]
  )

  // ================================================================
  // UPDATE BOOK
  // ================================================================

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

  // ================================================================
  // DELETE BOOK
  // ================================================================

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

  // ================================================================
  // ISSUE BOOK
  // ================================================================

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

  // ================================================================
  // RETURN BOOK
  // ================================================================

  const returnBook = useCallback(
    async (id) => {
      const book = findBook(id)

      if (!book.activeLoanId) {
        throw new Error(
          `Book ${id} has no active loan to return.`
        )
      }

      await storage.returnBook(
        book.activeLoanId
      )

      await refresh()
    },
    [findBook, refresh]
  )

  // ================================================================
  // STATS
  // ================================================================

  const stats = useMemo(() => {
    const total = books.length

    const borrowed =
      books.filter(
        (b) =>
          b.borrowStatus === 'Borrowed'
      ).length

    return {
      total,
      available:
        total - borrowed,
      borrowed,
    }
  }, [books])

  // ================================================================
  // CONTEXT VALUE
  // ================================================================

  const value = useMemo(
    () => ({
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
    <BooksContext.Provider
      value={value}
    >
      {children}
    </BooksContext.Provider>
  )
}

// ================================================================
// HOOK
// ================================================================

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