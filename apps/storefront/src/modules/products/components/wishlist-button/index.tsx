"use client"

import { useWishlist, WishlistItem } from "@lib/context/wishlist-context"
import { Heart } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import React from "react"

type WishlistButtonProps = {
  item: WishlistItem
  variant?: "icon" | "button"
  className?: string
}

const WishlistButton: React.FC<WishlistButtonProps> = ({
  item,
  variant = "icon",
  className,
}) => {
  const { isWishlisted, toggleItem, isHydrated } = useWishlist()
  const active = isHydrated && isWishlisted(item.id)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    toggleItem(item)
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        data-testid="wishlist-button"
        className={clx(
          "w-full h-10 rounded-md border flex items-center justify-center gap-2 text-sm font-medium transition-colors",
          active
            ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
            : "border-grey-20 bg-white text-grey-70 hover:border-grey-40 hover:text-grey-90",
          className
        )}
      >
        <Heart
          className={clx("w-4 h-4 transition-transform", {
            "fill-rose-500 text-rose-500 scale-110": active,
          })}
        />
        <span>{active ? "찜한 상품에 담김" : "찜하기"}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? "찜 해제" : "찜하기"}
      aria-pressed={active}
      data-testid="wishlist-icon-button"
      className={clx(
        "inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 backdrop-blur border border-grey-20/80 shadow-sm transition-all hover:scale-105 hover:bg-white",
        active ? "text-rose-500" : "text-grey-60 hover:text-grey-90",
        className
      )}
    >
      <Heart
        className={clx("w-4 h-4", {
          "fill-rose-500 text-rose-500": active,
        })}
      />
    </button>
  )
}

export default WishlistButton
