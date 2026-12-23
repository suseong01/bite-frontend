import { api } from '@/shared/api'
import type { PageResponse, StoreCard } from '@/shared/types'

import type {
  MapStoresRequest,
  MapStoresResponse,
  NearbyStore,
  NearbyStoresRequest,
  RecentView,
  SearchHistory,
  StoreDetailResponse,
  StoreListRequest,
  StorePhotoItem,
  StorePhotosRequest,
  StoreSuggestion,
} from '../types/store'

// API-STORE-005 가게 상세 조회
export function fetchStoreDetail(storeId: string, signal?: AbortSignal) {
  return api.get<StoreDetailResponse>(`/api/stores/${encodeURIComponent(storeId)}`, { signal })
}

// API-STORE-006 가게 리뷰 사진 전체 조회
export function fetchStorePhotos(storeId: string, params: StorePhotosRequest = {}, signal?: AbortSignal) {
  return api.get<PageResponse<StorePhotoItem>>(`/api/stores/${encodeURIComponent(storeId)}/photos`, { params, signal })
}

// API-STORE-001 가게 목록 조회
export function fetchStores(params: StoreListRequest = {}, signal?: AbortSignal) {
  return api.get<PageResponse<StoreCard>>('/api/stores', { params, signal })
}

// API-STORE-002 검색어 미리보기. 빈 검색어로는 부르지 않는다
export function fetchStoreSuggestions(keyword: string, limit = 8) {
  return api.get<{ items: StoreSuggestion[] }>('/api/stores/suggestions', { params: { keyword, limit } })
}

// API-STORE-003 지도 범위 가게 조회
export function fetchMapStores(params: MapStoresRequest) {
  return api.get<MapStoresResponse>('/api/stores/map', { params })
}

// API-STORE-004 내 주변 가게 조회
export function fetchNearbyStores(params: NearbyStoresRequest) {
  return api.get<PageResponse<NearbyStore>>('/api/stores/nearby', { params })
}

// API-STORE-010 최근 검색어 조회
export function fetchSearchHistories() {
  return api.get<{ items: SearchHistory[] }>('/api/me/search-histories')
}

// API-STORE-011 최근 검색어 삭제
export function deleteSearchHistory(historyId: number) {
  return api.delete<null>(`/api/me/search-histories/${historyId}`)
}

// API-STORE-012 최근 검색어 전체 삭제
export function deleteAllSearchHistories() {
  return api.delete<{ deletedCount: number }>('/api/me/search-histories')
}

// API-STORE-013 최근 본 가게 조회
export function fetchRecentViews() {
  return api.get<{ items: RecentView[] }>('/api/me/recent-views')
}
