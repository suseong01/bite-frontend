import { api, UPLOAD_TIMEOUT_MS } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type {
  CreateReviewRequest,
  CreateReviewResponse,
  LiveReviewsResponse,
  MyReviewItem,
  MyReviewsRequest,
  ReviewFeedItem,
  ReviewPhotosResponse,
  StoreReviewItem,
  StoreReviewsRequest,
} from '../types/review'

// API-REVIEW-001 리뷰 사진 업로드. 압축하면 촬영 위치(EXIF)가 지워지므로 원본을 그대로 보낸다
export function uploadReviewPhotos(storeId: number, files: File[]) {
  const form = new FormData()
  form.append('storeId', String(storeId))
  for (const file of files) form.append('files', file)
  return api.post<ReviewPhotosResponse>('/api/review-photos', form, { timeout: UPLOAD_TIMEOUT_MS })
}

// API-REVIEW-002 리뷰 작성
export function createReview(storeId: number, body: CreateReviewRequest) {
  return api.post<CreateReviewResponse>(`/api/stores/${storeId}/reviews`, body)
}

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
