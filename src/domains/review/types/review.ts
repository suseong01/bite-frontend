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

// API-REVIEW-007
export interface ReviewFeedItem extends ReviewCard {
  bookmarked: boolean
  mine: boolean
}

// API-REVIEW-008
export interface LiveReviewsResponse {
  items: ReviewCard[]
  /** 다음 호출의 after 값. 리뷰가 하나도 없으면 null */
  lastId: number | null
}
