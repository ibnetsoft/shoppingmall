import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Container,
  Heading,
  Table,
  Tabs,
  Text,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

type ReviewStatus = "pending" | "approved" | "rejected"

type ProductReview = {
  id: string
  product_id: string
  author_name: string
  rating: number
  title: string | null
  content: string
  status: ReviewStatus
  created_at: string
}

type StatusFilter = "all" | ReviewStatus

const STATUS_BADGE_COLOR: Record<ReviewStatus, "orange" | "green" | "red"> = {
  pending: "orange",
  approved: "green",
  rejected: "red",
}

const ReviewsPage = () => {
  const { t } = useTranslation()
  const prompt = usePrompt()

  const [filter, setFilter] = useState<StatusFilter>("all")
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadReviews = useCallback(async () => {
    setIsLoading(true)
    try {
      const query = filter === "all" ? "" : `?status=${filter}`
      const response = await fetch(`/admin/reviews${query}`, {
        credentials: "include",
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data = await response.json()
      setReviews(Array.isArray(data.reviews) ? data.reviews : [])
    } catch {
      toast.error(t("reviews.toast.loadError", "리뷰 목록을 불러오지 못했습니다."))
      setReviews([])
    } finally {
      setIsLoading(false)
    }
  }, [filter, t])

  useEffect(() => {
    void loadReviews()
  }, [loadReviews])

  const updateStatus = async (id: string, status: ReviewStatus) => {
    setBusyId(id)
    try {
      const response = await fetch(`/admin/reviews/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      toast.success(t("reviews.toast.updated", "리뷰 상태가 변경되었습니다."))
      await loadReviews()
    } catch {
      toast.error(t("reviews.toast.updateError", "리뷰 상태 변경에 실패했습니다."))
    } finally {
      setBusyId(null)
    }
  }

  const removeReview = async (id: string) => {
    const confirmed = await prompt({
      title: t("reviews.deleteConfirmTitle", "리뷰를 삭제하시겠습니까?"),
      description: t(
        "reviews.deleteConfirmDescription",
        "삭제된 리뷰는 복구할 수 없습니다."
      ),
      confirmText: t("reviews.actions.delete", "삭제"),
      cancelText: "취소",
    })
    if (!confirmed) {
      return
    }

    setBusyId(id)
    try {
      const response = await fetch(`/admin/reviews/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      toast.success(t("reviews.toast.deleted", "리뷰가 삭제되었습니다."))
      await loadReviews()
    } catch {
      toast.error(t("reviews.toast.deleteError", "리뷰 삭제에 실패했습니다."))
    } finally {
      setBusyId(null)
    }
  }

  const statusLabel = (status: ReviewStatus) => {
    if (status === "approved") {
      return t("reviews.status.approved", "승인됨")
    }
    if (status === "rejected") {
      return t("reviews.status.rejected", "반려됨")
    }
    return t("reviews.status.pending", "승인 대기")
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex flex-col gap-1">
          <Heading level="h1">{t("reviews.title", "리뷰 관리")}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {t(
              "reviews.subtitle",
              "고객이 작성한 상품 리뷰를 검토하고 승인, 반려 또는 삭제할 수 있습니다."
            )}
          </Text>
        </div>
        <Button
          size="small"
          variant="secondary"
          onClick={() => void loadReviews()}
          isLoading={isLoading}
        >
          {t("reviews.actions.refresh", "새로고침")}
        </Button>
      </div>

      <div className="px-6 py-3">
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as StatusFilter)}
        >
          <Tabs.List>
            <Tabs.Trigger value="all">{t("reviews.tabs.all", "전체")}</Tabs.Trigger>
            <Tabs.Trigger value="pending">
              {t("reviews.tabs.pending", "승인 대기")}
            </Tabs.Trigger>
            <Tabs.Trigger value="approved">
              {t("reviews.tabs.approved", "승인됨")}
            </Tabs.Trigger>
            <Tabs.Trigger value="rejected">
              {t("reviews.tabs.rejected", "반려됨")}
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="px-6 py-12 text-center">
          <Text size="small" className="text-ui-fg-subtle">
            {t("reviews.loading", "리뷰 목록을 불러오는 중...")}
          </Text>
        </div>
      ) : reviews.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <Text size="small" className="text-ui-fg-subtle">
            {t("reviews.empty", "표시할 리뷰가 없습니다.")}
          </Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>{t("reviews.columns.author", "작성자")}</Table.HeaderCell>
              <Table.HeaderCell>{t("reviews.columns.product", "상품 ID")}</Table.HeaderCell>
              <Table.HeaderCell>{t("reviews.columns.rating", "별점")}</Table.HeaderCell>
              <Table.HeaderCell>{t("reviews.columns.content", "내용")}</Table.HeaderCell>
              <Table.HeaderCell>{t("reviews.columns.status", "상태")}</Table.HeaderCell>
              <Table.HeaderCell>{t("reviews.columns.createdAt", "작성일")}</Table.HeaderCell>
              <Table.HeaderCell className="text-right">
                {t("reviews.columns.actions", "관리")}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {reviews.map((review) => {
              const isBusy = busyId === review.id
              return (
                <Table.Row key={review.id}>
                  <Table.Cell className="font-medium">
                    {review.author_name}
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="xsmall" className="font-mono text-ui-fg-subtle">
                      {review.product_id}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>{review.rating} / 5</Table.Cell>
                  <Table.Cell className="max-w-[320px]">
                    <div className="flex flex-col gap-0.5 py-1">
                      {review.title && (
                        <Text size="small" weight="plus" className="truncate">
                          {review.title}
                        </Text>
                      )}
                      <Text size="xsmall" className="text-ui-fg-subtle line-clamp-2">
                        {review.content}
                      </Text>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge color={STATUS_BADGE_COLOR[review.status]}>
                      {statusLabel(review.status)}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="xsmall" className="text-ui-fg-subtle">
                      {new Date(review.created_at).toLocaleDateString("ko-KR")}
                    </Text>
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {review.status !== "approved" && (
                        <Button
                          size="small"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => void updateStatus(review.id, "approved")}
                        >
                          {t("reviews.actions.approve", "승인")}
                        </Button>
                      )}
                      {review.status !== "rejected" && (
                        <Button
                          size="small"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => void updateStatus(review.id, "rejected")}
                        >
                          {t("reviews.actions.reject", "반려")}
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="danger"
                        disabled={isBusy}
                        onClick={() => void removeReview(review.id)}
                      >
                        {t("reviews.actions.delete", "삭제")}
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              )
            })}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "리뷰 관리",
  nested: "/products",
})

export default ReviewsPage
