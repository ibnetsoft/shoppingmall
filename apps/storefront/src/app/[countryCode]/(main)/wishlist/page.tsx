import { Metadata } from "next"
import WishlistTemplate from "@modules/account/templates/wishlist-template"
import { STORE_NAME } from "@lib/util/site"

export const metadata: Metadata = {
  title: `찜한 상품 | ${STORE_NAME}`,
  description: "저장해 둔 관심 상품을 한눈에 확인하세요.",
}

export default function WishlistPage() {
  return <WishlistTemplate />
}
