import type { ReviewCard } from '@/shared/types'

// API-REVIEW-003 가게별 리뷰 목록 요청·항목
export type StoreReviewSort = 'weight,desc' | 'createdAt,desc'

export interface StoreReviewsRequest {
  sort?: StoreReviewSort
  page?: number
  size?: number
}

export interface StoreReviewItem extends ReviewCard {
  /** 반영도. 배치 전이면 null */
  weight: number | null
  bookmarked: boolean
  mine: boolean
}
