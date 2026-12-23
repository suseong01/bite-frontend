// FUNC-REVIEW-005 가게 상세의 리뷰 목록: 정렬을 바꾸면 처음부터, "더 보기"는 다음 페이지를 이어 붙인다.
import { ref } from 'vue'

import type { StoreReviewItem, StoreReviewSort } from '@/domains/review'
import { ApiError } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

export const REVIEW_PAGE_SIZE = 20

type FetchPage = (params: {
  sort: StoreReviewSort
  page: number
  size: number
}) => Promise<PageResponse<StoreReviewItem>>

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

// 그사이 새 리뷰가 등록되면 다음 페이지에 앞에서 본 리뷰가 다시 올 수 있다.
export function appendReviews(current: StoreReviewItem[], next: StoreReviewItem[]): StoreReviewItem[] {
  const seen = new Set(current.map((review) => review.reviewId))
  return [...current, ...next.filter((review) => !seen.has(review.reviewId))]
}

export function useReviewList(fetchPage: FetchPage) {
  const items = ref<StoreReviewItem[]>([])
  const sort = ref<StoreReviewSort>('createdAt,desc')
  const loading = ref(false)
  const error = ref('')
  const hasNext = ref(false)
  const loadingMore = ref(false)
  const moreError = ref('')
  let page = 0
  // 정렬이나 가게를 빠르게 바꾸면 응답이 뒤바뀔 수 있어 마지막 요청만 반영한다.
  let seq = 0

  async function reload() {
    const current = ++seq
    loading.value = true
    loadingMore.value = false
    error.value = ''
    moreError.value = ''
    items.value = []
    hasNext.value = false
    try {
      const data = await fetchPage({ sort: sort.value, page: 0, size: REVIEW_PAGE_SIZE })
      if (current !== seq) return
      page = 0
      items.value = data.items
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === seq) error.value = messageOf(cause)
    } finally {
      if (current === seq) loading.value = false
    }
  }

  async function loadMore() {
    if (loading.value || loadingMore.value || !hasNext.value) return
    const current = seq
    loadingMore.value = true
    moreError.value = ''
    try {
      const data = await fetchPage({ sort: sort.value, page: page + 1, size: REVIEW_PAGE_SIZE })
      if (current !== seq) return
      page += 1
      items.value = appendReviews(items.value, data.items)
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === seq) moreError.value = messageOf(cause)
    } finally {
      if (current === seq) loadingMore.value = false
    }
  }

  async function changeSort(next: StoreReviewSort) {
    if (next === sort.value) return
    sort.value = next
    await reload()
  }

  return { items, sort, loading, error, hasNext, loadingMore, moreError, reload, loadMore, changeSort }
}
