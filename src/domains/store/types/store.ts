import type { PhotoSource, StoreBadges, StoreCard } from '@/shared/types'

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
  /** 가게 대표사진. 리뷰 사진 첫 장, 없으면 한국관광공사 사진 */
  imageUrl: string | null
  imageSource: PhotoSource | null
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

// API-STORE-002
export interface StoreSuggestion {
  storeId: number
  name: string
  categoryName: string
  regionName: string
  areaName: string | null
}

// API-STORE-003
export interface MapStoresRequest {
  swLat: number
  swLng: number
  neLat: number
  neLng: number
  categoryId?: number
  limit?: number
}

export interface MapStore {
  storeId: number
  name: string
  lat: number
  lng: number
  categoryId: number
  weightedScore: number | null
  rankBadge: boolean
}

export interface MapStoresResponse {
  items: MapStore[]
  /** 개수 제한에 걸려 일부만 왔다 */
  truncated: boolean
}

// API-STORE-004
export type NearbyRadius = 500 | 1000 | 3000

export interface NearbyStoresRequest {
  lat: number
  lng: number
  radius: NearbyRadius
  categoryId?: number
  page?: number
  size?: number
}

export type NearbyStore = StoreCard & { distanceM: number }

// API-STORE-010
export interface SearchHistory {
  historyId: number
  keyword: string
  searchedAt: string
}

// API-STORE-013
export type RecentView = StoreCard & { viewedAt: string }
