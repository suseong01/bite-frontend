// API-REVIEW-003 가게별 리뷰 목록 조회
import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type { StoreReviewItem, StoreReviewsRequest } from '../types/review'

export function fetchStoreReviews(storeId: string, params: StoreReviewsRequest = {}, signal?: AbortSignal) {
  return api.get<PageResponse<StoreReviewItem>>(`/api/stores/${encodeURIComponent(storeId)}/reviews`, {
    params,
    signal,
  })
}
