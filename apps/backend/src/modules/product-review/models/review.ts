import { model } from "@medusajs/framework/utils"

const Review = model.define("product_review", {
  id: model.id().primaryKey(),
  product_id: model.text().index("IDX_PRODUCT_REVIEW_PRODUCT_ID"),
  author_name: model.text(),
  rating: model.number(),
  title: model.text().nullable(),
  content: model.text(),
  status: model.enum(["pending", "approved", "rejected"]).default("pending"),
})

export default Review
