import type { StoreBadges } from '@/shared/types'

// API-STORE-005 가게 상세 응답
export interface StoreDetailResponse {
  storeId: number
  name: string
  categoryName: string
  specialtyName: string | null
  /** 구 이름 */
  regionName: string
  areaName: string | null
  roadAddress: string | null
  jibunAddress: string | null
  phone: string | null
  kakaoPlaceUrl: string | null
  status: 'OPEN' | 'SUSPENDED' | 'CLOSED'
  closedAt: string | null
  lat: number | null
  lng: number | null
  photos: { photoId: number; url: string; reviewId: number }[]
  score: {
    weightedScore: number | null
    reviewCount: number
    reviewerCount: number
    calculatedAt: string | null
  }
  badges: StoreBadges
  my: { wished: boolean; wishId: number | null; reviewed: boolean; reviewId: number | null } | null
}

// API-STORE-006 가게 리뷰 사진 요청·항목
export interface StorePhotosRequest {
  page?: number
  size?: number
}

export interface StorePhotoItem {
  photoId: number
  url: string
  reviewId: number
  sortOrder: number
  createdAt: string
}

// API-STORE-001
export interface StoreListRequest {
  regionId?: number
  categoryId?: number
  specialtyId?: number
  ratingMin?: number
  ratingMax?: number
  minReviews?: number
  keyword?: string
  award?: 'MICHELIN' | 'BLUE_RIBBON'
  sort?: `${'weightedScore' | 'reviewCount' | 'createdAt'},${'asc' | 'desc'}`
  page?: number
  size?: number
}
