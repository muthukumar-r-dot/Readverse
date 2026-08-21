import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import {
  fetchWishlistItems,
  addWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
  addWishlistItemToLibrary,
} from '../utils/storage'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // --------------------------------------------------
  // LOAD WISHLIST
  // --------------------------------------------------

  const loadWishlist = async () => {
    try {
      setLoading(true)
      setError(null)

      const items = await fetchWishlistItems()

      console.log('Wishlist loaded:', items)

      setWishlist(items)
    } catch (err) {
      console.error('Failed to load wishlist:', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWishlist()
  }, [])

  // --------------------------------------------------
  // FIND ITEM
  // --------------------------------------------------
  // Supports both:
  // WL-001
  // actual Supabase UUID
  // --------------------------------------------------

  const findWishlistItem = (id) => {
    return wishlist.find(
      (item) =>
        item.id === id ||
        item.dbId === id ||
        item.wishlistCode === id
    )
  }

  // --------------------------------------------------
  // ADD
  // --------------------------------------------------

  const addWishlist = async (data) => {
    try {
      setError(null)

      const item = await addWishlistItem(data)

      setWishlist((prev) => [item, ...prev])

      return item
    } catch (err) {
      console.error('Failed to add wishlist item:', err)
      setError(err)
      throw err
    }
  }

  // --------------------------------------------------
  // UPDATE
  // --------------------------------------------------

  const updateWishlist = async (id, updates) => {
    try {
      setError(null)

      const existing = findWishlistItem(id)

      console.log('Updating wishlist:', {
        requestedId: id,
        existing,
        updates,
      })

      if (!existing) {
        throw new Error(
          `Wishlist item not found: ${id}`
        )
      }

      const updated = await updateWishlistItem(
        existing.dbId,
        updates
      )

      setWishlist((prev) =>
        prev.map((item) =>
          item.dbId === existing.dbId
            ? updated
            : item
        )
      )

      return updated
    } catch (err) {
      console.error('Failed to update wishlist item:', err)
      setError(err)
      throw err
    }
  }

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  const removeWishlist = async (id) => {
    try {
      setError(null)

      const existing = findWishlistItem(id)

      console.log('Deleting wishlist:', {
        requestedId: id,
        existing,
      })

      if (!existing) {
        throw new Error(
          `Wishlist item not found: ${id}`
        )
      }

      await deleteWishlistItem(existing.dbId)

      setWishlist((prev) =>
        prev.filter(
          (item) =>
            item.dbId !== existing.dbId
        )
      )
    } catch (err) {
      console.error('Failed to delete wishlist item:', err)
      setError(err)
      throw err
    }
  }

  // --------------------------------------------------
  // MOVE TO LIBRARY
  // --------------------------------------------------

  const moveToLibrary = async (id) => {
    try {
      setError(null)

      const existing = findWishlistItem(id)

      console.log('Moving wishlist to library:', {
        requestedId: id,
        existing,
      })

      if (!existing) {
        throw new Error(
          `Wishlist item not found: ${id}`
        )
      }

      await addWishlistItemToLibrary(
        existing.dbId
      )

      setWishlist((prev) =>
        prev.filter(
          (item) =>
            item.dbId !== existing.dbId
        )
      )

      // Refresh library/wishlist data
      await loadWishlist()
    } catch (err) {
      console.error(
        'Failed to move wishlist item:',
        err
      )

      setError(err)
      throw err
    }
  }

  // --------------------------------------------------
  // CONTEXT
  // --------------------------------------------------

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,

        addWishlist,
        updateWishlist,
        removeWishlist,
        moveToLibrary,

        refreshWishlist: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

// --------------------------------------------------
// HOOK
// --------------------------------------------------

export function useWishlist() {
  const context = useContext(WishlistContext)

  if (!context) {
    throw new Error(
      'useWishlist must be used inside WishlistProvider'
    )
  }

  return context
}