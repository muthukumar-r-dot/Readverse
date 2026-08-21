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

  const loadWishlist = async () => {
    try {
      setLoading(true)
      setError(null)

      const items = await fetchWishlistItems()

      console.log('Wishlist loaded:', items)

      setWishlist(items)
    } catch (err) {
      console.error(
        'Failed to load wishlist:',
        err
      )

      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWishlist()
  }, [])

  // ==================================================
  // ADD
  // ==================================================

  const addWishlist = async (data) => {
    const item = await addWishlistItem(data)

    setWishlist((prev) => [
      item,
      ...prev,
    ])

    return item
  }

  // ==================================================
  // UPDATE
  // ==================================================

  const updateWishlist = async (
    id,
    updates
  ) => {
    const existing = wishlist.find(
      (item) => item.id === id
    )

    if (!existing) {
      throw new Error(
        'Wishlist item not found.'
      )
    }

    console.log(
      'Updating wishlist:',
      {
        requestedId: id,
        existing,
        updates,
      }
    )

    try {
      const updated =
        await updateWishlistItem(
          existing.dbId,
          updates
        )

      setWishlist((prev) =>
        prev.map((item) =>
          item.id === id
            ? updated
            : item
        )
      )

      return updated
    } catch (err) {
      console.error(
        'Failed to update wishlist item:',
        err
      )

      throw err
    }
  }

  // ==================================================
  // DELETE
  // ==================================================

  const removeWishlist = async (id) => {
    const existing = wishlist.find(
      (item) => item.id === id
    )

    if (!existing) {
      throw new Error(
        'Wishlist item not found.'
      )
    }

    console.log(
      'Deleting wishlist:',
      existing
    )

    try {
      await deleteWishlistItem(
        existing.dbId
      )

      setWishlist((prev) =>
        prev.filter(
          (item) => item.id !== id
        )
      )
    } catch (err) {
      console.error(
        'Failed to delete wishlist item:',
        err
      )

      throw err
    }
  }

  // ==================================================
  // MOVE TO LIBRARY
  // ==================================================

  const moveToLibrary = async (id) => {
    const existing = wishlist.find(
      (item) => item.id === id
    )

    if (!existing) {
      throw new Error(
        'Wishlist item not found.'
      )
    }

    console.log(
      'Moving wishlist to library:',
      existing
    )

    try {
      await addWishlistItemToLibrary(
        existing.dbId
      )

      setWishlist((prev) =>
        prev.filter(
          (item) => item.id !== id
        )
      )
    } catch (err) {
      console.error(
        'Failed to move wishlist item:',
        err
      )

      throw err
    }
  }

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

        refreshWishlist:
          loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context =
    useContext(WishlistContext)

  if (!context) {
    throw new Error(
      'useWishlist must be used inside WishlistProvider'
    )
  }

  return context
}