import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type {
  RatingStats,
  ReviewMapCluster,
  ReviewMapFilter,
  ReviewMapPins,
  ReviewMapPinsRequest,
  ReviewMapSummary,
  WishesRequest,
  WishItem,
  WishList,
  WishListCreateRequest,
  WishListDetail,
  WishListDetailRequest,
  WishListsResponse,
  WishListUpdateRequest,
  WishMemoResponse,
  WishSaveResponse,
} from '../types/myp'

// API-MYP-012 내 평균 평점과 별점 분포
export function fetchRatingStats(): Promise<RatingStats> {
  return api.get<RatingStats>('/api/me/rating-stats')
}

// API-MYP-001 가게를 가고 싶은 곳에 저장
export function saveWish(storeId: number): Promise<WishSaveResponse> {
  return api.post<WishSaveResponse>('/api/me/wishes', { storeId })
}

// API-MYP-002 저장한 가게 목록
export function fetchWishes(params: WishesRequest): Promise<PageResponse<WishItem>> {
  return api.get<PageResponse<WishItem>>('/api/me/wishes', { params })
}

// API-MYP-003 저장 메모 수정. reason은 null이어도 반드시 보낸다 (null이면 메모 삭제)
export function updateWishMemo(wishId: number, reason: string | null): Promise<WishMemoResponse> {
  return api.patch<WishMemoResponse>(`/api/me/wishes/${wishId}`, { reason })
}

// API-MYP-004 저장 해제
export function deleteWish(wishId: number): Promise<null> {
  return api.delete<null>(`/api/me/wishes/${wishId}`)
}

// API-MYP-013 저장 목록 만들기
export function createWishList(body: WishListCreateRequest): Promise<WishList> {
  return api.post<WishList>('/api/me/wish-lists', body)
}

// API-MYP-014 내 저장 목록
export function fetchWishLists(): Promise<WishListsResponse> {
  return api.get<WishListsResponse>('/api/me/wish-lists')
}

// API-MYP-015 저장 목록 상세
export function fetchWishListDetail(listId: number, params: WishListDetailRequest): Promise<WishListDetail> {
  return api.get<WishListDetail>(`/api/me/wish-lists/${listId}`, { params })
}

// API-MYP-016 저장 목록 이름·메모 수정
export function updateWishList(listId: number, body: WishListUpdateRequest): Promise<WishList> {
  return api.patch<WishList>(`/api/me/wish-lists/${listId}`, body)
}

// API-MYP-017 저장 목록 삭제
export function deleteWishList(listId: number): Promise<null> {
  return api.delete<null>(`/api/me/wish-lists/${listId}`)
}

// API-MYP-018 저장 목록에 가게 담기
export function addStoreToWishList(listId: number, storeId: number): Promise<null> {
  return api.put<null>(`/api/me/wish-lists/${listId}/stores/${storeId}`)
}

// API-MYP-019 저장 목록에서 가게 빼기
export function removeStoreFromWishList(listId: number, storeId: number): Promise<null> {
  return api.delete<null>(`/api/me/wish-lists/${listId}/stores/${storeId}`)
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
