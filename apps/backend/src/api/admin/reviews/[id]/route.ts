import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  deleteProductReviewWorkflow,
  type ReviewStatus,
  updateProductReviewStatusWorkflow,
} from "../../../../workflows/manage-product-review"

type UpdateReviewBody = {
  status: ReviewStatus
}

export async function PATCH(
  req: MedusaRequest<UpdateReviewBody>,
  res: MedusaResponse
) {
  const id = req.params.id
  const { status } = req.validatedBody

  const { result: review } = await updateProductReviewStatusWorkflow(
    req.scope
  ).run({
    input: { id, status },
  })

  res.json({ review })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const id = req.params.id

  const { result } = await deleteProductReviewWorkflow(req.scope).run({
    input: { id },
  })

  res.json(result)
}
