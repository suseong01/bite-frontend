import type { ReviewCard } from '@/shared/types'

// API-REVIEW-001 먼저 올린 사진. 리뷰에 연결하지 않으면 24시간 뒤 서버가 지운다
export interface ReviewPhoto {
  photoId: number
  url: string
  /** 촬영 위치가 가게 반경 안이다 */
  geoVerified: boolean
  takenAt: string | null
}

export interface ReviewPhotosResponse {
  /** 요청한 파일 순서와 같다 */
  items: ReviewPhoto[]
}

// API-REVIEW-002 리뷰 작성 요청·응답
export interface CreateReviewRequest {
  rating: number
  content: string
  menus: string[]
  /** 배열 순서가 사진 순서 */
  photoIds: number[]
  /** 현재 위치. 검증에만 쓰인다 */
  location: { lat: number; lng: number } | null
}

export interface CreateReviewResponse extends ReviewCard {
  specialtyCategoryId: number | null
  locationVerifiedBy: 'GPS' | 'PHOTO' | 'EXEMPT'
}

// API-REVIEW-003 가게별 리뷰 목록 요청·항목
export type StoreReviewSort = 'createdAt,desc' | 'rating,desc' | 'rating,asc'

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
