import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type { StoreDetailResponse, StorePhotoItem, StorePhotosRequest } from '../types/store'

// API-STORE-005 가게 상세 조회
export function fetchStoreDetail(storeId: string, signal?: AbortSignal) {
  return api.get<StoreDetailResponse>(`/api/stores/${encodeURIComponent(storeId)}`, { signal })
}

// API-STORE-006 가게 리뷰 사진 전체 조회
export function fetchStorePhotos(storeId: string, params: StorePhotosRequest = {}, signal?: AbortSignal) {
  return api.get<PageResponse<StorePhotoItem>>(`/api/stores/${encodeURIComponent(storeId)}/photos`, { params, signal })
}
