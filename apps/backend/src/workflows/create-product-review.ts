import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PRODUCT_REVIEW_MODULE } from "../modules/product-review"
import type ProductReviewModuleService from "../modules/product-review/service"

export type CreateProductReviewInput = {
  product_id: string
  author_name: string
  rating: number
  title?: string
  content: string
}

const createProductReviewStep = createStep(
  "create-product-review",
  async (input: CreateProductReviewInput, { container }) => {
    const reviewService: ProductReviewModuleService = container.resolve(
      PRODUCT_REVIEW_MODULE
    )

    const review = await reviewService.createReviews({
      product_id: input.product_id,
      author_name: input.author_name,
      rating: input.rating,
      title: input.title ?? null,
      content: input.content,
      status: "pending",
    })

    return new StepResponse(review, review.id)
  },
  async (reviewId, { container }) => {
    if (!reviewId) {
      return
    }
    const reviewService: ProductReviewModuleService = container.resolve(
      PRODUCT_REVIEW_MODULE
    )
    await reviewService.deleteReviews(reviewId)
  }
)

export const createProductReviewWorkflow = createWorkflow(
  "create-product-review",
  (input: CreateProductReviewInput) => {
    const review = createProductReviewStep(input)
    return new WorkflowResponse(review)
  }
)
