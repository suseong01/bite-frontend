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

// API-REVIEW-009 내 리뷰 목록 요청·항목
export type MyReviewSort = 'createdAt,desc' | 'rating,desc'

export interface MyReviewsRequest {
  year?: number
  categoryId?: number
  ratingMin?: number
  ratingMax?: number
  sort?: MyReviewSort
  page?: number
  size?: number
}

export interface MyReviewItem extends ReviewCard {
  /** HIDDEN은 관리자가 숨긴 리뷰. 지도에는 나오지 않는다 */
  status: 'VISIBLE' | 'HIDDEN'
  store: ReviewCard['store'] & {
    categoryName: string
    regionName: string
    areaName: string | null
    status: 'OPEN' | 'SUSPENDED' | 'CLOSED'
    lat: number | null
    lng: number | null
  }
}
