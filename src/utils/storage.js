// All persistence for the app lives here.
// V2 uses Supabase for books, loans and wishlist data.

import { supabase } from '../lib/supabaseClient.js'

// =====================================================================
// BOOKS
// =====================================================================

const STATUS_TO_BORROW_STATUS = {
  available: 'Available',
  borrowed: 'Borrowed',
  lost: 'Lost',
  maintenance: 'Maintenance',
}

function mapDbBookToUi(dbBook, activeLoan) {
  return {
    id: dbBook.book_code,
    dbId: dbBook.id,

    title: dbBook.title,
    author: dbBook.author || '',
    genre: dbBook.genre || '',
    language: dbBook.language || '',
    shelf: dbBook.shelf || '',
    readStatus: dbBook.read_status || '',

    borrowStatus:
      STATUS_TO_BORROW_STATUS[dbBook.status] ||
      dbBook.status,

    borrowedBy:
      activeLoan?.borrower_name || '',

    borrowDate:
      activeLoan?.issue_date || '',

    returnDate:
      activeLoan?.due_date || '',

    rating:
      dbBook.rating != null
        ? String(dbBook.rating)
        : '',

    notes: dbBook.notes || '',
    status: dbBook.status,
    isActive: dbBook.is_active,

    activeLoanId:
      activeLoan?.id || null,
  }
}

// =====================================================================
// BOOK READS
// =====================================================================

export async function fetchBooks() {
  const {
    data: books,
    error: booksError,
  } = await supabase
    .from('books')
    .select('*')
    .eq('is_active', true)
    .order('book_code', {
      ascending: true,
    })

  if (booksError) {
    throw booksError
  }

  const {
    data: activeLoans,
    error: loansError,
  } = await supabase
    .from('loans')
    .select('*')
    .eq('status', 'active')

  if (loansError) {
    throw loansError
  }

  const loanByBookId = new Map(
    (activeLoans || []).map((loan) => [
      loan.book_id,
      loan,
    ])
  )

  return (books || []).map((book) =>
    mapDbBookToUi(
      book,
      loanByBookId.get(book.id)
    )
  )
}

export async function fetchLoanHistory(dbId) {
  const {
    data,
    error,
  } = await supabase
    .from('loans')
    .select('*')
    .eq('book_id', dbId)
    .order('issue_date', {
      ascending: false,
    })

  if (error) {
    throw error
  }

  return data || []
}

// =====================================================================
// NEXT BOOK CODE
// =====================================================================

async function nextBookCode() {
  const {
    data,
    error,
  } = await supabase
    .from('books')
    .select('book_code')

  if (error) {
    throw error
  }

  const usedNumbers = new Set()

  for (const row of data || []) {
    const match = /^RV-(\d+)$/.exec(
      row.book_code || ''
    )

    if (match) {
      usedNumbers.add(
        parseInt(match[1], 10)
      )
    }
  }

  let nextNumber = 1

  while (usedNumbers.has(nextNumber)) {
    nextNumber++
  }

  return `RV-${String(nextNumber).padStart(3, '0')}`
}

// =====================================================================
// ADD BOOK
// =====================================================================

export async function addBook(data) {
  // ---------------------------------------------------------------
  // Find soft-deleted RV codes and reuse the highest one.
  // Example:
  // RV-286 deleted
  // New book -> RV-286
  // ---------------------------------------------------------------

  const {
    data: inactiveBooks,
    error: inactiveError,
  } = await supabase
    .from('books')
    .select('*')
    .eq('is_active', false)
    .order('book_code', {
      ascending: false,
    })

  if (inactiveError) {
    throw inactiveError
  }

  let reusableBook = null

  for (const book of inactiveBooks || []) {
    if (
      /^RV-\d+$/.test(
        book.book_code || ''
      )
    ) {
      reusableBook = book
      break
    }
  }

  const payload = {
    title:
      data.title?.trim() ||
      'Untitled',

    author:
      data.author?.trim() ||
      null,

    genre:
      data.genre?.trim() ||
      null,

    language:
      data.language?.trim() ||
      null,

    shelf:
      data.shelf?.trim() ||
      null,

    read_status:
      data.readStatus?.trim() ||
      'Unread',

    rating:
      data.rating
        ? Number(data.rating)
        : null,

    notes:
      data.notes?.trim() ||
      null,

    status: 'available',

    is_active: true,
  }

  // ---------------------------------------------------------------
  // REUSE SOFT-DELETED BOOK
  // ---------------------------------------------------------------

  if (reusableBook) {
    const {
      data: restored,
      error,
    } = await supabase
      .from('books')
      .update(payload)
      .eq('id', reusableBook.id)
      .select()
      .maybeSingle()

    if (error) {
      throw error
    }

    if (!restored) {
      throw new Error(
        'Failed to restore deleted book.'
      )
    }

    return mapDbBookToUi(
      restored,
      null
    )
  }

  // ---------------------------------------------------------------
  // CREATE NEW BOOK
  // ---------------------------------------------------------------

  const book_code =
    await nextBookCode()

  const {
    data: inserted,
    error,
  } = await supabase
    .from('books')
    .insert({
      ...payload,
      book_code,
    })
    .select()
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!inserted) {
    throw new Error(
      'Failed to create book.'
    )
  }

  return mapDbBookToUi(
    inserted,
    null
  )
}

// =====================================================================
// UPDATE BOOK
// =====================================================================

export async function updateBook(
  dbId,
  updates
) {
  const payload = {}

  if ('title' in updates) {
    payload.title =
      updates.title?.trim() ||
      'Untitled'
  }

  if ('author' in updates) {
    payload.author =
      updates.author?.trim() ||
      null
  }

  if ('genre' in updates) {
    payload.genre =
      updates.genre?.trim() ||
      null
  }

  if ('language' in updates) {
    payload.language =
      updates.language?.trim() ||
      null
  }

  if ('shelf' in updates) {
    payload.shelf =
      updates.shelf?.trim() ||
      null
  }

  if ('readStatus' in updates) {
    payload.read_status =
      updates.readStatus?.trim() ||
      'Unread'
  }

  if ('rating' in updates) {
    payload.rating =
      updates.rating
        ? Number(updates.rating)
        : null
  }

  if ('notes' in updates) {
    payload.notes =
      updates.notes?.trim() ||
      null
  }

  const {
    data,
    error,
  } = await supabase
    .from('books')
    .update(payload)
    .eq('id', dbId)
    .select()
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error(
      'Book not found or could not be updated.'
    )
  }

  return data
}

// =====================================================================
// DELETE BOOK
// =====================================================================

export async function deleteBook(dbId) {
  const {
    error,
  } = await supabase
    .from('books')
    .update({
      is_active: false,
    })
    .eq('id', dbId)

  if (error) {
    throw error
  }
}

// =====================================================================
// ISSUE BOOK
// =====================================================================

export async function issueBook(
  dbId,
  {
    borrowedBy,
    borrowDate,
    returnDate,
  }
) {
  const {
    data: { user },
  } =
    await supabase.auth.getUser()

  const payload = {
    book_id: dbId,

    borrower_name:
      borrowedBy,

    due_date:
      returnDate || null,

    issued_by:
      user?.id || null,

    status: 'active',
  }

  if (borrowDate) {
    payload.issue_date =
      borrowDate
  }

  const {
    data,
    error,
  } = await supabase
    .from('loans')
    .insert(payload)
    .select()
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error(
      'Failed to issue book.'
    )
  }

  return data
}

// =====================================================================
// RETURN BOOK
// =====================================================================

export async function returnBook(
  activeLoanId
) {
  const {
    data: { user },
  } =
    await supabase.auth.getUser()

  const {
    error,
  } = await supabase
    .from('loans')
    .update({
      status: 'returned',

      return_date:
        new Date()
          .toISOString()
          .slice(0, 10),

      returned_by:
        user?.id || null,
    })
    .eq('id', activeLoanId)

  if (error) {
    throw error
  }
}

// =====================================================================
// WISHLIST
// =====================================================================

function mapDbWishlistToUi(item) {
  return {
    id:
      item.wishlist_code ||
      item.id,

    dbId:
      item.id,

    wishlistCode:
      item.wishlist_code ||
      null,

    title:
      item.title,

    author:
      item.author ||
      '',

    genre:
      item.genre ||
      '',

    language:
      item.language ||
      '',

    notes:
      item.notes ||
      '',

    requestedBy:
      item.requested_by ||
      null,

    isActive:
      item.is_active,

    addedToLibrary:
      item.added_to_library,

    createdAt:
      item.created_at,

    updatedAt:
      item.updated_at,
  }
}

// =====================================================================
// NEXT WISHLIST CODE
// =====================================================================

async function nextWishlistCode() {
  const {
    data,
    error,
  } = await supabase
    .from('wishlist_items')
    .select('wishlist_code')

  if (error) {
    throw error
  }

  let max = 0

  for (const row of data || []) {
    const match =
      /^WL-(\d+)$/.exec(
        row.wishlist_code || ''
      )

    if (match) {
      max = Math.max(
        max,
        parseInt(match[1], 10)
      )
    }
  }

  return `WL-${String(
    max + 1
  ).padStart(3, '0')}`
}

// =====================================================================
// FETCH WISHLIST
// =====================================================================

export async function fetchWishlistItems() {
  const {
    data,
    error,
  } = await supabase
    .from('wishlist_items')
    .select('*')
    .eq('is_active', true)
    .eq('added_to_library', false)
    .order('created_at', {
      ascending: false,
    })

  if (error) {
    throw error
  }

  return (data || []).map(
    mapDbWishlistToUi
  )
}

// =====================================================================
// ADD WISHLIST
// =====================================================================

export async function addWishlistItem(
  data
) {
  const {
    data: { user },
  } =
    await supabase.auth.getUser()

  const wishlist_code =
    await nextWishlistCode()

  const payload = {
    wishlist_code,

    title:
      data.title?.trim() ||
      'Untitled',

    author:
      data.author?.trim() ||
      null,

    genre:
      data.genre?.trim() ||
      null,

    language:
      data.language?.trim() ||
      null,

    notes:
      data.notes?.trim() ||
      null,

    requested_by:
      user?.id ||
      null,

    is_active: true,

    added_to_library: false,
  }

  const {
    data: inserted,
    error,
  } = await supabase
    .from('wishlist_items')
    .insert(payload)
    .select()
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!inserted) {
    throw new Error(
      'Failed to add wishlist item.'
    )
  }

  return mapDbWishlistToUi(
    inserted
  )
}

// =====================================================================
// UPDATE WISHLIST
// =====================================================================

export async function updateWishlistItem(
  wishlistId,
  updates
) {
  const payload = {}

  if ('title' in updates) {
    payload.title =
      updates.title?.trim() ||
      'Untitled'
  }

  if ('author' in updates) {
    payload.author =
      updates.author?.trim() ||
      null
  }

  if ('genre' in updates) {
    payload.genre =
      updates.genre?.trim() ||
      null
  }

  if ('language' in updates) {
    payload.language =
      updates.language?.trim() ||
      null
  }

  if ('notes' in updates) {
    payload.notes =
      updates.notes?.trim() ||
      null
  }

  // ---------------------------------------------------------------
  // Accept either WL-001 or real UUID
  // ---------------------------------------------------------------

  let wishlistItem = null

  const {
    data: byId,
    error: byIdError,
  } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('id', wishlistId)
    .maybeSingle()

  if (byIdError) {
    throw byIdError
  }

  if (byId) {
    wishlistItem = byId
  } else {
    const {
      data: byCode,
      error: byCodeError,
    } = await supabase
      .from('wishlist_items')
      .select('id')
      .eq('wishlist_code', wishlistId)
      .maybeSingle()

    if (byCodeError) {
      throw byCodeError
    }

    wishlistItem = byCode
  }

  if (!wishlistItem) {
    throw new Error(
      `Wishlist item "${wishlistId}" not found.`
    )
  }

  const {
    data,
    error,
  } = await supabase
    .from('wishlist_items')
    .update(payload)
    .eq('id', wishlistItem.id)
    .select()
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error(
      'Wishlist item could not be updated.'
    )
  }

  return mapDbWishlistToUi(
    data
  )
}

// =====================================================================
// DELETE WISHLIST
// =====================================================================

export async function deleteWishlistItem(
  wishlistId
) {
  // Accept WL-001 or UUID

  let wishlistItem = null

  const {
    data: byId,
    error: byIdError,
  } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('id', wishlistId)
    .maybeSingle()

  if (byIdError) {
    throw byIdError
  }

  if (byId) {
    wishlistItem = byId
  } else {
    const {
      data: byCode,
      error: byCodeError,
    } = await supabase
      .from('wishlist_items')
      .select('id')
      .eq('wishlist_code', wishlistId)
      .maybeSingle()

    if (byCodeError) {
      throw byCodeError
    }

    wishlistItem = byCode
  }

  if (!wishlistItem) {
    throw new Error(
      `Wishlist item "${wishlistId}" not found.`
    )
  }

  const {
    error,
  } = await supabase
    .from('wishlist_items')
    .update({
      is_active: false,
    })
    .eq('id', wishlistItem.id)

  if (error) {
    throw error
  }
}

// =====================================================================
// MOVE WISHLIST -> LIBRARY
// =====================================================================
//
// Accepts:
//   WL-001
//   OR Supabase UUID
//
// Does NOT use RPC.
//
// Steps:
//   1. Find wishlist item
//   2. Find highest soft-deleted RV code
//   3. Reuse that book OR create a new one
//   4. Mark wishlist item as moved
//
// =====================================================================

export async function addWishlistItemToLibrary(
  wishlistId
) {
  // ---------------------------------------------------------------
  // 1. Find wishlist item
  // ---------------------------------------------------------------

  let wishlistItem = null

  // First try UUID
  const {
    data: byId,
    error: byIdError,
  } = await supabase
    .from('wishlist_items')
    .select('*')
    .eq('id', wishlistId)
    .maybeSingle()

  if (byIdError) {
    throw byIdError
  }

  if (byId) {
    wishlistItem = byId
  } else {
    // Then try WL-001
    const {
      data: byCode,
      error: byCodeError,
    } = await supabase
      .from('wishlist_items')
      .select('*')
      .eq('wishlist_code', wishlistId)
      .maybeSingle()

    if (byCodeError) {
      throw byCodeError
    }

    wishlistItem = byCode
  }

  if (!wishlistItem) {
    throw new Error(
      `Wishlist item "${wishlistId}" not found.`
    )
  }

  if (
    wishlistItem.added_to_library === true
  ) {
    throw new Error(
      'This wishlist item has already been moved to the library.'
    )
  }

  // ---------------------------------------------------------------
  // 2. Find reusable deleted book
  // ---------------------------------------------------------------

  const {
    data: inactiveBooks,
    error: inactiveError,
  } = await supabase
    .from('books')
    .select('*')
    .eq('is_active', false)
    .order('book_code', {
      ascending: false,
    })

  if (inactiveError) {
    throw inactiveError
  }

  let reusableBook = null

  for (const book of inactiveBooks || []) {
    if (
      /^RV-\d+$/.test(
        book.book_code || ''
      )
    ) {
      reusableBook = book
      break
    }
  }

  // ---------------------------------------------------------------
  // 3. Prepare book payload
  // ---------------------------------------------------------------

  const payload = {
    title:
      wishlistItem.title?.trim() ||
      'Untitled',

    author:
      wishlistItem.author?.trim() ||
      null,

    genre:
      wishlistItem.genre?.trim() ||
      null,

    language:
      wishlistItem.language?.trim() ||
      null,

    shelf: null,

    read_status: 'Unread',

    rating: null,

    notes:
      wishlistItem.notes?.trim() ||
      null,

    status: 'available',

    is_active: true,
  }

  let libraryBook = null

  // ---------------------------------------------------------------
  // 4. Reuse deleted RV code
  // ---------------------------------------------------------------

  if (reusableBook) {
    const {
      data: restored,
      error,
    } = await supabase
      .from('books')
      .update(payload)
      .eq('id', reusableBook.id)
      .select()
      .maybeSingle()

    if (error) {
      throw error
    }

    if (!restored) {
      throw new Error(
        'Failed to restore deleted book.'
      )
    }

    libraryBook = restored
  }

  // ---------------------------------------------------------------
  // 5. No deleted book -> create new RV code
  // ---------------------------------------------------------------

  if (!libraryBook) {
    const book_code =
      await nextBookCode()

    const {
      data: inserted,
      error,
    } = await supabase
      .from('books')
      .insert({
        ...payload,
        book_code,
      })
      .select()
      .maybeSingle()

    if (error) {
      throw error
    }

    if (!inserted) {
      throw new Error(
        'Failed to create library book.'
      )
    }

    libraryBook = inserted
  }

  // ---------------------------------------------------------------
  // 6. Mark wishlist item as moved
  // ---------------------------------------------------------------

  const {
    data: updatedWishlist,
    error: wishlistUpdateError,
  } = await supabase
    .from('wishlist_items')
    .update({
      added_to_library: true,
      is_active: false,
    })
    .eq('id', wishlistItem.id)
    .select()
    .maybeSingle()

  if (wishlistUpdateError) {
    throw wishlistUpdateError
  }

  // ---------------------------------------------------------------
  // 7. Return result
  // ---------------------------------------------------------------

  return {
    status: 'success',

    book: mapDbBookToUi(
      libraryBook,
      null
    ),

    wishlistItem:
      updatedWishlist || null,
  }
}