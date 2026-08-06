// All persistence for the app lives here. Swapping storage backends later
// (e.g. a real database) only requires changing this one file.

import seedBooks from '../data/seedBooks.json'

const STORAGE_KEY = 'readverse.books.v1'

export function loadBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      // First run: seed from the imported Excel data.
      saveBooks(seedBooks)
      return seedBooks
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error('Corrupt data')
    return parsed
  } catch (err) {
    console.error('Failed to load books, falling back to seed data.', err)
    return seedBooks
  }
}

export function saveBooks(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
    return true
  } catch (err) {
    console.error('Failed to save books to local storage.', err)
    return false
  }
}

export function resetToSeed() {
  saveBooks(seedBooks)
  return seedBooks
}

export function nextBookId(books) {
  let max = 0
  for (const b of books) {
    const m = /^RV-(\d+)$/.exec(b.id || '')
    if (m) max = Math.max(max, parseInt(m[1], 10))
  }
  const n = max + 1
  return `RV-${String(n).padStart(3, '0')}`
}
