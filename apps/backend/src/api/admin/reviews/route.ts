import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PRODUCT_REVIEW_MODULE } from "../../../modules/product-review"
import type ProductReviewModuleService from "../../../modules/product-review/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const reviewService: ProductReviewModuleService = req.scope.resolve(
    PRODUCT_REVIEW_MODULE
  )

  const status = req.query.status as "pending" | "approved" | "rejected" | undefined
  const product_id = req.query.product_id as string | undefined

  const filters: Record<string, unknown> = {}
  if (status) {
    filters.status = status
  }
  if (product_id) {
    filters.product_id = product_id
  }

  const [reviews, count] = await reviewService.listAndCountReviews(filters, {
    order: { created_at: "DESC" },
  })

  res.json({ reviews, count })
}
