"use client"

import { useWishlist } from "@lib/context/wishlist-context"
import { Trash } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading, Text } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"

const WishlistTemplate = () => {
  const { items, isHydrated, removeItem, clearWishlist } = useWishlist()

  if (!isHydrated) {
    return (
      <div className="content-container py-16">
        <Heading level="h1" className="text-2xl font-semibold text-grey-90 mb-4">
          찜한 상품
        </Heading>
        <p className="text-sm text-grey-50">불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="content-container py-12" data-testid="wishlist-page">
      <div className="flex items-end justify-between border-b border-grey-20 pb-6 mb-8">
        <div>
          <Heading level="h1" className="text-2xl small:text-3xl font-semibold text-grey-90">
            찜한 상품
          </Heading>
          <Text className="text-sm text-grey-50 mt-1">
            총 {items.length}개의 상품을 저장했습니다.
          </Text>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-sm text-grey-50 hover:text-grey-90 underline underline-offset-4"
          >
            전체 삭제
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-24 flex flex-col items-center justify-center text-center gap-4">
          <Heading level="h2" className="text-xl font-medium text-grey-80">
            아직 찜한 상품이 없습니다
          </Heading>
          <Text className="text-sm text-grey-50 max-w-md">
            마음에 드는 상품의 하트 아이콘을 눌러 저장하면 이곳에서 한눈에 모아볼 수 있습니다.
          </Text>
          <LocalizedClientLink href="/store" className="mt-2">
            <Button className="rounded-full px-7 h-11 bg-grey-90 hover:bg-grey-80 text-white border-0">
              상품 둘러보기
            </Button>
          </LocalizedClientLink>
        </div>
      ) : (
        <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-6 gap-y-10">
          {items.map((item) => (
            <li key={item.id} className="group flex flex-col gap-3">
              <div className="relative">
                <LocalizedClientLink href={`/products/${item.handle}`}>
                  <Thumbnail
                    thumbnail={item.thumbnail}
                    alt={item.title}
                    size="full"
                  />
                </LocalizedClientLink>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`${item.title} 찜 해제`}
                  className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/90 border border-grey-20 text-grey-60 hover:text-rose-600 shadow-sm transition-colors"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                <LocalizedClientLink
                  href={`/products/${item.handle}`}
                  className="text-sm font-medium text-grey-80 hover:text-grey-90 line-clamp-1"
                >
                  {item.title}
                </LocalizedClientLink>
                {item.priceLabel && (
                  <span className="text-sm text-grey-60">{item.priceLabel}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default WishlistTemplate
