// Same public interface as the V1 BooksContext (books, stats, addBook,
// updateBook, deleteBook, issueBook, returnBook) so App.jsx and every
// existing component work with NO changes. Internally this now talks to
// Supabase (async) instead of localStorage (sync), and re-fetches after
// each mutation to stay in sync with the database.
//
// All the mutation functions here still take the V1-style `id` (the
// "RV-001" book_code), exactly like before -- the lookup to the real
// database uuid happens internally via storage.js.

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import * as storage from '../utils/storage.js'

const BooksContext = createContext(null)

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const data = await storage.fetchBooks()
      setBooks(data)
      setError(null)
    } catch (err) {
      console.error('Failed to load books from Supabase.', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const findByCode = useCallback(
    (code) => {
      const book = books.find((b) => b.id === code)
      if (!book) throw new Error(`Book ${code} not found in current list.`)
      return book
    },
    [books]
  )

  const addBook = useCallback(
    async (data) => {
      await storage.addBook(data)
      await refresh()
    },
    [refresh]
  )

  const updateBook = useCallback(
    async (id, updates) => {
      const book = findByCode(id)
      await storage.updateBook(book.dbId, updates)
      await refresh()
    },
    [findByCode, refresh]
  )

  const deleteBook = useCallback(
    async (id) => {
      const book = findByCode(id)
      await storage.deleteBook(book.dbId)
      await refresh()
    },
    [findByCode, refresh]
  )

  const issueBook = useCallback(
    async (id, { borrowedBy, borrowDate, returnDate }) => {
      const book = findByCode(id)
      await storage.issueBook(book.dbId, { borrowedBy, borrowDate, returnDate })
      await refresh()
    },
    [findByCode, refresh]
  )

  const returnBook = useCallback(
    async (id) => {
      const book = findByCode(id)
      if (!book.activeLoanId) throw new Error(`Book ${id} has no active loan to return.`)
      await storage.returnBook(book.activeLoanId)
      await refresh()
    },
    [findByCode, refresh]
  )

  const stats = useMemo(() => {
    const total = books.length
    const borrowed = books.filter((b) => b.borrowStatus === 'Borrowed').length
    return { total, available: total - borrowed, borrowed }
  }, [books])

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
    [books, stats, loading, error, refresh, addBook, updateBook, deleteBook, issueBook, returnBook]
  )

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}

export function useBooks() {
  const ctx = useContext(BooksContext)
  if (!ctx) throw new Error('useBooks must be used within a BooksProvider')
  return ctx
}
