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
      STATUS_TO_BORROW_STATUS[dbBook.status] || dbBook.status,

    borrowedBy: activeLoan?.borrower_name || '',
    borrowDate: activeLoan?.issue_date || '',
    returnDate: activeLoan?.due_date || '',

    rating:
      dbBook.rating != null
        ? String(dbBook.rating)
        : '',

    notes: dbBook.notes || '',
    status: dbBook.status,
    isActive: dbBook.is_active,

    activeLoanId: activeLoan?.id || null,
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
    .order('book_code', { ascending: true })

  if (booksError) throw booksError

  const {
    data: activeLoans,
    error: loansError,
  } = await supabase
    .from('loans')
    .select('*')
    .eq('status', 'active')

  if (loansError) throw loansError

  const loanByBookId = new Map(
    activeLoans.map((loan) => [
      loan.book_id,
      loan,
    ])
  )

  return books.map((book) =>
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

  if (error) throw error

  return data
}

// =====================================================================
// BOOK WRITES
// =====================================================================

async function nextBookCode() {
  const {
    data,
    error,
  } = await supabase
    .from('books')
    .select('book_code')

  if (error) throw error

  let max = 0

  for (const row of data) {
    const match =
      /^RV-(\d+)$/.exec(
        row.book_code || ''
      )

    if (match) {
      max = Math.max(
        max,
        parseInt(match[1], 10)
      )
    }
  }

  return `RV-${String(max + 1).padStart(3, '0')}`
}

export async function addBook(data) {
  const book_code =
    await nextBookCode()

  const payload = {
    book_code,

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
  }

  const {
    data: inserted,
    error,
  } = await supabase
    .from('books')
    .insert(payload)
    .select()
    .single()

  if (error) throw error

  return mapDbBookToUi(
    inserted,
    null
  )
}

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
    .single()

  if (error) throw error

  return data
}

export async function deleteBook(
  dbId
) {
  const { error } =
    await supabase
      .from('books')
      .update({
        is_active: false,
      })
      .eq('id', dbId)

  if (error) throw error
}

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
  } = await supabase.auth.getUser()

  const payload = {
    book_id: dbId,
    borrower_name: borrowedBy,
    due_date: returnDate || null,
    issued_by: user?.id || null,
    status: 'active',
  }

  if (borrowDate) {
    payload.issue_date = borrowDate
  }

  const {
    data,
    error,
  } = await supabase
    .from('loans')
    .insert(payload)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function returnBook(
  activeLoanId
) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { error } =
    await supabase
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

  if (error) throw error
}

// =====================================================================
// WISHLIST
// =====================================================================

function mapDbWishlistToUi(item) {
  return {
    // Display ID
    // Example: WL-001
    id:
      item.wishlist_code ||
      item.id,

    // REAL Supabase UUID
    dbId:
      item.id,

    wishlistCode:
      item.wishlist_code ||
      null,

    title:
      item.title || '',

    author:
      item.author || '',

    genre:
      item.genre || '',

    language:
      item.language || '',

    notes:
      item.notes || '',

    requestedBy:
      item.requested_by || null,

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
// RESOLVE WISHLIST ID
// =====================================================================
//
// IMPORTANT:
//
// This helper accepts BOTH:
//
//   WL-001
//
// and:
//
//   f22880a1-2c0f-464b-bcc0-3d9089891ea1
//
// This prevents WL-code / UUID mismatch problems.
//

async function resolveWishlistDbId(identifier) {
  if (!identifier) {
    throw new Error(
      'Wishlist ID is required.'
    )
  }

  // ---------------------------------------------------------------
  // First try as REAL UUID.
  // ---------------------------------------------------------------

  const {
    data: byUuid,
    error: uuidError,
  } = await supabase
    .from('wishlist_items')
    .select('id, wishlist_code')
    .eq('id', identifier)
    .maybeSingle()

  if (uuidError) {
    throw uuidError
  }

  if (byUuid) {
    return byUuid.id
  }

  // ---------------------------------------------------------------
  // If UUID not found, try as WL-001 code.
  // ---------------------------------------------------------------

  const {
    data: byCode,
    error: codeError,
  } = await supabase
    .from('wishlist_items')
    .select('id, wishlist_code')
    .eq('wishlist_code', identifier)
    .maybeSingle()

  if (codeError) {
    throw codeError
  }

  if (byCode) {
    return byCode.id
  }

  throw new Error(
    `Wishlist item not found: ${identifier}`
  )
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

  if (error) throw error

  let max = 0

  for (const row of data) {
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

  return `WL-${String(max + 1).padStart(3, '0')}`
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

  if (error) throw error

  return data.map(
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
  } = await supabase.auth.getUser()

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
      user?.id || null,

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
    .single()

  if (error) throw error

  return mapDbWishlistToUi(
    inserted
  )
}

// =====================================================================
// UPDATE WISHLIST
// =====================================================================

export async function updateWishlistItem(
  identifier,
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

  // Accept either WL-001 or UUID
  const dbId =
    await resolveWishlistDbId(
      identifier
    )

  console.log(
    'Updating wishlist row:',
    dbId
  )

  const {
    data,
    error,
  } = await supabase
    .from('wishlist_items')
    .update(payload)
    .eq('id', dbId)
    .select()
    .single()

  if (error) {
    console.error(
      'Supabase wishlist update error:',
      error
    )

    throw error
  }

  return mapDbWishlistToUi(
    data
  )
}

// =====================================================================
// DELETE WISHLIST
// =====================================================================

export async function deleteWishlistItem(
  identifier
) {
  // Accept either WL-001 or UUID
  const dbId =
    await resolveWishlistDbId(
      identifier
    )

  console.log(
    'Deleting wishlist row:',
    dbId
  )

  const {
    error,
  } = await supabase
    .from('wishlist_items')
    .update({
      is_active: false,
    })
    .eq('id', dbId)

  if (error) {
    console.error(
      'Supabase wishlist delete error:',
      error
    )

    throw error
  }
}

// =====================================================================
// MOVE WISHLIST -> LIBRARY
// =====================================================================

export async function addWishlistItemToLibrary(
  identifier
) {
  // Accept either:
  //
  // WL-001
  //
  // OR
  //
  // UUID

  const dbId =
    await resolveWishlistDbId(
      identifier
    )

  console.log(
    'Moving wishlist row to library:',
    dbId
  )

  // ---------------------------------------------------------------
  // Call RPC with REAL UUID
  // ---------------------------------------------------------------

  const {
    data,
    error,
  } = await supabase.rpc(
    'add_wishlist_item_to_library',
    {
      p_wishlist_id: dbId,
    }
  )

  if (error) {
    console.error(
      'Supabase move-to-library error:',
      error
    )

    throw error
  }

  if (
    data?.status === 'error'
  ) {
    throw new Error(
      data.message ||
        'Unable to move wishlist item to library.'
    )
  }

  return data
}