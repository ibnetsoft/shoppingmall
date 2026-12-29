import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"

const CreateReviewSchema = z.object({
  author_name: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  content: z.string().trim().min(1).max(2000),
})

const UpdateReviewSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
})

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      method: ["POST"],
      matcher: "/store/products/:id/reviews",
      middlewares: [validateAndTransformBody(CreateReviewSchema)],
    },
    {
      method: ["PATCH"],
      matcher: "/admin/reviews/:id",
      middlewares: [validateAndTransformBody(UpdateReviewSchema)],
    },
  ],
})
