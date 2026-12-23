import { api } from '@/shared/api'

import type {
  RatingStats,
  ReviewMapCluster,
  ReviewMapFilter,
  ReviewMapPins,
  ReviewMapPinsRequest,
  ReviewMapSummary,
} from '../types/myp'

// API-MYP-012 내 평균 평점과 별점 분포
export function fetchRatingStats(): Promise<RatingStats> {
  return api.get<RatingStats>('/api/me/rating-stats')
}

// API-MYP-009 내 리뷰 지도의 지역별 묶음
export function fetchReviewMapClusters(params: ReviewMapFilter = {}) {
  return api.get<{ items: ReviewMapCluster[] }>('/api/me/review-map/clusters', { params })
}

// API-MYP-010 내 리뷰 지도의 가게별 핀 (지역 또는 화면 범위)
export function fetchReviewMapPins(params: ReviewMapPinsRequest) {
  return api.get<ReviewMapPins>('/api/me/review-map/pins', { params })
}

// API-MYP-011 내 리뷰 지도의 평균 별점과 리뷰 수
export function fetchReviewMapSummary(params: ReviewMapFilter & { regionId?: number } = {}) {
  return api.get<ReviewMapSummary>('/api/me/review-map/summary', { params })
}
