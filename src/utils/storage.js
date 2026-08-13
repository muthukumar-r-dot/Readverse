// All persistence for the app lives here, same as in V1 -- this file is
// exactly the "swap point" the original V1 comment described. V1 used
// localStorage; V2 uses Supabase. Nothing outside this file talks to
// Supabase directly for book/loan data.
//
// IMPORTANT MAPPING NOTE:
// The DB now has a separate `books.id` (uuid) and `books.book_code`
// (the old "RV-001" style id) plus a separate `loans` table for
// borrow history. To let the existing V1 components (BookCard,
// BookRow, BookDetailModal, BookFormModal, IssueModal, App.jsx) run
// with ZERO changes, every book returned from here is shaped exactly
// like the old V1 book object -- `id` is still the human RV-code.
// The real uuid is carried alongside as `dbId` for internal use only;
// existing components never read it and don't need to.

import { supabase } from '../lib/supabaseClient.js'

// ---------------------------------------------------------------------
// DB <-> UI shape mapping
// ---------------------------------------------------------------------

const STATUS_TO_BORROW_STATUS = {
  available: 'Available',
  borrowed: 'Borrowed',
  lost: 'Lost',
  maintenance: 'Maintenance',
}

function mapDbBookToUi(dbBook, activeLoan) {
  return {
    id: dbBook.book_code,                 // preserved V1 shape: "RV-001"
    dbId: dbBook.id,                       // internal uuid, used by this file only
    title: dbBook.title,
    author: dbBook.author || '',
    genre: dbBook.genre || '',
    language: dbBook.language || '',
    shelf: dbBook.shelf || '',
    readStatus: dbBook.read_status || '',
    borrowStatus: STATUS_TO_BORROW_STATUS[dbBook.status] || dbBook.status,
    borrowedBy: activeLoan?.borrower_name || '',
    borrowDate: activeLoan?.issue_date || '',
    // V1's "returnDate" field on IssueModal was actually the *expected*
    // return date, shown in BookDetailModal as "Due back" -- that is
    // loans.due_date, not loans.return_date (which is set on actual return).
    returnDate: activeLoan?.due_date || '',
    rating: dbBook.rating != null ? String(dbBook.rating) : '',
    notes: dbBook.notes || '',
    status: dbBook.status,                 // raw db status: available/borrowed/lost/maintenance
    isActive: dbBook.is_active,
    activeLoanId: activeLoan?.id || null,   // needed internally by returnBook()
  }
}

// ---------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------

export async function fetchBooks() {
  const { data: books, error: booksError } = await supabase
    .from('books')
    .select('*')
    .eq('is_active', true)
    .order('book_code', { ascending: true })

  if (booksError) throw booksError

  const { data: activeLoans, error: loansError } = await supabase
    .from('loans')
    .select('*')
    .eq('status', 'active')

  if (loansError) throw loansError

  const loanByBookId = new Map(activeLoans.map((loan) => [loan.book_id, loan]))
  return books.map((b) => mapDbBookToUi(b, loanByBookId.get(b.id)))
}

// Full loan history for one book (for a future "loan history" panel).
export async function fetchLoanHistory(dbId) {
  const { data, error } = await supabase
    .from('loans')
    .select('*')
    .eq('book_id', dbId)
    .order('issue_date', { ascending: false })
  if (error) throw error
  return data
}

// ---------------------------------------------------------------------
// Writes -- all gated server-side by RLS (admin-only for books/loans
// insert/update/delete). A non-admin calling these will get a Postgres
// permission error back from Supabase, which the caller should surface.
// ---------------------------------------------------------------------

async function nextBookCode() {
  // NOTE: reads all codes client-side to find the next RV-### number,
  // same approach as V1's nextBookId(). Fine for this scale (hundreds
  // of books); under concurrent admins adding books at the same moment
  // there's a small race window. If that becomes a real problem, move
  // this to a Postgres sequence/function instead.
  const { data, error } = await supabase.from('books').select('book_code')
  if (error) throw error

  let max = 0
  for (const row of data) {
    const m = /^RV-(\d+)$/.exec(row.book_code || '')
    if (m) max = Math.max(max, parseInt(m[1], 10))
  }
  return `RV-${String(max + 1).padStart(3, '0')}`
}

export async function addBook(data) {
  const book_code = await nextBookCode()
  const payload = {
    book_code,
    title: data.title?.trim() || 'Untitled',
    author: data.author?.trim() || null,
    genre: data.genre?.trim() || null,
    language: data.language?.trim() || null,
    shelf: data.shelf?.trim() || null,
    read_status: data.readStatus?.trim() || 'Unread',
    rating: data.rating ? Number(data.rating) : null,
    notes: data.notes?.trim() || null,
    status: 'available',
  }
  const { data: inserted, error } = await supabase.from('books').insert(payload).select().single()
  if (error) throw error
  return mapDbBookToUi(inserted, null)
}

export async function updateBook(dbId, updates) {
  const payload = {}
  if ('title' in updates) payload.title = updates.title?.trim() || 'Untitled'
  if ('author' in updates) payload.author = updates.author?.trim() || null
  if ('genre' in updates) payload.genre = updates.genre?.trim() || null
  if ('language' in updates) payload.language = updates.language?.trim() || null
  if ('shelf' in updates) payload.shelf = updates.shelf?.trim() || null
  if ('readStatus' in updates) payload.read_status = updates.readStatus?.trim() || 'Unread'
  if ('rating' in updates) payload.rating = updates.rating ? Number(updates.rating) : null
  if ('notes' in updates) payload.notes = updates.notes?.trim() || null

  const { data, error } = await supabase.from('books').update(payload).eq('id', dbId).select().single()
  if (error) throw error
  return data
}

// "Delete" is always a soft delete (is_active = false). A book that has
// ever had a loan can't be hard-deleted anyway (FK ON DELETE RESTRICT
// on loans.book_id), so this is the one correct behavior for every book,
// not a special case.
export async function deleteBook(dbId) {
  const { error } = await supabase.from('books').update({ is_active: false }).eq('id', dbId)
  if (error) throw error
}

export async function issueBook(dbId, { borrowedBy, borrowDate, returnDate }) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const payload = {
    book_id: dbId,
    borrower_name: borrowedBy,
    due_date: returnDate || null,
    issued_by: user?.id || null,
    status: 'active',
  }
  // Only send issue_date if the caller provided one -- otherwise let the
  // column default (current_date) apply, same behavior as before.
  if (borrowDate) payload.issue_date = borrowDate

  const { data, error } = await supabase.from('loans').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function returnBook(activeLoanId) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { error } = await supabase
    .from('loans')
    .update({
      status: 'returned',
      return_date: new Date().toISOString().slice(0, 10),
      returned_by: user?.id || null,
    })
    .eq('id', activeLoanId)
  if (error) throw error
}
