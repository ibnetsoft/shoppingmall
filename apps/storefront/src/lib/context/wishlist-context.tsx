"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"

export type WishlistItem = {
  id: string
  handle: string
  title: string
  thumbnail?: string | null
  priceLabel?: string | null
}

type WishlistContextValue = {
  items: WishlistItem[]
  isHydrated: boolean
  isWishlisted: (productId: string) => boolean
  toggleItem: (item: WishlistItem) => void
  removeItem: (productId: string) => void
  clearWishlist: () => void
}

const STORAGE_KEY = "online_store_wishlist_v1"

const WishlistContext = createContext<WishlistContextValue | null>(null)

export const WishlistProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(parsed)
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsHydrated(true)
    }
  }, [])

  const persist = useCallback((next: WishlistItem[]) => {
    setItems(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota errors
    }
  }, [])

  const isWishlisted = useCallback(
    (productId: string) => items.some((item) => item.id === productId),
    [items]
  )

  const toggleItem = useCallback(
    (item: WishlistItem) => {
      const exists = items.some((existing) => existing.id === item.id)
      const next = exists
        ? items.filter((existing) => existing.id !== item.id)
        : [item, ...items]
      persist(next)
    },
    [items, persist]
  )

  const removeItem = useCallback(
    (productId: string) => {
      persist(items.filter((item) => item.id !== productId))
    },
    [items, persist]
  )

  const clearWishlist = useCallback(() => {
    persist([])
  }, [persist])

  return (
    <WishlistContext.Provider
      value={{
        items,
        isHydrated,
        isWishlisted,
        toggleItem,
        removeItem,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
