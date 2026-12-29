import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PRODUCT_REVIEW_MODULE } from "../modules/product-review"
import type ProductReviewModuleService from "../modules/product-review/service"

export type ReviewStatus = "pending" | "approved" | "rejected"

export type UpdateProductReviewStatusInput = {
  id: string
  status: ReviewStatus
}

const updateProductReviewStatusStep = createStep(
  "update-product-review-status",
  async (input: UpdateProductReviewStatusInput, { container }) => {
    const reviewService: ProductReviewModuleService = container.resolve(
      PRODUCT_REVIEW_MODULE
    )

    const previous = await reviewService.retrieveReview(input.id)
    const updated = await reviewService.updateReviews({
      id: input.id,
      status: input.status,
    })

    return new StepResponse(updated, {
      id: previous.id,
      status: previous.status as ReviewStatus,
    })
  },
  async (compensation, { container }) => {
    if (!compensation) {
      return
    }
    const reviewService: ProductReviewModuleService = container.resolve(
      PRODUCT_REVIEW_MODULE
    )
    await reviewService.updateReviews({
      id: compensation.id,
      status: compensation.status,
    })
  }
)

export const updateProductReviewStatusWorkflow = createWorkflow(
  "update-product-review-status",
  (input: UpdateProductReviewStatusInput) => {
    const review = updateProductReviewStatusStep(input)
    return new WorkflowResponse(review)
  }
)

const deleteProductReviewStep = createStep(
  "delete-product-review",
  async (id: string, { container }) => {
    const reviewService: ProductReviewModuleService = container.resolve(
      PRODUCT_REVIEW_MODULE
    )

    await reviewService.deleteReviews(id)
    return new StepResponse({ id, deleted: true })
  }
)

export const deleteProductReviewWorkflow = createWorkflow(
  "delete-product-review",
  (input: { id: string }) => {
    const result = deleteProductReviewStep(input.id)
    return new WorkflowResponse(result)
  }
)
