import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type {
  LiveReviewsResponse,
  MyReviewItem,
  MyReviewsRequest,
  ReviewFeedItem,
  StoreReviewItem,
  StoreReviewsRequest,
} from '../types/review'

// API-REVIEW-003 가게별 리뷰 목록 조회
export function fetchStoreReviews(storeId: string, params: StoreReviewsRequest = {}, signal?: AbortSignal) {
  return api.get<PageResponse<StoreReviewItem>>(`/api/stores/${encodeURIComponent(storeId)}/reviews`, {
    params,
    signal,
  })
}

// API-REVIEW-007 전체 리뷰 피드 조회
export function fetchReviewFeed(
  params: { scope?: 'FOLLOWING'; categoryId?: number; page?: number; size?: number } = {},
  signal?: AbortSignal,
) {
  return api.get<PageResponse<ReviewFeedItem>>('/api/reviews', { params, signal })
}

// API-REVIEW-008 홈 실시간 리뷰 띠 조회
export function fetchLiveReviews(params: { after?: number; limit?: number } = {}, signal?: AbortSignal) {
  return api.get<LiveReviewsResponse>('/api/reviews/live', { params, signal })
}

// API-REVIEW-006 리뷰 삭제
export function deleteReview(reviewId: number) {
  return api.delete<null>(`/api/reviews/${reviewId}`)
}

// API-REVIEW-009 내 리뷰 목록 조회
export function fetchMyReviews(params: MyReviewsRequest = {}) {
  return api.get<PageResponse<MyReviewItem>>('/api/me/reviews', { params })
}
