import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { loadBooks, saveBooks, nextBookId } from '../utils/storage.js'

const BooksContext = createContext(null)

export function BooksProvider({ children }) {
  const [books, setBooks] = useState(() => loadBooks())

  // Persist any time the collection changes.
  useEffect(() => {
    saveBooks(books)
  }, [books])

  const addBook = useCallback((data) => {
    setBooks((prev) => {
      const id = data.id?.trim() || nextBookId(prev)
      const book = {
        id,
        title: data.title?.trim() || 'Untitled',
        author: data.author?.trim() || '',
        genre: data.genre?.trim() || '',
        language: data.language?.trim() || '',
        shelf: data.shelf?.trim() || '',
        readStatus: data.readStatus?.trim() || 'Unread',
        borrowStatus: 'Available',
        borrowedBy: '',
        borrowDate: '',
        returnDate: '',
        rating: data.rating?.toString() || '',
        notes: data.notes?.trim() || '',
      }
      return [...prev, book]
    })
  }, [])

  const updateBook = useCallback((id, updates) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)))
  }, [])

  const deleteBook = useCallback((id) => {
    setBooks((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const issueBook = useCallback((id, { borrowedBy, borrowDate, returnDate }) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, borrowStatus: 'Borrowed', borrowedBy, borrowDate, returnDate: returnDate || '' }
          : b
      )
    )
  }, [])

  const returnBook = useCallback((id) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, borrowStatus: 'Available', borrowedBy: '', borrowDate: '', returnDate: '' }
          : b
      )
    )
  }, [])

  const stats = useMemo(() => {
    const total = books.length
    const borrowed = books.filter((b) => b.borrowStatus === 'Borrowed').length
    return { total, available: total - borrowed, borrowed }
  }, [books])

  const value = useMemo(
    () => ({ books, stats, addBook, updateBook, deleteBook, issueBook, returnBook }),
    [books, stats, addBook, updateBook, deleteBook, issueBook, returnBook]
  )

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}

export function useBooks() {
  const ctx = useContext(BooksContext)
  if (!ctx) throw new Error('useBooks must be used within a BooksProvider')
  return ctx
}
