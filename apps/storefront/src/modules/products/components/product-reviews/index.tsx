"use client"

import { Star, StarSolid } from "@medusajs/icons"
import { Button, Heading, Input, Text, clx } from "@modules/common/components/ui"
import React, { useEffect, useState } from "react"

export type ProductReview = {
  id: string
  product_id: string
  author_name: string
  rating: number
  title?: string | null
  content: string
  status: "pending" | "approved" | "rejected"
  created_at: string
}

type ProductReviewsProps = {
  productId: string
}

const BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

const Stars = ({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) => {
  const iconClass = size === "md" ? "w-5 h-5" : "w-4 h-4"
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`별점 ${rating}점`}>
      {[1, 2, 3, 4, 5].map((value) =>
        value <= Math.round(rating) ? (
          <StarSolid key={value} className={clx(iconClass, "text-amber-400")} />
        ) : (
          <Star key={value} className={clx(iconClass, "text-grey-30")} />
        )
      )}
    </div>
  )
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [averageRating, setAverageRating] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const [authorName, setAuthorName] = useState("")
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  const loadReviews = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/store/products/${productId}/reviews`,
        {
          headers: PUBLISHABLE_KEY
            ? { "x-publishable-api-key": PUBLISHABLE_KEY }
            : undefined,
          cache: "no-store",
        }
      )
      if (!response.ok) {
        setReviews([])
        return
      }
      const data = await response.json()
      setReviews(Array.isArray(data.reviews) ? data.reviews : [])
      setAverageRating(
        typeof data.average_rating === "number" ? data.average_rating : 0
      )
    } catch {
      setReviews([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setFeedback(null)

    if (!authorName.trim() || !content.trim()) {
      setFeedback({
        type: "error",
        text: "작성자 이름과 리뷰 내용을 입력해 주세요.",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(
        `${BACKEND_URL}/store/products/${productId}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(PUBLISHABLE_KEY
              ? { "x-publishable-api-key": PUBLISHABLE_KEY }
              : {}),
          },
          body: JSON.stringify({
            author_name: authorName.trim(),
            rating,
            title: title.trim() || undefined,
            content: content.trim(),
          }),
        }
      )

      if (!response.ok) {
        throw new Error("리뷰 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.")
      }

      setAuthorName("")
      setRating(5)
      setTitle("")
      setContent("")
      setIsFormOpen(false)
      setFeedback({
        type: "success",
        text: "리뷰가 등록되었습니다. 관리자 승인 후 화면에 표시됩니다.",
      })
      await loadReviews()
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "리뷰 등록 중 오류가 발생했습니다.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="border-t border-grey-20 pt-14"
      data-testid="product-reviews-section"
    >
      <div className="flex flex-col small:flex-row small:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-2">
          <Heading level="h2" className="text-2xl font-semibold text-grey-90">
            구매 리뷰
          </Heading>
          <div className="flex items-center gap-3 text-sm text-grey-60">
            <Stars rating={averageRating} size="md" />
            <span className="font-semibold text-grey-90">
              {averageRating.toFixed(1)}
            </span>
            <span>· 리뷰 {reviews.length}건</span>
          </div>
        </div>
        <Button
          type="button"
          variant={isFormOpen ? "secondary" : "primary"}
          onClick={() => setIsFormOpen((prev) => !prev)}
          className="rounded-full px-6"
          data-testid="toggle-review-form-button"
        >
          {isFormOpen ? "작성 취소" : "리뷰 작성하기"}
        </Button>
      </div>

      {feedback && (
        <div
          className={clx(
            "mb-6 rounded-lg border px-4 py-3 text-sm",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          )}
        >
          {feedback.text}
        </div>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-xl border border-grey-20 bg-grey-5 p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-grey-80">별점</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value}점`}
                  className="p-1"
                >
                  {value <= rating ? (
                    <StarSolid className="w-6 h-6 text-amber-400" />
                  ) : (
                    <Star className="w-6 h-6 text-grey-30" />
                  )}
                </button>
              ))}
              <span className="ml-2 text-sm text-grey-60">{rating}점</span>
            </div>
          </div>

          <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-author"
                className="text-sm font-medium text-grey-80"
              >
                작성자 이름 *
              </label>
              <Input
                id="review-author"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="홍길동"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-title"
                className="text-sm font-medium text-grey-80"
              >
                제목 (선택)
              </label>
              <Input
                id="review-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="한 줄 요약"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-content"
              className="text-sm font-medium text-grey-80"
            >
              리뷰 내용 *
            </label>
            <textarea
              id="review-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
              placeholder="상품의 퀄리티, 사이즈감, 배송 만족도 등을 자유롭게 작성해 주세요."
              className="w-full rounded-md border border-grey-20 bg-white px-3 py-2 text-sm text-grey-90 placeholder:text-grey-40 focus:border-grey-80 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="rounded-full px-7"
            >
              등록하기
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="py-8 text-sm text-grey-50">리뷰를 불러오는 중...</p>
      ) : reviews.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-dashed border-grey-20">
          <Text className="text-sm text-grey-50">
            아직 등록된 리뷰가 없습니다. 첫 번째 리뷰를 남겨보세요!
          </Text>
        </div>
      ) : (
        <ul className="divide-y divide-grey-20">
          {reviews.map((review) => (
            <li key={review.id} className="py-6 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Stars rating={review.rating} />
                  <span className="text-sm font-medium text-grey-90">
                    {review.author_name}
                  </span>
                </div>
                <time className="text-xs text-grey-40">
                  {new Date(review.created_at).toLocaleDateString("ko-KR")}
                </time>
              </div>
              {review.title && (
                <h3 className="text-sm font-semibold text-grey-90 mt-1">
                  {review.title}
                </h3>
              )}
              <p className="text-sm leading-relaxed text-grey-70 whitespace-pre-line">
                {review.content}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ProductReviews
