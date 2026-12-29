import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PRODUCT_REVIEW_MODULE } from "../../../../../modules/product-review"
import type ProductReviewModuleService from "../../../../../modules/product-review/service"
import { createProductReviewWorkflow } from "../../../../../workflows/create-product-review"

type CreateReviewBody = {
  author_name: string
  rating: number
  title?: string
  content: string
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const productId = req.params.id
  const reviewService: ProductReviewModuleService = req.scope.resolve(
    PRODUCT_REVIEW_MODULE
  )

  const reviews = await reviewService.listReviews(
    {
      product_id: productId,
      status: "approved",
    },
    {
      order: { created_at: "DESC" },
    }
  )

  const count = reviews.length
  const average_rating =
    count > 0
      ? Number(
          (
            reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
            count
          ).toFixed(1)
        )
      : 0

  res.json({
    reviews,
    count,
    average_rating,
  })
}

export async function POST(
  req: MedusaRequest<CreateReviewBody>,
  res: MedusaResponse
) {
  const productId = req.params.id
  const { author_name, rating, title, content } = req.validatedBody

  const { result: review } = await createProductReviewWorkflow(req.scope).run({
    input: {
      product_id: productId,
      author_name,
      rating,
      title,
      content,
    },
  })

  res.status(201).json({ review })
}
